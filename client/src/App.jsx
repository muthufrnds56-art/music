import React from "react";
import { Link, Route, Routes } from "react-router-dom";
import { Music2, Play, Radio } from "lucide-react";
import LandingPage from "./pages/LandingPage.jsx";
import MusicSearchPage from "./pages/MusicSearchPage.jsx";

function PhaseOneStatus() {
  return (
    <main className="min-h-screen bg-night px-6 py-10 text-ink">
      <div className="mx-auto max-w-5xl">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink">
          <Music2 size={18} />
          AudioVault
        </Link>
        <section className="mt-16 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blueFlow">
              Phase 1 Ready
            </p>
            <h1 className="mt-4 text-5xl font-black leading-tight md:text-7xl">
              One Rhythm.
              <span className="block bg-gradient-to-r from-violetFlow via-pinkFlow to-blueFlow bg-clip-text text-transparent">
                Every Language.
              </span>
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-muted">
              The MERN foundation is in place for authentication, multilingual discovery,
              legal music API integration, playlists, favorites, recently played history,
              recommendations, and admin analytics.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-semibold text-night transition hover:scale-105"
              >
                <Play size={18} fill="currentColor" />
                View Landing
              </Link>
              <a
                href="http://localhost:5000/api/health"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 px-5 py-3 font-semibold text-ink transition hover:border-white/35"
              >
                <Radio size={18} />
                API Health
              </a>
            </div>
          </div>
          <div className="rounded-[2rem] border border-white/10 bg-panel/80 p-6 shadow-glow backdrop-blur">
            <div className="aspect-square rounded-[1.5rem] bg-gradient-to-br from-violetFlow via-pinkFlow to-blueFlow p-1">
              <div className="flex h-full items-end justify-center gap-2 rounded-[1.35rem] bg-night/70 p-8">
                {[36, 72, 48, 96, 62, 82, 40].map((height, index) => (
                  <span
                    key={height + index}
                    className="w-5 rounded-full bg-white/90"
                    style={{ height }}
                  />
                ))}
              </div>
            </div>
            <div className="mt-6">
              <h2 className="text-2xl font-bold">AudioVault Setup</h2>
              <p className="mt-2 text-sm leading-6 text-muted">
                Client and server are separated, environment variables are documented,
                and backend-only Jamendo service functions are ready for Phase 6.
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<MusicSearchPage />} />
      <Route path="/landing" element={<LandingPage />} />
      <Route path="/phase-1" element={<PhaseOneStatus />} />
    </Routes>
  );
}
