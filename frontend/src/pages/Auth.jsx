import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Loader2 } from "lucide-react";
import Navbar from "../components/Navbar";
import api from "../services/api";
import { setSession } from "../utils/auth";
import "./Pages.css";

export default function Auth({ mode }) {
  const isRegister = mode === "register";
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");

    if (!/^\S+@\S+\.\S+$/.test(form.email)) return setError("Enter a valid email address.");
    if (form.password.length < 8) return setError("Password must be at least 8 characters.");
    if (isRegister && form.name.trim().length < 2) return setError("Enter your name.");

    setLoading(true);
    try {
      const payload = isRegister
        ? { name: form.name.trim(), email: form.email, password: form.password }
        : { email: form.email, password: form.password };
      const { data } = await api.post(`/auth/${mode}`, payload);

      if (data?.token) {
        setSession(data.token, data.user);
        navigate("/recognize");
      } else if (isRegister) {
        navigate("/login");
      } else {
        throw new Error("Unexpected server response.");
      }
    } catch (err) {
      setError(
        err.response
          ? err.response.data?.error || "Request failed."
          : "Cannot reach the server. Please try again later."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <Navbar />
      <main className="page-main">
        <div className="auth-wrap">
          <h1 className="page-title">{isRegister ? "Create account" : "Welcome back"}</h1>
          <p className="page-sub">
            {isRegister
              ? "Register to save your recognition history."
              : "Login to access your recognition history."}
          </p>

          <div className="panel">
            {error && <div className="error-box">{error}</div>}
            <form className="auth-form" onSubmit={submit}>
              {isRegister && (
                <label>
                  Name
                  <input value={form.name} onChange={update("name")} autoComplete="name" />
                </label>
              )}
              <label>
                Email
                <input type="email" value={form.email} onChange={update("email")} autoComplete="email" />
              </label>
              <label>
                Password
                <input
                  type="password"
                  value={form.password}
                  onChange={update("password")}
                  autoComplete={isRegister ? "new-password" : "current-password"}
                />
              </label>
              <button className="solid-btn" disabled={loading}>
                {loading && <Loader2 size={16} className="spin" />}
                {isRegister ? "Register" : "Login"}
              </button>
            </form>

            <p className="auth-switch">
              {isRegister ? (
                <>Already have an account? <Link to="/login">Login</Link></>
              ) : (
                <>New here? <Link to="/register">Create an account</Link></>
              )}
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
