import { useEffect, useRef, useState } from "react";
import Navbar from "../components/Navbar";
import { getFruitInfo } from "../data/fruitInfo";
import "./Live.css";

const API = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export default function Live() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const grabRef = useRef(null);
  const runningRef = useRef(false);
  const historyRef = useRef([]);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState("Press Start camera and allow access.");
  const [shown, setShown] = useState(null);

  function releaseCamera() {
    runningRef.current = false;
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }

  useEffect(() => releaseCamera, []);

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
    historyRef.current = [];
    runningRef.current = true;
    setRunning(true);
    setShown(null);
    loop();
  }

  function stop() {
    releaseCamera();
    if (videoRef.current) videoRef.current.srcObject = null;
    setRunning(false);
    setShown(null);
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
      grab.getContext("2d").drawImage(video, 0, 0, grab.width, grab.height);
      const blob = await new Promise((r) => grab.toBlob(r, "image/jpeg", 0.8));
      const fd = new FormData();
      fd.append("image", blob, "frame.jpg");
      try {
        const res = await fetch(`${API}/predict`, { method: "POST", body: fd });
        const data = await res.json();
        if (!runningRef.current) break;
        handle(data);
        setStatus(`Running: ${(1000 / (performance.now() - t0)).toFixed(1)} frames/s`);
      } catch (e) {
        setStatus("Cannot reach the server. Is the backend running?");
        await sleep(1000);
      }
    }
  }

  function handle(data) {
    const ok = data && data.success;
    const h = historyRef.current;
    h.push({
      label: ok ? data.prediction : null,
      conf: ok ? data.confidence : 0,
      top: ok ? data.top_predictions || [] : [],
    });
    if (h.length > 5) h.shift();

    const counts = {};
    h.forEach((x) => {
      if (x.label) counts[x.label] = (counts[x.label] || 0) + 1;
    });
    let best = null;
    let bestCount = 0;
    Object.keys(counts).forEach((k) => {
      if (counts[k] > bestCount) {
        best = k;
        bestCount = counts[k];
      }
    });

    if (best && bestCount >= 3) {
      let latest = null;
      for (let i = h.length - 1; i >= 0; i--) {
        if (h[i].label === best) {
          latest = h[i];
          break;
        }
      }
      setShown({ label: best, conf: latest.conf, top: latest.top });
    } else {
      setShown(null);
    }
  }

  const info = shown ? getFruitInfo(shown.label) : null;

  return (
    <div className="lv-page">
      <Navbar />
      <main className="lv-main">
        <h1>Live recognition</h1>
        <p className="lv-sub">
          Show a fruit or vegetable to the camera. The system recognizes it continuously, with no photo upload.
        </p>
        <div className="lv-grid">
          <section>
            <div className="lv-stage">
              <video ref={videoRef} autoPlay playsInline muted />
              <div className="lv-tag">
                {running
                  ? shown
                    ? `${shown.label} ${Math.round(shown.conf * 100)}%`
                    : "Looking..."
                  : "Camera off"}
              </div>
            </div>
            <div className="lv-controls">
              <button className={`lv-btn ${running ? "stop" : ""}`} onClick={running ? stop : start}>
                {running ? "Stop camera" : "Start camera"}
              </button>
              <span className="lv-status">{status}</span>
            </div>
          </section>

          <section className="lv-card">
            <div className="lv-muted">Detected now</div>
            <div className="lv-label">{shown ? shown.label : running ? "No fruit or vegetable recognized" : "-"}</div>
            {shown && <div className="lv-conf">{Math.round(shown.conf * 100)}% confidence</div>}
            {info && (
              <div className="lv-info">
                <span>{info.category}</span>
                <span>{info.calories} cal</span>
                <span>{info.carbs} g carbs</span>
                <span>per 100 g</span>
              </div>
            )}
            {shown &&
              shown.top.map((p) => (
                <div key={p.class}>
                  <div className="lv-row">
                    <span>{p.class}</span>
                    <span>{(p.confidence * 100).toFixed(1)}%</span>
                  </div>
                  <div className="lv-bar">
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
