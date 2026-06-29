const BASE = "https://api.themoviedb.org/3";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

async function fetchJson(url: string) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);
  return res.json();
}

export async function fetchPopular(page = 1) {
  if (!API_KEY) throw new Error("Missing TMDB API key in VITE_TMDB_API_KEY");
  const url = `${BASE}/movie/popular?api_key=${API_KEY}&language=en-US&page=${page}`;
  return fetchJson(url);
}

export async function searchMovies(query: string, page = 1) {
  if (!API_KEY) throw new Error("Missing TMDB API key in VITE_TMDB_API_KEY");
  const encoded = encodeURIComponent(query);
  const url = `${BASE}/search/movie?api_key=${API_KEY}&language=en-US&query=${encoded}&page=${page}&include_adult=false`;
  return fetchJson(url);
}

export default { fetchPopular, searchMovies };
