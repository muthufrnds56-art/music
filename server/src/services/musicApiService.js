const itunesBaseUrl = process.env.MUSIC_API_BASE_URL || "https://itunes.apple.com";

const languageTerms = {
  Kannada: "kannada",
  Hindi: "hindi bollywood",
  Telugu: "telugu",
  English: "english pop"
};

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

async function fetchItunesSearch(term, options = {}) {
  const params = new URLSearchParams({
    term,
    country: options.country || "IN",
    media: "music",
    entity: "song",
    limit: String(Math.min(options.limit || 24, 50)),
    explicit: "No"
  });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  let response;

  try {
    response = await fetch(`${itunesBaseUrl}/search?${params.toString()}`, { signal: controller.signal });
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("Music provider request timed out");
    }

    throw new Error(`Music provider is unavailable: ${error.message}`);
  } finally {
    clearTimeout(timeout);
  }

  if (!response.ok) {
    throw new Error(`iTunes Search API failed with status ${response.status}`);
  }

  const data = await response.json();
  return (data.results || []).filter((track) => track.previewUrl);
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

export async function searchSongs(query, options = {}) {
  const fallbackLanguage = options.language || "English";
  const tracks = await fetchItunesSearch(query, options);

  return uniqueTracks(tracks).map((track) => mapItunesTrack(track, fallbackLanguage));
}

export async function getTrendingSongs(options = {}) {
  const results = await Promise.allSettled([
    fetchItunesSearch("bollywood hits", { ...options, limit: 12 }),
    fetchItunesSearch("kannada hits", { ...options, limit: 8 }),
    fetchItunesSearch("telugu hits", { ...options, limit: 8 }),
    fetchItunesSearch("english pop", { ...options, limit: 8 })
  ]);

  const tracks = results
    .filter((result) => result.status === "fulfilled")
    .flatMap((result) => result.value);

  if (!tracks.length) {
    throw new Error("Music provider returned no songs. Please try again.");
  }

  return uniqueTracks(tracks)
    .slice(0, options.limit || 24)
    .map((track) => mapItunesTrack(track));
}

export async function getSongsByLanguage(language, options = {}) {
  const searchTerm = languageTerms[language] || language;
  const tracks = await fetchItunesSearch(searchTerm, options);

  return uniqueTracks(tracks).map((track) => mapItunesTrack(track, language));
}

export async function getRecommendations(options = {}) {
  if (options.genre) {
    return searchSongs(options.genre, options);
  }

  if (options.language) {
    return getSongsByLanguage(options.language, options);
  }

  return getTrendingSongs(options);
}
