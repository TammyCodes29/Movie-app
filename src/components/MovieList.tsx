import React from "react";

interface Movie {
  id: number;
  title: string;
  poster_path?: string | null;
  overview?: string;
}

interface Props {
  movies: Movie[];
  isLoading: boolean;
  error: string | null;
  renderItem: (m: Movie) => React.ReactNode;
}

const MovieList: React.FC<Props> = ({ movies, isLoading, error, renderItem }) => {
  if (isLoading) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/10 p-10 text-center text-gray-300 shadow-inner">
        <p className="text-lg font-medium">Loading movies...</p>
        <p className="mt-2 text-sm text-gray-400">Fetching the latest picks for you.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-red-400/30 bg-red-500/10 p-10 text-center text-red-200 shadow-inner">
        <p className="text-lg font-medium">We hit a snag</p>
        <p className="mt-2 text-sm text-red-300">{error}</p>
      </div>
    );
  }

  if (!movies || movies.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/10 p-10 text-center text-gray-300 shadow-inner">
        <p className="text-lg font-medium">No movies found</p>
        <p className="mt-2 text-sm text-gray-400">Try another title or clear the search.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {movies.map((m) => renderItem(m))}
    </div>
  );
};

export default MovieList;
