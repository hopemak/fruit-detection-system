import { useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import { getFruitInfo } from "../data/fruitInfo";
import "./Live.css";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default function Live() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const grabRef = useRef(null);
  const runningRef = useRef(false);
  const confRef = useRef(0.6);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState("Press Start camera and allow access.");
  const [conf, setConf] = useState(0.6);
  const [result, setResult] = useState(null);

  confRef.current = conf;

  function releaseCamera() {
    runningRef.current = false;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }

  useEffect(() => releaseCamera, []);

  function clearCanvas() {
    const c = canvasRef.current;
    if (c) c.getContext("2d").clearRect(0, 0, c.width, c.height);
  }

  async function start() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 640, height: 480 },
        audio: false,
      });
      streamRef.current = stream;
      videoRef.current.srcObject = stream;
      await videoRef.current.play();
    } catch (e) {
      setStatus("Camera unavailable. Allow camera access and close other apps using the camera.");
      return;
    }
    runningRef.current = true;
    setRunning(true);
    setResult(null);
    loop();
  }

  function stop() {
    releaseCamera();
    if (videoRef.current) videoRef.current.srcObject = null;
    clearCanvas();
    setRunning(false);
    setResult(null);
    setStatus("Camera is off.");
  }

  async function loop() {
    const video = videoRef.current;
    if (!grabRef.current) grabRef.current = document.createElement("canvas");
    const grab = grabRef.current;
    while (runningRef.current) {
      if (!video || !video.videoWidth) {
        await sleep(100);
        continue;
      }
      const t0 = performance.now();
      grab.width = video.videoWidth;
      grab.height = video.videoHeight;
      grab.getContext("2d").drawImage(video, 0, 0);
      const blob = await new Promise((r) => grab.toBlob(r, "image/jpeg", 0.8));
      const fd = new FormData();
      fd.append("image", blob, "frame.jpg");
      fd.append("conf", String(confRef.current));
      try {
        const res = await fetch(`${API}/detect`, { method: "POST", body: fd });
        const data = await res.json();
        if (!runningRef.current) break;
        show(data);
        setStatus(`Running: ${(1000 / (performance.now() - t0)).toFixed(1)} frames/s`);
      } catch (e) {
        setStatus("Cannot reach the backend. Start it with: python server.py");
        await sleep(1000);
      }
    }
  }

  function show(data) {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (data && data.success && data.detected) {
      const [x1, y1, x2, y2] = data.box;
      const x = x1 * canvas.width;
      const y = y1 * canvas.height;
      const w = (x2 - x1) * canvas.width;
      const h = (y2 - y1) * canvas.height;
      const text = `${data.label} ${Math.round(data.confidence * 100)}%`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#5fa832";
      ctx.strokeRect(x, y, w, h);
      ctx.font = "bold 20px Arial";
      const tw = ctx.measureText(text).width + 12;
      ctx.fillStyle = "#5fa832";
      ctx.fillRect(x, y, Math.min(tw, w), 28);
      ctx.fillStyle = "#fff";
      ctx.fillText(text, x + 6, y + 21, Math.max(w - 12, 10));
      setResult({ detected: true, label: data.label, conf: data.confidence, top: data.top_predictions || [] });
    } else {
      setResult({ detected: false, top: (data && data.top_predictions) || [] });
    }
  }

  const info = result && result.detected ? getFruitInfo(result.label) : null;

  return (
    <div className="live-page">
      <Navbar />
      <main className="live-main">
        <h1>Live detection</h1>
        <p className="live-sub">
          Show a fruit or vegetable to the camera. The box and the name come from your own trained model.
        </p>

        <div
          className={`live-banner ${
            !running ? "" : result && result.detected ? "ok" : result ? "bad" : ""
          }`}
        >
          {!running
            ? "Camera is off"
            : !result
            ? "Looking..."
            : result.detected
            ? `${result.label} (${Math.round(result.conf * 100)}%)`
            : "This is NOT a fruit or vegetable"}
        </div>

        <div className="live-grid">
          <section>
            <div className="live-stage">
              <video ref={videoRef} autoPlay playsInline muted />
              <canvas ref={canvasRef} />
            </div>
            <div className="live-controls">
              <button className={`live-btn ${running ? "stop" : ""}`} onClick={running ? stop : start}>
                {running ? "Stop camera" : "Start camera"}
              </button>
              <label className="live-label">
                Confidence needed:
                <input
                  type="range"
                  min="30"
                  max="95"
                  value={Math.round(conf * 100)}
                  onChange={(e) => setConf(Number(e.target.value) / 100)}
                />
                <span>{Math.round(conf * 100)}%</span>
              </label>
            </div>
            <div className="live-status">{status}</div>
          </section>

          <section className="live-card">
            <div className="live-muted">Detected now</div>
            <div className="live-name">
              {result && result.detected ? result.label : running ? "-" : "-"}
            </div>
            {info && (
              <div className="live-info">
                <span>{info.category}</span>
                <span>{info.calories} cal</span>
                <span>{info.carbs} g carbs</span>
                <span>per 100 g</span>
              </div>
            )}
            {result &&
              result.top.map((p) => (
                <div key={p.class}>
                  <div className="live-row">
                    <span>{p.class}</span>
                    <span>{(p.confidence * 100).toFixed(1)}%</span>
                  </div>
                  <div className="live-bar">
                    <div style={{ width: `${p.confidence * 100}%` }} />
                  </div>
                </div>
              ))}
          </section>
        </div>
      </main>
    </div>
  );
}
