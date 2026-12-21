import { useEffect } from "react";
import { Toaster } from "react-hot-toast";
import { useAuth } from "./context/AuthContext";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import Footer from "./components/Footer";
import LenisScroll from "./components/LenisScroll";
import Login from "./components/Login";
import Navbar from "./components/Navbar";
import "./globals.css";
import Community from "./pages/Community";
import Generate from "./pages/Generate";
import HomePage from "./pages/HomePage";
import MyGeneration from "./pages/MyGeneration";
import YtPreview from "./pages/YtPreview";

export default function App() {
  const { checking, isLoggedIn, accountsEnabled } = useAuth();
  const protect = (page: React.ReactNode) =>
    checking ? (
      <div className="pt-32 text-center">Checking session...</div>
    ) : isLoggedIn ? (
      page
    ) : (
      <Navigate replace to={accountsEnabled ? "/login" : "/community"} />
    );
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scroll(0, 0);
  }, [pathname, hash]);
  return (
    <>
      <Toaster />
      <LenisScroll />
      <Navbar />
      {checking && (
        <p
          role="status"
          className="fixed right-3 bottom-4 bg-slate-900 rounded-xl z-50 p-3"
        >
          Connecting to server...
        </p>
      )}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/generate" element={<Generate />} />
        <Route path="/generate/:id" element={protect(<Generate />)} />
        <Route path="/my-generation" element={protect(<MyGeneration />)} />
        <Route path="/preview" element={<YtPreview />} />
        <Route
          path="/login"
          element={
            checking ? null : accountsEnabled ? (
              <Login />
            ) : (
              <Navigate replace to="/community" />
            )
          }
        />
        <Route path="/community" element={<Community />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Footer />
    </>
  );
}
