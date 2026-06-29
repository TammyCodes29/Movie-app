import { useEffect, useState } from "react";
import MovieCard from "./components/MovieCard";
import SearchBar from "./components/SearchBar";
import MovieList from "./components/MovieList";
import { fetchPopular, searchMovies as apiSearch } from "./api";

interface Movie {
  id: number;
  title: string;
  poster_path: string | null | undefined;
  overview: string;
}

function App() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const data = await fetchPopular();
        setMovies(data.results || []);
      } catch (err) {
        const message = err instanceof Error ? err.message : "Failed to load popular movies.";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, []);

  // Debounced live search: runs when user types
  useEffect(() => {
    const handle = setTimeout(() => {
      const doSearch = async () => {
        if (!searchQuery) {
          // restore popular when query cleared
          setIsLoading(true);
          setError(null);
          try {
            const data = await fetchPopular();
            setMovies(data.results || []);
          } catch (err) {
            const message = err instanceof Error ? err.message : "Failed to load popular movies.";
            setError(message);
          } finally {
            setIsLoading(false);
          }
          return;
        }

        setIsLoading(true);
        setError(null);
        try {
          const data = await apiSearch(searchQuery);
          setMovies(data.results || []);
        } catch (err) {
          const message = err instanceof Error ? err.message : "Search failed. Try again.";
          setError(message);
        } finally {
          setIsLoading(false);
        }
      };
      doSearch();
    }, 300);

    return () => clearTimeout(handle);
  }, [searchQuery]);

  const featuredMovie = movies[0];

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(59,130,246,0.18),_transparent_35%),linear-gradient(135deg,_#0f172a,_#111827_55%,_#1f2937)] text-white">
      <div className="max-w-6xl mx-auto px-4 py-8 sm:py-10">
        <header className="rounded-3xl border border-white/10 bg-white/10 backdrop-blur-xl shadow-2xl p-6 sm:p-8 mb-8 animate-[fadeIn_0.5s_ease-out]">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-sm uppercase tracking-[0.35em] text-blue-300 mb-3">Discover your next watch</p>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">Movie Explorer</h1>
              <p className="mt-3 text-sm sm:text-base text-gray-300">
                Browse popular titles or search instantly as you type. A cleaner, more modern movie experience.
              </p>
            </div>
            <SearchBar value={searchQuery} onChange={setSearchQuery} />
          </div>
        </header>

        <main className="space-y-8">
          {featuredMovie && !isLoading && !error && (
            <section className="overflow-hidden rounded-3xl border border-white/10 bg-slate-950/70 shadow-2xl">
              <div className="grid md:grid-cols-[1.1fr_0.9fr]">
                <div className="p-6 sm:p-8">
                  <p className="text-sm uppercase tracking-[0.3em] text-blue-300">Featured pick</p>
                  <h2 className="mt-3 text-2xl sm:text-3xl font-bold">{featuredMovie.title}</h2>
                  <p className="mt-4 text-sm sm:text-base text-gray-300">
                    {featuredMovie.overview || "A compelling title from the current collection."}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
                    <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-sm text-gray-200">Trending now</span>
                    <span className="rounded-full border border-white/10 bg-white/10 px-3 py-1 text-sm text-gray-200">Curated selection</span>
                  </div>
                </div>
                <div className="h-64 md:h-full">
                  {featuredMovie.poster_path ? (
                    <img
                      src={`https://image.tmdb.org/t/p/w500${featuredMovie.poster_path}`}
                      alt={featuredMovie.title}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-slate-800 text-sm text-gray-400">
                      No featured image
                    </div>
                  )}
                </div>
              </div>
            </section>
          )}

          <MovieList movies={movies} isLoading={isLoading} error={error} renderItem={(m) => <MovieCard key={m.id} movie={m} />} />
        </main>
      </div>
    </div>
  );
}

export default App;
