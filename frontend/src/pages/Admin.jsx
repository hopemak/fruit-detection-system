import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import api from "../services/api";
import "./Pages.css";

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [classes, setClasses] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.all([api.get("/admin/dashboard"), api.get("/classes")])
      .then(([d, c]) => {
        if (!alive) return;
        setStats(d.data);
        setClasses(Array.isArray(c.data) ? c.data : c.data?.classes || []);
      })
      .catch((err) => {
        if (alive)
          setError(err.response ? err.response.data?.error || "Request failed." : "Cannot reach the server.");
      })
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, []);

  const recent = stats?.recent || [];
  const classStats = stats?.class_stats || [];

  return (
    <div className="page">
      <Navbar />
      <main className="page-main">
        <h1 className="page-title">Admin dashboard</h1>
        <p className="page-sub">Users, recognition activity and supported classes.</p>

        {error && <div className="error-box">{error}</div>}
        {loading && <div className="empty-state">Loading...</div>}

        {stats && (
          <>
            <div className="stat-grid">
              <div className="stat"><span>TOTAL USERS</span><strong>{stats.total_users ?? 0}</strong></div>
              <div className="stat"><span>TOTAL RECOGNITIONS</span><strong>{stats.total_recognitions ?? 0}</strong></div>
              <div className="stat"><span>SUPPORTED CLASSES</span><strong>{classes.length}</strong></div>
            </div>

            <div className="two-col">
              <div className="panel">
                <h3>Recognitions by class</h3>
                {classStats.length === 0 ? (
                  <p className="empty-state">No data yet.</p>
                ) : (
                  <table className="table">
                    <thead><tr><th>Class</th><th>Count</th></tr></thead>
                    <tbody>
                      {classStats.map((s) => (
                        <tr key={s.class}><td>{s.class}</td><td>{s.count}</td></tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              <div className="panel">
                <h3>Supported classes</h3>
                {classes.length === 0 ? (
                  <p className="empty-state">No classes returned.</p>
                ) : (
                  <table className="table">
                    <thead><tr><th>Name</th><th>Status</th></tr></thead>
                    <tbody>
                      {classes.map((c, i) => (
                        <tr key={i}>
                          <td>{c.name ?? c}</td>
                          <td><span className="pill">{c.status ?? "active"}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>

            <div className="panel" style={{ marginTop: 16 }}>
              <h3>Recent recognitions</h3>
              {recent.length === 0 ? (
                <p className="empty-state">No recognitions recorded yet.</p>
              ) : (
                <table className="table">
                  <thead><tr><th>User</th><th>Class</th><th>Confidence</th><th>Date</th></tr></thead>
                  <tbody>
                    {recent.map((r, i) => (
                      <tr key={i}>
                        <td>{r.user || "guest"}</td>
                        <td>{r.class}</td>
                        <td>{(r.confidence * 100).toFixed(1)}%</td>
                        <td>{new Date(r.date).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
