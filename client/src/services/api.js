const configuredApiBaseUrl = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");
const useStandaloneItunes = !configuredApiBaseUrl && import.meta.env.PROD;
const apiBaseUrl = configuredApiBaseUrl || "http://localhost:5000/api";
const itunesBaseUrl = "https://itunes.apple.com";
const favoritesStorageKey = "audiovault:favorites";

function inferLanguage(track, fallbackLanguage = "English") {
  const text = `${track.trackName || ""} ${track.artistName || ""} ${track.collectionName || ""}`.toLowerCase();

  if (text.includes("kannada")) return "Kannada";
  if (text.includes("telugu")) return "Telugu";
  if (text.includes("hindi") || text.includes("bollywood")) return "Hindi";

  return fallbackLanguage;
}

function mapItunesTrack(track, fallbackLanguage = "English") {
  return {
    externalId: String(track.trackId),
    title: track.trackName,
    artist: track.artistName,
    artistId: String(track.artistId || ""),
    album: track.collectionName || "Single",
    albumId: String(track.collectionId || ""),
    artworkUrl: (track.artworkUrl100 || "").replace("100x100bb", "600x600bb"),
    audioUrl: track.previewUrl,
    language: inferLanguage(track, fallbackLanguage),
    genre: track.primaryGenreName || "Music",
    duration: Math.round((track.trackTimeMillis || 30000) / 1000),
    source: "iTunes Search API",
    sourceUrl: track.trackViewUrl,
    licenseUrl: "https://developer.apple.com/library/archive/documentation/AudioVideo/Conceptual/iTuneSearchAPI/",
    tags: [track.primaryGenreName, track.country].filter(Boolean),
    previewOnly: true,
    courtesy: "Preview provided courtesy of iTunes"
  };
}

function uniqueTracks(tracks) {
  const seen = new Set();

  return tracks.filter((track) => {
    if (!track.trackId || seen.has(String(track.trackId))) {
      return false;
    }

    seen.add(String(track.trackId));
    return true;
  });
}

async function fetchItunesSearch(term, limit = 24) {
  const params = new URLSearchParams({
    term,
    country: "IN",
    media: "music",
    entity: "song",
    limit: String(Math.min(limit, 50)),
    explicit: "No"
  });

  const response = await fetch(`${itunesBaseUrl}/search?${params.toString()}`);

  if (!response.ok) {
    throw new Error(`iTunes Search API failed with status ${response.status}`);
  }

  const data = await response.json();
  return (data.results || []).filter((track) => track.previewUrl);
}

function readLocalFavorites() {
  try {
    return JSON.parse(localStorage.getItem(favoritesStorageKey)) || [];
  } catch {
    return [];
  }
}

function writeLocalFavorites(favorites) {
  localStorage.setItem(favoritesStorageKey, JSON.stringify(favorites));
}

async function request(path) {
  let response;

  try {
    response = await fetch(`${apiBaseUrl}${path}`);
  } catch {
    throw new Error(`Cannot connect to AudioVault API at ${apiBaseUrl}. Start the server on port 5000.`);
  }

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.message || "Request failed");
  }

  return response.json();
}

export const clientId = localStorage.getItem("audiovault:client-id") || crypto.randomUUID();
localStorage.setItem("audiovault:client-id", clientId);

export async function searchSongs(query) {
  if (useStandaloneItunes) {
    const tracks = await fetchItunesSearch(query, 24);
    const songs = uniqueTracks(tracks).map((track) => mapItunesTrack(track));
    return { query, count: songs.length, songs };
  }

  return request(`/songs/search?q=${encodeURIComponent(query)}&limit=24`);
}

export async function getTrendingSongs() {
  if (useStandaloneItunes) {
    const results = await Promise.allSettled([
      fetchItunesSearch("bollywood hits", 12),
      fetchItunesSearch("kannada hits", 8),
      fetchItunesSearch("telugu hits", 8),
      fetchItunesSearch("english pop", 8)
    ]);

    const tracks = results
      .filter((result) => result.status === "fulfilled")
      .flatMap((result) => result.value);

    if (!tracks.length) {
      throw new Error("Music provider returned no songs. Please try again.");
    }

    const songs = uniqueTracks(tracks)
      .slice(0, 24)
      .map((track) => mapItunesTrack(track));

    return { count: songs.length, songs };
  }

  return request("/songs/trending?limit=24");
}

export async function getFavorites() {
  if (useStandaloneItunes) {
    return { favorites: readLocalFavorites() };
  }

  return request(`/songs/favorites?clientId=${encodeURIComponent(clientId)}`);
}

export async function saveFavorite(song) {
  if (useStandaloneItunes) {
    const favorites = readLocalFavorites().filter((item) => item.externalId !== song.externalId);
    const favorite = { ...song, clientId };
    writeLocalFavorites([favorite, ...favorites]);
    return { favorite };
  }

  return fetch(`${apiBaseUrl}/songs/favorites`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...song, clientId })
  }).then(async (response) => {
    if (!response.ok) throw new Error("Could not save favorite");
    return response.json();
  });
}

export async function deleteFavorite(externalId) {
  if (useStandaloneItunes) {
    const favorites = readLocalFavorites().filter((item) => item.externalId !== externalId);
    writeLocalFavorites(favorites);
    return;
  }

  return fetch(`${apiBaseUrl}/songs/favorites/${encodeURIComponent(externalId)}?clientId=${encodeURIComponent(clientId)}`, {
    method: "DELETE"
  }).then((response) => {
    if (!response.ok) throw new Error("Could not remove favorite");
  });
}
