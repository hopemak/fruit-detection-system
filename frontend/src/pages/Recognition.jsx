import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ImagePlus,
  Loader2,
  RefreshCw,
  ScanSearch,
  TriangleAlert,
  Upload,
  X,
} from "lucide-react";
import Navbar from "../components/Navbar";
import { predictFruit } from "../services/api";
import { getFruitInfo } from "../data/fruitInfo";
import { getHistory, saveRecord } from "../utils/history";
import "./Recognition.css";

const MAX_SIZE_MB = 5;
const ALLOWED = ["image/jpeg", "image/png", "image/webp"];

export default function Recognition() {
  const [mode, setMode] = useState("upload");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [recent, setRecent] = useState(getHistory().slice(0, 3));

  const inputRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  function acceptFile(f) {
    if (!f) return;
    if (!ALLOWED.includes(f.type)) {
      setError({ title: "Unsupported file", message: "Please choose a JPG, PNG or WEBP image." });
      return;
    }
    if (f.size > MAX_SIZE_MB * 1024 * 1024) {
      setError({ title: "File too large", message: `Maximum image size is ${MAX_SIZE_MB} MB.` });
      return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(URL.createObjectURL(f));
    setResult(null);
  }

  function onDrop(e) {
    e.preventDefault();
    setDragging(false);
    acceptFile(e.dataTransfer.files?.[0]);
  }

  async function startCamera() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "environment" },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;
    } catch {
      setMode("upload");
      setError({
        title: "Camera unavailable",
        message: "We could not access your camera. Check browser permissions or upload an image instead.",
      });
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }

  useEffect(() => {
    if (mode === "camera") startCamera();
    else stopCamera();
    return stopCamera;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  function capture() {
    const video = videoRef.current;
    if (!video || !video.videoWidth) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        acceptFile(new File([blob], "capture.jpg", { type: "image/jpeg" }));
        setMode("upload");
      },
      "image/jpeg",
      0.92
    );
  }

  async function analyze() {
    if (!file) return;
    setLoading(true);
    setError(null);
    try {
      const data = await predictFruit(file);
      if (!data?.success) throw new Error(data?.error || "Prediction failed");
      setResult(data);
      try {
        const list = await saveRecord(file, data);
        setRecent(list.slice(0, 3));
      } catch {
        /* history is optional */
      }
    } catch (err) {
      const offline = !err.response;
      setResult(null);
      setError({
        title: offline ? "No connection" : "Recognition failed",
        message: offline
          ? "The recognition server or model is not reachable. No result is shown until a real prediction is available."
          : err.response?.data?.error || err.message,
      });
    } finally {
      setLoading(false);
    }
  }

  function reset() {
    if (preview) URL.revokeObjectURL(preview);
    setFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
  }

  const [grams, setGrams] = useState(100);
  const info = result ? getFruitInfo(result.prediction) : null;

  return (
    <div className="rec-page">
      <Navbar />

      <main className="rec-main">
        <section className="phone">
          <div className="phone-top">
            {loading ? (
              <><Loader2 size={18} className="spin" /> Scanning...</>
            ) : result ? (
              <><CheckCircle2 size={18} /> 1 Match Found</>
            ) : (
              <><ScanSearch size={18} /> Ready to scan</>
            )}
          </div>

          <div
            className={`viewfinder ${dragging ? "drag" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
          >
            {mode === "camera" ? (
              <video ref={videoRef} autoPlay playsInline muted />
            ) : preview ? (
              <img src={preview} alt="Selected fruit or vegetable" />
            ) : (
              <button className="empty" onClick={() => inputRef.current?.click()}>
                <ImagePlus size={40} />
                <strong>Drop an image here</strong>
                <span>or click to browse (JPG, PNG, WEBP · max 5 MB)</span>
              </button>
            )}
            <i className="corner tl" />
            <i className="corner tr" />
            <i className="corner bl" />
            <i className="corner br" />
            {loading && <div className="scanline" />}
          </div>

          <input
            ref={inputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            hidden
            onChange={(e) => { acceptFile(e.target.files?.[0]); e.target.value = ""; }}
          />

          <div className="mode-tabs">
            <button className={mode === "upload" ? "active" : ""} onClick={() => setMode("upload")}>PHOTO</button>
            <button className={mode === "camera" ? "active" : ""} onClick={() => setMode("camera")}>LIVE CAMERA</button>
          </div>

          <div className="controls">
            {mode === "camera" ? (
              <button className="shutter" onClick={capture} aria-label="Capture" />
            ) : (
              <>
                <button className="ghost-btn" onClick={() => inputRef.current?.click()}>
                  <Upload size={16} /> Choose image
                </button>
                {file && (
                  <button className="ghost-btn" onClick={reset}>
                    <X size={16} /> Clear
                  </button>
                )}
              </>
            )}
          </div>
        </section>

        <section className="side">
          <div className="card result-card">
            {result ? (
              <>
                <div className="result-head">
                  {preview && <img src={preview} alt="" className="thumb" />}
                  <div>
                    <h2>{result.prediction}</h2>
                    <span className="chip">{(result.confidence * 100).toFixed(1)}% confidence</span>
                    {info && <span className="chip alt">{info.category}</span>}
                  </div>
                </div>

                {info ? (
                  <div className="info-grid">
                    <div><span>Calories</span><strong>{info.calories} cal</strong></div>
                    <div><span>Carbs</span><strong>{info.carbs} g</strong></div>
                    {info.protein !== undefined && <div><span>Protein</span><strong>{info.protein} g</strong></div>}
                    {info.fat !== undefined && <div><span>Fat</span><strong>{info.fat} g</strong></div>}
                    {info.fiber !== undefined && <div><span>Fiber</span><strong>{info.fiber} g</strong></div>}
                    {info.weight && <div><span>Typical weight</span><strong>{info.weight}</strong></div>}
                    {info.size && <div><span>Typical size</span><strong>{info.size}</strong></div>}
                    <p className="info-note">{info.note} <em>(per 100 g, approximate)</em></p>
                    <div style={{ gridColumn: "1 / -1", marginTop: 8 }}>
                      <label style={{ display: "flex", alignItems: "center", gap: 8, fontWeight: 600 }}>
                        Weight (g):
                        <input
                          type="number"
                          min="1"
                          value={grams}
                          onChange={(e) => setGrams(Math.max(0, Number(e.target.value) || 0))}
                          style={{ width: 90, padding: "6px 8px", borderRadius: 8, border: "1px solid #ccc" }}
                        />
                      </label>
                      <p style={{ margin: "8px 0 0" }}>
                        For <strong>{grams} g</strong>:{" "}
                        <strong>{Math.round((info.calories * grams) / 100)} cal</strong>
                        {" · "}carbs {((info.carbs * grams) / 100).toFixed(1)} g
                        {" · "}protein {(((info.protein ?? 0) * grams) / 100).toFixed(1)} g
                        {" · "}fat {(((info.fat ?? 0) * grams) / 100).toFixed(1)} g
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="muted small" style={{ marginBottom: 18 }}>
                    No extra details available for this class yet.
                  </p>
                )}

                {result.top_predictions?.length > 0 && (
                  <ul className="top-list">
                    {result.top_predictions.map((p) => (
                      <li key={p.class}>
                        <div className="row">
                          <span>{p.class}</span>
                          <span>{(p.confidence * 100).toFixed(1)}%</span>
                        </div>
                        <div className="bar"><div style={{ width: `${p.confidence * 100}%` }} /></div>
                      </li>
                    ))}
                  </ul>
                )}

                <button className="green-btn" onClick={reset}>
                  <RefreshCw size={16} /> Try again
                </button>
              </>
            ) : (
              <>
                <h2>Recognition result</h2>
                <p className="muted">
                  Add a photo or capture one with your camera, then press Analyze.
                  Results come only from the trained model.
                </p>
                <button className="green-btn" disabled={!file || loading} onClick={analyze}>
                  {loading ? (
                    <><Loader2 size={16} className="spin" /> Analyzing...</>
                  ) : (
                    <><ScanSearch size={16} /> Analyze image</>
                  )}
                </button>
              </>
            )}
          </div>

          <div className="card">
            <h3>Recent inspections</h3>
            {recent.length === 0 ? (
              <p className="muted small">No recognitions yet.</p>
            ) : (
              <ul className="recent-list">
                {recent.map((r) => (
                  <li key={r.id}>
                    <img src={r.thumb} alt="" />
                    <div>
                      <strong>{r.prediction}</strong>
                      <span>{(r.confidence * 100).toFixed(1)}%</span>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </main>

      {error && (
        <div className="modal-backdrop" onClick={() => setError(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-icon"><TriangleAlert size={22} /></div>
            <h4>{error.title}</h4>
            <p>{error.message}</p>
            <button className="green-btn" onClick={() => setError(null)}>Got it</button>
          </div>
        </div>
      )}
    </div>
  );
}
