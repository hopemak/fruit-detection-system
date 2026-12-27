import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Leaf, LogOut, Menu, X } from "lucide-react";
import { getUser, logout } from "../utils/auth";
import "./Navbar.css";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const user = getUser();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  function handleLogout() {
    logout();
    navigate("/login");
  }

  return (
    <header className="nb">
      <Link to="/" className="nb-brand">
        <Leaf size={20} /> SPOTLESS TECH
      </Link>

      <button
        className="nb-toggle"
        onClick={() => setOpen((o) => !o)}
        aria-label="Toggle menu"
      >
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>

      <nav className={`nb-links ${open ? "open" : ""}`}>
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/recognize">Recognize</NavLink>
        <a href="http://127.0.0.1:5001" target="_blank" rel="noreferrer">Live Detect</a>
        <NavLink to="/live">Live</NavLink>
        <NavLink to="/history">History</NavLink>
        {user?.role === "admin" && <NavLink to="/admin">Admin</NavLink>}

        <span className="nb-sep" />

        {user ? (
          <>
            <span className="nb-user">{user.name || user.email || "Account"}</span>
            <button className="nb-btn ghost" onClick={handleLogout}>
              <LogOut size={15} /> Logout
            </button>
          </>
        ) : (
          <>
            <NavLink to="/login">Login</NavLink>
            <Link to="/register" className="nb-btn">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
}
