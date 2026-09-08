import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Languages, ListMusic, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";

const features = [
  { icon: Languages, title: "Multilingual Music", text: "Kannada, Hindi, Telugu, English, and expandable language discovery." },
  { icon: Sparkles, title: "Personal Picks", text: "Recommendations shaped by language preferences and listening history." },
  { icon: ListMusic, title: "Smart Playlists", text: "Create, organize, favorite, queue, and replay music across devices." }
];

export default function LandingPage() {
  return (
    <main className="min-h-screen overflow-hidden bg-night text-ink">
      <section className="relative flex min-h-screen items-center px-6 py-10">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(139,92,246,0.22),transparent_34%),radial-gradient(circle_at_80%_10%,rgba(56,189,248,0.16),transparent_28%),linear-gradient(135deg,rgba(236,72,153,0.12),transparent_40%)]" />
        <div className="relative mx-auto grid w-full max-w-6xl gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }}>
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blueFlow">
              AudioVault
            </p>
            <h1 className="mt-5 max-w-4xl text-5xl font-black leading-tight md:text-7xl">
              Your Music. Your Language. Your Vibe.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
              Discover music across Kannada, Hindi, Telugu, English and more.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/phase-1"
                className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 font-bold text-night transition hover:scale-105 focus:outline-none focus:ring-4 focus:ring-white/30"
              >
                Start Listening
                <ArrowRight size={18} />
              </Link>
              <Link
                to="/phase-1"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-3 font-bold text-white backdrop-blur transition hover:border-white/35 focus:outline-none focus:ring-4 focus:ring-violetFlow/30"
              >
                Explore Music
              </Link>
            </div>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.15 }}
            className="rounded-[2rem] border border-white/10 bg-white/8 p-5 shadow-glow backdrop-blur-xl"
          >
            <div className="rounded-[1.5rem] bg-panel p-5">
              <div className="aspect-square rounded-[1.25rem] bg-gradient-to-br from-violetFlow via-pinkFlow to-blueFlow p-6">
                <div className="flex h-full items-center justify-center gap-3 rounded-3xl bg-black/35">
                  {[70, 118, 88, 148, 98, 126, 76, 104].map((height, index) => (
                    <motion.span
                      key={height + index}
                      className="w-4 rounded-full bg-white"
                      animate={{ height: [height * 0.55, height, height * 0.7] }}
                      transition={{ duration: 1.2, repeat: Infinity, delay: index * 0.08 }}
                    />
                  ))}
                </div>
              </div>
              <div className="mt-5">
                <h2 className="text-2xl font-bold">One Rhythm. Every Language.</h2>
                <p className="mt-2 text-sm leading-6 text-muted">
                  A premium full-stack foundation for your MCA music streaming project.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
      <section className="relative border-t border-white/10 px-6 py-16">
        <div className="mx-auto grid max-w-6xl gap-4 md:grid-cols-3">
          {features.map((feature) => (
            <article key={feature.title} className="rounded-2xl border border-white/10 bg-panel p-5">
              <feature.icon className="text-blueFlow" aria-hidden="true" />
              <h2 className="mt-4 text-xl font-bold">{feature.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted">{feature.text}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
