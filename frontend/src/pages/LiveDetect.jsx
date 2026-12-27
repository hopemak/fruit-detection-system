import Navbar from "../components/Navbar";
import "./LiveDetect.css";

const DETECT_URL = import.meta.env.VITE_DETECT_URL || "http://127.0.0.1:5001";

export default function LiveDetect() {
  return (
    <div className="ld-page">
      <Navbar />
      <iframe
        className="ld-frame"
        title="Live fruit and vegetable detection"
        src={DETECT_URL}
        allow="camera; fullscreen"
      />
    </div>
  );
}
