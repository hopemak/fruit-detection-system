import { useState } from "react";
import { Link } from "react-router-dom";
import { Trash2 } from "lucide-react";
import Navbar from "../components/Navbar";
import { clearHistory, getHistory } from "../utils/history";
import "./Pages.css";

export default function History() {
  const [items, setItems] = useState(getHistory());

  function clearAll() {
    if (!window.confirm("Delete all saved recognitions from this browser?")) return;
    clearHistory();
    setItems([]);
  }

  return (
    <div className="page">
      <Navbar />
      <main className="page-main">
        <div className="head-row">
          <div>
            <h1 className="page-title">Recognition history</h1>
            <p className="page-sub">
              Saved on this device from real model predictions. Account-based
              history will sync once the database is connected.
            </p>
          </div>
          {items.length > 0 && (
            <button className="outline-btn" onClick={clearAll}>
              <Trash2 size={15} /> Clear all
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <div className="panel empty-state">
            No recognitions yet. <Link to="/recognize" style={{ color: "#a5d6a7" }}>Analyze an image</Link> and it will appear here.
          </div>
        ) : (
          <div className="hist-grid">
            {items.map((it) => (
              <article className="hist-item" key={it.id}>
                <img src={it.thumb} alt={it.prediction} />
                <div>
                  <strong>{it.prediction}</strong>
                  <span className="conf">{(it.confidence * 100).toFixed(1)}% confidence</span>
                  <span>{new Date(it.date).toLocaleString()}</span>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
