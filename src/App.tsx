import { useEffect, useState } from "react";
import MovieCard from "./components/MovieCard";
interface Movie {
  id: number;
  title: string;
  poster_path: string;
  overview: string;
}

function App() {

  const [movies, setMovies] = useState<Movie[]>([]);
  const[searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchMovies = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`https://api.themoviedb.org/3/movie/popular?api_key=${import.meta.env.VITE_TMDB_API_KEY}&language=en-US&page=1`);
        const data = await response.json();
        console.log(data);
        setMovies(data.results);
      } catch (error) {
        console.error("Failed to fetch movies", error);
      } finally {
        setIsLoading(false);
      }
    }
    fetchMovies();
  }, [])

  const searchMovies = async (e: React.FormEvent<HTMLFormElement>) => {
    // 1. Stop the page from refreshing on submit
    e.preventDefault();
    setIsLoading(true);
    
    // 2. Fetch the searched movies using our searchQuery state
    try {
      const response = await fetch(`https://api.themoviedb.org/3/search/movie?api_key=${import.meta.env.VITE_TMDB_API_KEY}&query=${searchQuery}`);
      const data = await response.json();
      
      // 3. Update our movies state with the new search results!
      setMovies(data.results);
    } catch (error) {
      console.error("Failed to search movies:", error);
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <div className="min-h-screen bg-gray-900 text-white">
      <h1 className="text-3xl font-bold underline text-center mt-10">
        My Movie App
      </h1>
      <form onSubmit={searchMovies} className="flex justify-center mb-8">
        <input 
          type="text"
          placeholder="Search for a movie..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="px-4 py-2 rounded-l-lg bg-gray-800 text-white border-none outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button type="submit" className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-r-lg font-bold transition-colors">
          Search
        </button>
      </form>
      {isLoading ? (
        <div className="text-center text-gray-400">Loading movies...</div>
      ) : movies.length === 0 ? (
        <p className="text-center text-gray-400">No movies found.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 p-10">
          {movies.map((movie) => (
            <MovieCard key={movie.id} movie={movie} />
          ))}
        </div>
      )}
    </div>
  )
}

export default App
