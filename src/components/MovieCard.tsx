import { useState } from "react";
import type { Movie } from "../api";

interface MovieCardProps {
  movie: Movie;
  isSaved: boolean;
  onOpen: (movie: Movie) => void;
  onToggleWatchlist: (movie: Movie) => void;
}

function getTitle(movie: Movie) {
  return movie.title ?? movie.name ?? "Untitled";
}

function MovieCard({ movie, isSaved, onOpen, onToggleWatchlist }: MovieCardProps) {
  const [posterFailed, setPosterFailed] = useState(false);
  const title = getTitle(movie);
  const poster =
    movie.poster_path && !posterFailed
      ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
      : null;
  const releaseDate = movie.release_date ?? movie.first_air_date;

  return (
    <article className="movie-card">
      <div className="movie-poster">
        {poster ? (
          <img
            src={poster}
            alt={`${title} poster`}
            loading="lazy"
            onError={() => setPosterFailed(true)}
          />
        ) : (
          <div className="poster-placeholder" aria-label="Poster unavailable">
            <span>F</span>
            <small>FRAME / TITLE</small>
          </div>
        )}
        <button
          className="poster-open"
          type="button"
          onClick={() => onOpen(movie)}
          aria-label={`View details for ${title}`}
        />
        <div className="poster-actions">
          <button
            className={`poster-action${isSaved ? " is-saved" : ""}`}
            type="button"
            onClick={() => onToggleWatchlist(movie)}
            aria-label={`${isSaved ? "Remove" : "Add"} ${title} ${isSaved ? "from" : "to"} your watchlist`}
            aria-pressed={isSaved}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M12 20.2 4.8 13.4a4.8 4.8 0 0 1 6.8-6.8L12 7l.4-.4a4.8 4.8 0 0 1 6.8 6.8L12 20.2Z" />
            </svg>
          </button>
          <button
            className="poster-action details-action"
            type="button"
            onClick={() => onOpen(movie)}
            aria-label={`More details about ${title}`}
          >
            <span aria-hidden="true">↗</span>
          </button>
        </div>
        {movie.vote_average !== undefined && movie.vote_average > 0 && (
          <span className="rating-badge">
            <span aria-hidden="true">★</span> {movie.vote_average.toFixed(1)}
          </span>
        )}
      </div>
      <div className="movie-card-info">
        <button
          className="movie-title"
          type="button"
          onClick={() => onOpen(movie)}
          title={title}
        >
          {title}
        </button>
        <div className="movie-card-meta">
          <span>{releaseDate ? releaseDate.slice(0, 4) : "Coming soon"}</span>
          <span className="meta-separator" aria-hidden="true">·</span>
          <span>{movie.media_type === "tv" ? "Series" : "Film"}</span>
        </div>
      </div>
    </article>
  );
}

export default MovieCard;
