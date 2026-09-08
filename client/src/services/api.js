const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

async function request(path) {
  const response = await fetch(`${apiBaseUrl}${path}`);

  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.message || "Request failed");
  }

  return response.json();
}

export const clientId = localStorage.getItem("audiovault:client-id") || crypto.randomUUID();
localStorage.setItem("audiovault:client-id", clientId);

export function searchSongs(query) {
  return request(`/songs/search?q=${encodeURIComponent(query)}&limit=24`);
}

export function getTrendingSongs() {
  return request("/songs/trending?limit=24");
}

export function getFavorites() {
  return request(`/songs/favorites?clientId=${encodeURIComponent(clientId)}`);
}

export function saveFavorite(song) {
  return fetch(`${apiBaseUrl}/songs/favorites`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...song, clientId })
  }).then(async (response) => {
    if (!response.ok) throw new Error("Could not save favorite");
    return response.json();
  });
}

export function deleteFavorite(externalId) {
  return fetch(`${apiBaseUrl}/songs/favorites/${encodeURIComponent(externalId)}?clientId=${encodeURIComponent(clientId)}`, {
    method: "DELETE"
  }).then((response) => {
    if (!response.ok) throw new Error("Could not remove favorite");
  });
}
