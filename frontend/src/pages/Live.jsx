import Navbar from "../components/Navbar";
import "./Live.css";

const DETECT_URL = import.meta.env.VITE_DETECT_URL || "http://127.0.0.1:5001";

export default function Live() {
  return (
    <div className="live-page">
      <Navbar />
      <iframe
        className="live-frame"
        title="Live fruit and vegetable detection"
        src={DETECT_URL}
        allow="camera; fullscreen"
      />
    </div>
  );
}
