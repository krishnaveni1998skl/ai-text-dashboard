import { BrowserRouter, Routes, Route, Link } from "react-router-dom";

import Dashboard from "./pages/Dashboard";
import Chat from "./pages/Chat";

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-gradient-to-br from-slate-100 via-blue-50 to-indigo-100">
        {/* ================= NAVIGATION ================= */}

        <nav className="sticky top-0 z-50 border-b border-white/20 bg-slate-950/95 px-4 py-4 text-white shadow-lg backdrop-blur md:px-6">
          <div className="mx-auto flex max-w-6xl items-center justify-between">
            {/* Logo */}

            <Link
              to="/"
              className="flex items-center gap-2 text-lg font-bold transition hover:text-blue-300 md:text-xl"
            >
              <span className="text-2xl">🤖</span>

              <span>AI Text Dashboard</span>
            </Link>

            {/* Navigation Links */}

            <div className="flex items-center gap-1 rounded-xl bg-white/10 p-1 md:gap-2">
              <Link
                to="/"
                className="rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-white/15 hover:text-blue-300 md:px-5"
              >
                📊 Dashboard
              </Link>

              <Link
                to="/chat"
                className="rounded-lg px-3 py-2 text-sm font-medium transition hover:bg-white/15 hover:text-blue-300 md:px-5"
              >
                💬 Chat
              </Link>
            </div>
          </div>
        </nav>

        {/* ================= PAGES ================= */}

        <Routes>
          {/* Dashboard */}

          <Route path="/" element={<Dashboard />} />

          {/* Chat */}

          <Route path="/chat" element={<Chat />} />
        </Routes>

        {/* ================= GLOBAL FOOTER ================= */}

        <footer className="border-t border-slate-200/70 bg-white/70 px-6 py-6 text-center backdrop-blur">
          <p className="text-sm font-medium text-slate-600">
            AI Text Dashboard
          </p>

          <p className="mt-1 text-xs text-slate-400">
            React • Node.js • Express • Groq AI
          </p>
        </footer>
      </div>
    </BrowserRouter>
  );
}

export default App;
