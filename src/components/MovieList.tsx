import type { Movie } from "../api";
import MovieCard from "./MovieCard";

interface MovieListProps {
  movies: Movie[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onOpen: (movie: Movie) => void;
  onToggleWatchlist: (movie: Movie) => void;
  isSaved: (movie: Movie) => boolean;
  isWatchlist: boolean;
  onBrowse: () => void;
}

function MovieList({
  movies,
  isLoading,
  error,
  onRetry,
  onOpen,
  onToggleWatchlist,
  isSaved,
  isWatchlist,
  onBrowse,
}: MovieListProps) {
  if (isLoading && movies.length === 0) {
    return (
      <div className="movie-grid" aria-label="Loading titles" aria-busy="true">
        {Array.from({ length: 10 }, (_, index) => (
          <div className="movie-skeleton" key={index}>
            <div className="skeleton-poster" />
            <div className="skeleton-line" />
            <div className="skeleton-line short" />
          </div>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="empty-state error-state" role="alert">
        <span className="empty-icon" aria-hidden="true">!</span>
        <p className="section-kicker">THAT'S A PLOT TWIST</p>
        <h3>We couldn't load this collection.</h3>
        <p>{error}</p>
        <button className="secondary-button" type="button" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  if (movies.length === 0) {
    return (
      <div className="empty-state">
        <span className="empty-icon" aria-hidden="true">{isWatchlist ? "♡" : "⌕"}</span>
        <p className="section-kicker">
          {isWatchlist ? "YOUR LIST IS WAITING" : "NO MATCHES THIS TIME"}
        </p>
        <h3>{isWatchlist ? "A blank slate, for now." : "Nothing on this reel."}</h3>
        <p>
          {isWatchlist
            ? "Save the films and series you want to remember. They’ll be right here."
            : "Try another title or genre and we’ll take another look."}
        </p>
        {isWatchlist && (
          <button className="secondary-button" type="button" onClick={onBrowse}>
            Find something to watch
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="movie-grid">
      {movies.map((movie) => (
        <MovieCard
          key={`${movie.media_type ?? "movie"}-${movie.id}`}
          movie={movie}
          isSaved={isSaved(movie)}
          onOpen={onOpen}
          onToggleWatchlist={onToggleWatchlist}
        />
      ))}
    </div>
  );
}

export default MovieList;
