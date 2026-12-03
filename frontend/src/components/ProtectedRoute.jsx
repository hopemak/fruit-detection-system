import { Navigate } from "react-router-dom";
import { getToken, getUser } from "../utils/auth";

export default function ProtectedRoute({ children, admin = false }) {
  if (!getToken()) return <Navigate to="/login" replace />;
  if (admin && getUser()?.role !== "admin") return <Navigate to="/" replace />;
  return children;
}
