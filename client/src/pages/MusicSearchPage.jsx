import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Album,
  Disc3,
  Heart,
  Home,
  Library,
  ListMusic,
  Loader2,
  Menu,
  Mic2,
  Music2,
  Pause,
  Play,
  Plus,
  Search,
  Shuffle,
  SkipBack,
  SkipForward,
  Sparkles,
  TrendingUp,
  Volume2,
  X
} from "lucide-react";
import { getTrendingSongs, searchSongs } from "../services/api.js";

const navItems = [
  { id: "home", label: "Home", icon: Home },
  { id: "search", label: "Search", icon: Search },
  { id: "favorites", label: "Liked Songs", icon: Heart },
  { id: "playlists", label: "Your Playlists", icon: ListMusic },
  { id: "recent", label: "Recently Played", icon: TrendingUp },
  { id: "languages", label: "Languages", icon: Mic2 },
  { id: "albums", label: "Albums", icon: Album }
];

const quickSearches = ["Arijit Singh", "Anisuthide", "Sid Sriram", "Kannada hits", "Hindi", "Telugu", "English pop"];
const moods = ["Happy", "Relax", "Focus", "Workout", "Romantic", "Party", "Travel", "Sleep"];
const languages = ["Kannada", "Hindi", "Telugu", "English"];

function readStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function formatDuration(seconds = 0) {
  const safeSeconds = Number(seconds) || 0;
  const minutes = Math.floor(safeSeconds / 60);
  const remainingSeconds = Math.floor(safeSeconds % 60);
  return `${minutes}:${String(remainingSeconds).padStart(2, "0")}`;
}

function Equalizer({ active }) {
  return (
    <div className="flex h-8 items-end gap-1" aria-hidden="true">
      {[14, 24, 18, 30].map((height, index) => (
        <motion.span
          key={height}
          className="w-1.5 rounded-full bg-emerald-400"
          animate={active ? { height: [8, height, 10] } : { height: 8 }}
          transition={{ duration: 0.75, repeat: active ? Infinity : 0, delay: index * 0.1 }}
        />
      ))}
    </div>
  );
}

function Sidebar({ activeView, setActiveView, playlists, mobileOpen, setMobileOpen }) {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-40 w-72 border-r border-white/10 bg-black p-4 pb-32 transition lg:static lg:translate-x-0 ${
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setActiveView("home")}
          className="flex items-center gap-3 text-left"
        >
          <span className="flex size-11 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-blueFlow text-black">
            <Music2 size={23} />
          </span>
          <span>
            <span className="block text-xl font-black">AudioVault</span>
            <span className="text-xs text-muted">One Rhythm. Every Language.</span>
          </span>
        </button>
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="rounded-full p-2 text-muted hover:bg-white/10 lg:hidden"
          aria-label="Close menu"
        >
          <X size={20} />
        </button>
      </div>

      <nav className="mt-8 space-y-1" aria-label="Main navigation">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setActiveView(item.id);
              setMobileOpen(false);
            }}
            className={`flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-semibold transition ${
              activeView === item.id ? "bg-white/12 text-white" : "text-muted hover:bg-white/8 hover:text-white"
            }`}
          >
            <item.icon size={20} />
            {item.label}
          </button>
        ))}
      </nav>

      <section className="mt-8 rounded-xl bg-panel p-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <Library size={18} />
            Your Library
          </h2>
          <Plus size={18} className="text-muted" />
        </div>
        <div className="mt-4 space-y-3">
          <LibraryItem title="Liked Songs" subtitle="Auto collection" gradient="from-pinkFlow to-violetFlow" />
          {playlists.map((playlist) => (
            <LibraryItem
              key={playlist.id}
              title={playlist.name}
              subtitle={`${playlist.songs.length} songs`}
              gradient="from-blueFlow to-emerald-400"
            />
          ))}
        </div>
      </section>
    </aside>
  );
}

function LibraryItem({ title, subtitle, gradient }) {
  return (
    <div className="flex items-center gap-3">
      <div className={`flex size-11 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${gradient}`}>
        <Music2 size={18} />
      </div>
      <div className="min-w-0">
        <p className="truncate text-sm font-bold">{title}</p>
        <p className="truncate text-xs text-muted">{subtitle}</p>
      </div>
    </div>
  );
}

function TopBar({ query, setQuery, activeView, setMobileOpen, onSubmitSearch }) {
  return (
    <header className="sticky top-0 z-20 border-b border-white/10 bg-night/85 px-4 py-4 backdrop-blur-xl md:px-6">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="rounded-full p-2 text-muted hover:bg-white/10 lg:hidden"
            aria-label="Open menu"
          >
            <Menu size={22} />
          </button>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-400">
              {activeView}
            </p>
            <h1 className="text-2xl font-black md:text-3xl">Good evening, Chethan</h1>
          </div>
        </div>
        <form onSubmit={onSubmitSearch} className="relative w-full max-w-2xl">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
            size={20}
            aria-hidden="true"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="What do you want to listen to?"
            className="w-full rounded-full border border-white/10 bg-white/10 py-3 pl-12 pr-4 text-sm text-white outline-none transition placeholder:text-muted focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/15"
          />
        </form>
      </div>
    </header>
  );
}

function SongCard({ song, isActive, isPlaying, isFavorite, onPlay, onFavorite, onAddToPlaylist }) {
  return (
    <article className="group rounded-lg bg-white/[0.06] p-4 transition hover:bg-white/[0.12]">
      <div className="relative overflow-hidden rounded-md">
        <img
          src={song.artworkUrl}
          alt={`${song.title} artwork`}
          className="aspect-square w-full object-cover"
          loading="lazy"
        />
        <button
          type="button"
          onClick={() => onPlay(song)}
          className="absolute bottom-3 right-3 inline-flex size-12 translate-y-2 items-center justify-center rounded-full bg-emerald-400 text-black opacity-0 shadow-lg transition hover:scale-105 group-hover:translate-y-0 group-hover:opacity-100 focus:translate-y-0 focus:opacity-100 focus:outline-none focus:ring-4 focus:ring-emerald-400/30"
          aria-label={`${isActive && isPlaying ? "Pause" : "Play"} ${song.title}`}
        >
          {isActive && isPlaying ? <Pause size={20} /> : <Play size={20} fill="currentColor" />}
        </button>
      </div>
      <div className="mt-4 min-w-0">
        <h3 className="truncate text-sm font-bold">{song.title}</h3>
        <p className="mt-1 truncate text-sm text-muted">{song.artist}</p>
        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="truncate text-xs text-muted">{song.genre}</span>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => onAddToPlaylist(song)}
              className="rounded-full p-2 text-muted hover:bg-white/10 hover:text-white"
              aria-label={`Add ${song.title} to playlist`}
            >
              <Plus size={16} />
            </button>
            <button
              type="button"
              onClick={() => onFavorite(song)}
              className="rounded-full p-2 text-muted hover:bg-white/10 hover:text-pinkFlow"
              aria-label={`Favorite ${song.title}`}
            >
              <Heart size={16} fill={isFavorite ? "currentColor" : "none"} className={isFavorite ? "text-pinkFlow" : ""} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

function SongRow({ song, index, isActive, isPlaying, isFavorite, onPlay, onFavorite, onAddToPlaylist }) {
  return (
    <div className="grid grid-cols-[32px_1fr_auto] items-center gap-3 rounded-lg px-3 py-2 hover:bg-white/8 md:grid-cols-[32px_1.5fr_1fr_100px_auto]">
      <button
        type="button"
        onClick={() => onPlay(song)}
        className="flex size-8 items-center justify-center rounded-full text-muted hover:bg-white/10 hover:text-white"
        aria-label={`Play ${song.title}`}
      >
        {isActive && isPlaying ? <Pause size={16} /> : <span className="text-sm">{index + 1}</span>}
      </button>
      <div className="flex min-w-0 items-center gap-3">
        <img src={song.artworkUrl} alt="" className="size-11 rounded object-cover" loading="lazy" />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold">{song.title}</p>
          <p className="truncate text-xs text-muted">{song.artist}</p>
        </div>
      </div>
      <p className="hidden truncate text-sm text-muted md:block">{song.album}</p>
      <p className="hidden text-sm text-muted md:block">{formatDuration(song.duration)}</p>
      <div className="flex items-center justify-end gap-1">
        <button type="button" onClick={() => onAddToPlaylist(song)} className="rounded-full p-2 text-muted hover:bg-white/10 hover:text-white" aria-label="Add to playlist">
          <Plus size={16} />
        </button>
        <button type="button" onClick={() => onFavorite(song)} className="rounded-full p-2 text-muted hover:bg-white/10 hover:text-pinkFlow" aria-label="Toggle favorite">
          <Heart size={16} fill={isFavorite ? "currentColor" : "none"} className={isFavorite ? "text-pinkFlow" : ""} />
        </button>
      </div>
    </div>
  );
}

function SectionHeader({ title, subtitle }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-black">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
    </div>
  );
}

export default function MusicSearchPage() {
  const audioRef = useRef(null);
  const [activeView, setActiveView] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState("Arijit Singh");
  const [songs, setSongs] = useState([]);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [favorites, setFavorites] = useState(() => readStorage("audiovault:favorites", []));
  const [playlists, setPlaylists] = useState(() =>
    readStorage("audiovault:playlists", [
      { id: "workout", name: "Workout Mix", songs: [] },
      { id: "travel", name: "Travel Songs", songs: [] }
    ])
  );
  const [recentlyPlayed, setRecentlyPlayed] = useState(() => readStorage("audiovault:recent", []));
  const [toast, setToast] = useState("");

  const favoriteIds = useMemo(() => new Set(favorites.map((song) => song.externalId)), [favorites]);
  const currentIndex = useMemo(
    () => songs.findIndex((song) => song.externalId === currentSong?.externalId),
    [songs, currentSong]
  );

  useEffect(() => writeStorage("audiovault:favorites", favorites), [favorites]);
  useEffect(() => writeStorage("audiovault:playlists", playlists), [playlists]);
  useEffect(() => writeStorage("audiovault:recent", recentlyPlayed), [recentlyPlayed]);

  async function runSearch(searchTerm = query) {
    if (!searchTerm.trim()) {
      return;
    }

    setLoading(true);
    setError("");
    setQuery(searchTerm);

    try {
      const data = await searchSongs(searchTerm.trim());
      setSongs(data.songs);
      setCurrentSong(data.songs[0] || null);
      setIsPlaying(false);
      setProgress(0);
      setActiveView("search");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadTrending() {
    setLoading(true);
    setError("");

    try {
      const data = await getTrendingSongs();
      setSongs(data.songs);
      setCurrentSong((existing) => existing || data.songs[0] || null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTrending();
  }, []);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  function showToast(message) {
    setToast(message);
    window.setTimeout(() => setToast(""), 1800);
  }

  function rememberSong(song) {
    setRecentlyPlayed((previous) => [song, ...previous.filter((item) => item.externalId !== song.externalId)].slice(0, 30));
  }

  function playSong(song) {
    if (!song?.audioUrl || !audioRef.current) {
      setIsPlaying(false);
      showToast("This song preview is unavailable");
      return;
    }

    const audio = audioRef.current;
    setCurrentSong(song);
    setIsPlaying(true);
    setError("");
    rememberSong(song);
    audio.src = song.audioUrl;
    audio.load();
    audio.play().catch(() => {
      setIsPlaying(false);
      showToast("Playback was blocked. Use the song link below to open it in Apple Music.");
    });
  }

  function togglePlay(song = currentSong) {
    if (!song || !audioRef.current) {
      return;
    }

    if (currentSong?.externalId !== song.externalId) {
      playSong(song);
      return;
    }

    if (audioRef.current.paused) {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
        rememberSong(song);
      }).catch(() => setIsPlaying(false));
    } else {
      audioRef.current.pause();
      setIsPlaying(false);
    }
  }

  function playByOffset(offset) {
    if (!songs.length) {
      return;
    }

    const nextIndex = currentIndex === -1 ? 0 : (currentIndex + offset + songs.length) % songs.length;
    const nextSong = songs[nextIndex];
    playSong(nextSong);
  }

  function shufflePlay() {
    if (!songs.length) {
      return;
    }

    const randomSong = songs[Math.floor(Math.random() * songs.length)];
    playSong(randomSong);
  }

  function toggleFavorite(song) {
    setFavorites((previous) => {
      const exists = previous.some((item) => item.externalId === song.externalId);
      showToast(exists ? "Removed from Liked Songs" : "Added to Liked Songs");
      return exists ? previous.filter((item) => item.externalId !== song.externalId) : [song, ...previous];
    });
  }

  function addToPlaylist(song) {
    setPlaylists((previous) => {
      const [firstPlaylist, ...rest] = previous;
      const target = firstPlaylist || { id: crypto.randomUUID(), name: "My Playlist", songs: [] };
      const exists = target.songs.some((item) => item.externalId === song.externalId);
      const updatedTarget = exists ? target : { ...target, songs: [song, ...target.songs] };
      showToast(exists ? `Already in ${target.name}` : `Added to ${target.name}`);
      return [updatedTarget, ...rest];
    });
  }

  function createPlaylist() {
    const nextNumber = playlists.length + 1;
    const playlist = { id: crypto.randomUUID(), name: `My Playlist ${nextNumber}`, songs: [] };
    setPlaylists((previous) => [playlist, ...previous]);
    setActiveView("playlists");
    showToast(`${playlist.name} created`);
  }

  function renderSongsGrid(list) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4 2xl:grid-cols-5">
        {list.map((song) => (
          <SongCard
            key={song.externalId}
            song={song}
            isActive={currentSong?.externalId === song.externalId}
            isPlaying={isPlaying}
            isFavorite={favoriteIds.has(song.externalId)}
            onPlay={togglePlay}
            onFavorite={toggleFavorite}
            onAddToPlaylist={addToPlaylist}
          />
        ))}
      </div>
    );
  }

  function renderSongRows(list) {
    return (
      <div className="space-y-1">
        {list.map((song, index) => (
          <SongRow
            key={song.externalId}
            song={song}
            index={index}
            isActive={currentSong?.externalId === song.externalId}
            isPlaying={isPlaying}
            isFavorite={favoriteIds.has(song.externalId)}
            onPlay={togglePlay}
            onFavorite={toggleFavorite}
            onAddToPlaylist={addToPlaylist}
          />
        ))}
      </div>
    );
  }

  function renderContent() {
    if (activeView === "favorites") {
      return (
        <section>
          <SectionHeader title="Liked Songs" subtitle={`${favorites.length} songs saved on this device`} />
          {favorites.length ? renderSongRows(favorites) : <EmptyState title="No liked songs yet" text="Tap the heart on any song to save it here." />}
        </section>
      );
    }

    if (activeView === "playlists") {
      return (
        <section className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <SectionHeader title="Your Playlists" subtitle="Local demo playlists for your MCA project UI" />
            <button type="button" onClick={createPlaylist} className="rounded-full bg-white px-4 py-2 text-sm font-bold text-black hover:scale-105">
              Create Playlist
            </button>
          </div>
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {playlists.map((playlist) => (
              <article key={playlist.id} className="rounded-lg bg-white/[0.06] p-5">
                <div className="flex size-20 items-center justify-center rounded-lg bg-gradient-to-br from-blueFlow to-emerald-400">
                  <ListMusic />
                </div>
                <h3 className="mt-4 text-xl font-black">{playlist.name}</h3>
                <p className="mt-1 text-sm text-muted">{playlist.songs.length} songs</p>
                <div className="mt-4">{playlist.songs.length ? renderSongRows(playlist.songs) : <p className="text-sm text-muted">Use the plus button on a song to add it here.</p>}</div>
              </article>
            ))}
          </div>
        </section>
      );
    }

    if (activeView === "recent") {
      return (
        <section>
          <SectionHeader title="Recently Played" subtitle="Your latest playback history" />
          {recentlyPlayed.length ? renderSongRows(recentlyPlayed) : <EmptyState title="Nothing played yet" text="Play any track and it will appear here." />}
        </section>
      );
    }

    if (activeView === "languages") {
      return (
        <section>
          <SectionHeader title="Browse By Language" subtitle="Quick discovery for Kannada, Hindi, Telugu, and English" />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {languages.map((language) => (
              <button
                key={language}
                type="button"
                onClick={() => runSearch(`${language} songs`)}
                className="rounded-lg bg-gradient-to-br from-white/16 to-white/6 p-6 text-left transition hover:-translate-y-1 hover:bg-white/12"
              >
                <Mic2 className="text-emerald-400" />
                <span className="mt-6 block text-2xl font-black">{language}</span>
                <span className="mt-2 block text-sm text-muted">Popular songs, artists, albums</span>
              </button>
            ))}
          </div>
        </section>
      );
    }

    return (
      <section className="space-y-10">
        <div className="rounded-xl bg-gradient-to-br from-emerald-500/24 via-blue-500/16 to-pink-500/18 p-6 md:p-8">
          <div className="max-w-3xl">
            <p className="flex items-center gap-2 text-sm font-bold uppercase tracking-[0.2em] text-emerald-300">
              <Sparkles size={18} />
              iTunes preview playback
            </p>
            <h2 className="mt-4 text-4xl font-black md:text-6xl">Music for every language mood.</h2>
            <p className="mt-4 text-sm leading-6 text-slate-200 md:text-base">
              Search real songs, play legal previews, save favorites, build playlists, and keep your library in one place.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" onClick={shufflePlay} className="inline-flex items-center gap-2 rounded-full bg-emerald-400 px-5 py-3 font-bold text-black">
                <Shuffle size={18} />
                Shuffle
              </button>
              <button type="button" onClick={() => setActiveView("favorites")} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-5 py-3 font-bold text-white hover:bg-white/16">
                <Heart size={18} />
                My Favorites
              </button>
            </div>
          </div>
        </div>

        <section>
          <SectionHeader title={activeView === "search" ? `Results for "${query}"` : "Made For You"} subtitle={`${songs.length} playable preview tracks`} />
          {loading && <Loader2 className="animate-spin text-emerald-400" aria-label="Loading songs" />}
          {error && <div className="rounded-lg border border-red-400/30 bg-red-500/10 p-4 text-sm text-red-100">{error}</div>}
          {!loading && !error && songs.length === 0 && <EmptyState title="No songs found" text="Try Arijit Singh, Anisuthide, Sid Sriram, or Hindi hits." />}
          {renderSongsGrid(songs)}
        </section>

        <section>
          <SectionHeader title="Quick Picks" subtitle="Jump into a language, artist, or mood" />
          <div className="flex flex-wrap gap-2">
            {[...quickSearches, ...moods].map((term) => (
              <button key={term} type="button" onClick={() => runSearch(term)} className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/16">
                {term}
              </button>
            ))}
          </div>
        </section>
      </section>
    );
  }

  return (
    <main className="min-h-screen bg-night text-ink">
      <audio
        ref={audioRef}
        src={currentSong?.audioUrl}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onError={() => {
          setIsPlaying(false);
          setError("This preview could not be played. Open the official song link below to listen.");
        }}
        onEnded={() => playByOffset(1)}
        onTimeUpdate={(event) => {
          const audio = event.currentTarget;
          setProgress(audio.duration ? (audio.currentTime / audio.duration) * 100 : 0);
        }}
      />

      {mobileOpen && <div className="fixed inset-0 z-30 bg-black/70 lg:hidden" onClick={() => setMobileOpen(false)} />}

      <div className="lg:grid lg:grid-cols-[288px_1fr]">
        <Sidebar
          activeView={activeView}
          setActiveView={setActiveView}
          playlists={playlists}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
        />
        <div className="min-h-screen pb-40">
          <TopBar
            query={query}
            setQuery={setQuery}
            activeView={activeView}
            setMobileOpen={setMobileOpen}
            onSubmitSearch={(event) => {
              event.preventDefault();
              runSearch(query);
            }}
          />
          <div className="px-4 py-6 md:px-6">{renderContent()}</div>
        </div>
      </div>

      {toast && (
        <div className="fixed bottom-32 left-1/2 z-50 -translate-x-1/2 rounded-full bg-white px-4 py-2 text-sm font-bold text-black shadow-xl">
          {toast}
        </div>
      )}

      <footer className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-black/95 px-4 py-3 backdrop-blur-xl">
        <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-center">
          <div className="flex min-w-0 items-center gap-3">
            {currentSong?.artworkUrl ? (
              <img src={currentSong.artworkUrl} alt={`${currentSong.title} artwork`} className="size-14 rounded object-cover" />
            ) : (
              <div className="flex size-14 items-center justify-center rounded bg-panel">
                <Disc3 />
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate font-bold">{currentSong?.title || "Select a song"}</p>
              <p className="truncate text-sm text-muted">{currentSong?.artist || "AudioVault"}</p>
              {currentSong?.sourceUrl && (
                <a href={currentSong.sourceUrl} target="_blank" rel="noreferrer" className="text-xs text-emerald-400 hover:text-white">
                  Open official song link
                </a>
              )}
            </div>
            {currentSong && (
              <button type="button" onClick={() => toggleFavorite(currentSong)} className="rounded-full p-2 text-muted hover:text-pinkFlow" aria-label="Toggle favorite">
                <Heart size={18} fill={favoriteIds.has(currentSong.externalId) ? "currentColor" : "none"} className={favoriteIds.has(currentSong.externalId) ? "text-pinkFlow" : ""} />
              </button>
            )}
          </div>

          <div className="flex items-center justify-center gap-3">
            <button type="button" onClick={shufflePlay} className="rounded-full p-2 text-muted hover:text-white" aria-label="Shuffle">
              <Shuffle size={18} />
            </button>
            <button type="button" onClick={() => playByOffset(-1)} className="rounded-full p-3 text-muted hover:bg-white/10 hover:text-white" aria-label="Previous song">
              <SkipBack size={20} />
            </button>
            <button type="button" onClick={() => togglePlay()} className="inline-flex size-12 items-center justify-center rounded-full bg-white text-black hover:scale-105" aria-label={isPlaying ? "Pause" : "Play"}>
              {isPlaying ? <Pause size={22} /> : <Play size={22} fill="currentColor" />}
            </button>
            <button type="button" onClick={() => playByOffset(1)} className="rounded-full p-3 text-muted hover:bg-white/10 hover:text-white" aria-label="Next song">
              <SkipForward size={20} />
            </button>
          </div>

          <div className="flex items-center gap-4 md:justify-end">
            <Equalizer active={isPlaying} />
            <div className="hidden items-center gap-2 sm:flex">
              <Volume2 size={18} className="text-muted" />
              <input type="range" min="0" max="1" step="0.01" value={volume} onChange={(event) => setVolume(Number(event.target.value))} className="w-24 accent-emerald-400" aria-label="Volume" />
            </div>
          </div>
        </div>
        <div className="mt-3 h-1 overflow-hidden rounded-full bg-white/10">
          <div className="h-full rounded-full bg-emerald-400" style={{ width: `${progress}%` }} />
        </div>
      </footer>
    </main>
  );
}

function EmptyState({ title, text }) {
  return (
    <div className="rounded-lg border border-white/10 bg-white/[0.04] p-8 text-center">
      <Disc3 className="mx-auto text-emerald-400" size={42} />
      <h3 className="mt-4 text-xl font-bold">{title}</h3>
      <p className="mt-2 text-muted">{text}</p>
    </div>
  );
}
