import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Recognition from "./pages/Recognition";
import LiveDetect from "./pages/LiveDetect";
import Live from "./pages/Live";
import History from "./pages/History";
import Auth from "./pages/Auth";
import Admin from "./pages/Admin";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/recognize" element={<Recognition />} />
        <Route path="/live-detect" element={<LiveDetect />} />
        <Route path="/live" element={<Live />} />
        <Route path="/history" element={<History />} />
        <Route path="/login" element={<Auth mode="login" />} />
        <Route path="/register" element={<Auth mode="register" />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute admin>
              <Admin />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
