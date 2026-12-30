export type MediaType = "movie" | "tv";
export type ContentScope = MediaType | "all";

export interface Movie {
  id: number;
  title?: string;
  name?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  overview?: string;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  genre_ids?: number[];
  media_type?: MediaType;
}

export interface MoviePage {
  page: number;
  results: Movie[];
  total_pages: number;
  total_results: number;
}

const BASE_URL = "https://api.themoviedb.org/3";
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;

async function request<T>(
  path: string,
  parameters: Record<string, string>,
  signal?: AbortSignal,
): Promise<T> {
  if (!API_KEY) {
    throw new Error("Missing TMDB API key in VITE_TMDB_API_KEY.");
  }

  const query = new URLSearchParams({
    api_key: API_KEY,
    language: "en-US",
    ...parameters,
  });
  const response = await fetch(`${BASE_URL}${path}?${query.toString()}`, { signal });

  if (!response.ok) {
    throw new Error(`TMDB request failed (${response.status}). Please try again.`);
  }

  return (await response.json()) as T;
}

export async function fetchTrending(page = 1, signal?: AbortSignal): Promise<MoviePage> {
  const data = await request<MoviePage>("/trending/all/week", { page: String(page) }, signal);
  return {
    ...data,
    results: data.results.map((movie) => ({
      ...movie,
      media_type: movie.media_type ?? (movie.name ? "tv" : "movie"),
    })),
  };
}

export async function fetchDiscover(
  mediaType: MediaType,
  genreId: number | null,
  sortBy: string,
  page = 1,
  signal?: AbortSignal,
): Promise<MoviePage> {
  const resolvedSortBy =
    mediaType === "tv" && sortBy === "release_date.desc"
      ? "first_air_date.desc"
      : sortBy;
  const parameters: Record<string, string> = {
    page: String(page),
    sort_by: resolvedSortBy,
    include_adult: "false",
  };
  if (genreId !== null) parameters.with_genres = String(genreId);
  if (sortBy === "vote_average.desc") parameters["vote_count.gte"] = "50";

  const data = await request<MoviePage>(`/discover/${mediaType}`, parameters, signal);
  return {
    ...data,
    results: data.results.map((movie) => ({ ...movie, media_type: mediaType })),
  };
}

export async function searchContent(
  query: string,
  scope: ContentScope,
  page = 1,
  signal?: AbortSignal,
): Promise<MoviePage> {
  const path = scope === "all" ? "/search/multi" : `/search/${scope}`;
  const data = await request<MoviePage>(
    path,
    {
      query,
      page: String(page),
      include_adult: "false",
    },
    signal,
  );
  return {
    ...data,
    results: data.results
      .filter((movie) => movie.media_type !== undefined || scope !== "all")
      .map((movie) => ({
        ...movie,
        media_type: movie.media_type ?? (scope === "tv" ? "tv" : "movie"),
      })),
  };
}

export async function fetchTrailerKey(
  movie: Movie,
  signal?: AbortSignal,
): Promise<string | null> {
  const mediaType = movie.media_type ?? (movie.name ? "tv" : "movie");
  const data = await request<{
    results: Array<{ key: string; site: string; type: string; official?: boolean }>;
  }>(`/${mediaType}/${movie.id}/videos`, {}, signal);
  const trailer = data.results.find(
    (video) => video.site === "YouTube" && video.type === "Trailer",
  );

  return trailer?.key ?? null;
}
