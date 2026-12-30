import { useEffect, useRef, useState } from "react";
import {
  fetchDiscover,
  fetchTrailerKey,
  fetchTrending,
  searchContent,
  type ContentScope,
  type MediaType,
  type Movie,
  type MoviePage,
} from "./api";
import MovieList from "./components/MovieList";

type Page = "discover" | "movies" | "tv" | "watchlist";

const STORAGE_KEY = "frame-watchlist";
const movieGenres = [
  { id: 28, name: "Action" },
  { id: 12, name: "Adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 18, name: "Drama" },
  { id: 14, name: "Fantasy" },
  { id: 27, name: "Horror" },
  { id: 10749, name: "Romance" },
  { id: 878, name: "Sci-fi" },
  { id: 53, name: "Thriller" },
];
const tvGenres = [
  { id: 10759, name: "Action & adventure" },
  { id: 16, name: "Animation" },
  { id: 35, name: "Comedy" },
  { id: 80, name: "Crime" },
  { id: 18, name: "Drama" },
  { id: 9648, name: "Mystery" },
  { id: 10765, name: "Sci-fi & fantasy" },
];

function getTitle(movie: Movie) {
  return movie.title ?? movie.name ?? "Untitled";
}

function getYear(movie: Movie) {
  const date = movie.release_date ?? movie.first_air_date;
  return date ? date.slice(0, 4) : null;
}

function readWatchlist(): Movie[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is Movie =>
        typeof item === "object" &&
        item !== null &&
        "id" in item &&
        typeof item.id === "number" &&
        ("title" in item || "name" in item),
    );
  } catch (error) {
    console.error("Could not read the saved watchlist from local storage.", error);
    return [];
  }
}

function App() {
  const [activePage, setActivePage] = useState<Page>("discover");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeGenre, setActiveGenre] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState("popularity.desc");
  const [pageNumber, setPageNumber] = useState(1);
  const [reloadCount, setReloadCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [watchlist, setWatchlist] = useState<Movie[]>(readWatchlist);
  const [selectedMovie, setSelectedMovie] = useState<Movie | null>(null);
  const [trailerKey, setTrailerKey] = useState<string | null>(null);
  const [trailerMessage, setTrailerMessage] = useState<string | null>(null);
  const [isTrailerLoading, setIsTrailerLoading] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const dialogCloseRef = useRef<HTMLButtonElement>(null);

  const scope: ContentScope =
    activePage === "tv" ? "tv" : activePage === "movies" ? "movie" : "all";
  const genres = activePage === "tv" ? tvGenres : movieGenres;
  const currentMovies = activePage === "watchlist" ? watchlist : movies;
  const featuredMovie = currentMovies[0];
  const sectionTitle = (() => {
    if (activePage === "watchlist") return "Your watchlist";
    if (searchQuery.trim()) return `Results for “${searchQuery.trim()}”`;
    if (activeGenre !== null) {
      return genres.find((genre) => genre.id === activeGenre)?.name ?? "Selected genre";
    }
    if (activePage === "movies") return "Popular movies";
    if (activePage === "tv") return "Popular series";
    return "Trending this week";
  })();

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  useEffect(() => {
    if (!selectedMovie) return;
    const previousFocus = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    dialogCloseRef.current?.focus();

    const handleDialogKeys = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedMovie(null);
        return;
      }
      if (event.key !== "Tab") return;

      const dialog = document.querySelector<HTMLElement>(".movie-dialog");
      const focusable = dialog?.querySelectorAll<HTMLElement>(
        'button:not(:disabled), a[href], input, select, [tabindex]:not([tabindex="-1"])',
      );
      if (!focusable?.length) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", handleDialogKeys);
    return () => {
      window.removeEventListener("keydown", handleDialogKeys);
      previousFocus?.focus();
    };
  }, [selectedMovie]);

  useEffect(() => {
    if (!selectedMovie) return;
    const controller = new AbortController();

    fetchTrailerKey(selectedMovie, controller.signal)
      .then((key) => {
        setTrailerKey(key);
        if (!key) setTrailerMessage("No trailer was listed. You can search YouTube instead.");
      })
      .catch((trailerError: unknown) => {
        if (controller.signal.aborted) return;
        setTrailerMessage(
          trailerError instanceof Error
            ? trailerError.message
            : "We couldn't look up a trailer. You can search YouTube instead.",
        );
      })
      .finally(() => {
        if (!controller.signal.aborted) setIsTrailerLoading(false);
      });

    return () => controller.abort();
  }, [selectedMovie]);

  useEffect(() => {
    if (activePage === "watchlist") return;

    const controller = new AbortController();
    const query = searchQuery.trim();

    const timeout = window.setTimeout(
      async () => {
        setIsLoading(true);
        setError(null);
        if (pageNumber === 1) setMovies([]);

        try {
          let response: MoviePage;
          if (query) {
            response = await searchContent(query, scope, pageNumber, controller.signal);
          } else if (activePage === "discover" && activeGenre === null) {
            response = await fetchTrending(pageNumber, controller.signal);
          } else {
            const mediaType: MediaType = activePage === "tv" ? "tv" : "movie";
            response = await fetchDiscover(
              mediaType,
              activeGenre,
              sortBy,
              pageNumber,
              controller.signal,
            );
          }

          setMovies((current) =>
            pageNumber === 1 ? response.results : [...current, ...response.results],
          );
          setTotalPages(response.total_pages);
        } catch (requestError) {
          if (controller.signal.aborted) return;
          setError(
            requestError instanceof Error
              ? requestError.message
              : "We couldn't load titles right now. Please try again.",
          );
        } finally {
          if (!controller.signal.aborted) setIsLoading(false);
        }
      },
      query ? 350 : 0,
    );

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [activeGenre, activePage, pageNumber, reloadCount, searchQuery, scope, sortBy]);

  function navigate(page: Page) {
    setActivePage(page);
    setSearchQuery("");
    setActiveGenre(null);
    setPageNumber(1);
    setIsLoading(page !== "watchlist");
    setError(null);
  }

  function handleSearch(value: string) {
    if (activePage === "watchlist") setActivePage("discover");
    setSearchQuery(value);
    setActiveGenre(null);
    setPageNumber(1);
  }

  function toggleWatchlist(movie: Movie) {
    const exists = watchlist.some((item) => item.id === movie.id);
    const updated = exists
      ? watchlist.filter((item) => item.id !== movie.id)
      : [movie, ...watchlist];
    setWatchlist(updated);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (storageError) {
      console.error("Could not save the watchlist to local storage.", storageError);
      setToast("Your browser could not save this watchlist.");
      return;
    }
    setToast(exists ? "Removed from your watchlist" : "Added to your watchlist");
  }

  function openMovie(movie: Movie) {
    setSelectedMovie(movie);
    setTrailerKey(null);
    setTrailerMessage(null);
    setIsTrailerLoading(true);
  }

  const pageHeading =
    activePage === "watchlist"
      ? "Keep your next watch close."
      : activePage === "movies"
        ? "Big-screen stories, picked for you."
        : activePage === "tv"
          ? "Your next favorite series starts here."
          : "A good story changes the whole evening.";
  const hasSaved = (movie: Movie) =>
    watchlist.some((item) => item.id === movie.id);

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>
      <header className="topbar">
        <div className="topbar-inner">
          <button
            className="brand"
            type="button"
            onClick={() => navigate("discover")}
            aria-label="Frame home"
          >
            <span className="brand-mark" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span>frame<span className="brand-period">.</span></span>
          </button>

          <nav className="main-nav" aria-label="Main navigation">
            {([
              ["discover", "Discover"],
              ["movies", "Movies"],
              ["tv", "Series"],
              ["watchlist", "My list"],
            ] as const).map(([page, label]) => (
              <button
                className={`nav-link${activePage === page ? " is-active" : ""}`}
                type="button"
                key={page}
                onClick={() => navigate(page)}
                aria-current={activePage === page ? "page" : undefined}
              >
                {label}
                {page === "watchlist" && watchlist.length > 0 && (
                  <span className="nav-count">{watchlist.length}</span>
                )}
              </button>
            ))}
          </nav>

          <div className="topbar-actions">
            <form
              className="search-field"
              role="search"
              onSubmit={(event) => {
                event.preventDefault();
                if (searchQuery.trim()) handleSearch(searchQuery.trim());
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="10.8" cy="10.8" r="6.8" />
                <path d="m16 16 4.5 4.5" />
              </svg>
              <input
                aria-label="Search movies and series"
                placeholder="Find a film or series"
                value={searchQuery}
                onChange={(event) => handleSearch(event.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="search-clear"
                  aria-label="Clear search"
                  onClick={() => handleSearch("")}
                >
                  ×
                </button>
              )}
            </form>
            <span className="header-divider" aria-hidden="true" />
            <button
              type="button"
              className="sign-in-button"
              onClick={() => setToast("Sign-in will be added after the UI review.")}
            >
              <span className="avatar-dot">G</span>
              <span className="sign-in-label">Sign in</span>
            </button>
          </div>
        </div>
      </header>

      <main id="main-content" className="main-content">
        <section className={`hero${featuredMovie?.backdrop_path ? " has-image" : ""}`}>
          <div
            className="hero-backdrop"
            aria-hidden="true"
            style={
              featuredMovie?.backdrop_path
                ? {
                    backgroundImage: `url(https://image.tmdb.org/t/p/w1280${featuredMovie.backdrop_path})`,
                  }
                : undefined
            }
          />
          <div className="hero-content">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              {activePage === "watchlist" ? "YOUR PERSONAL COLLECTION" : "THE FRAME EDIT"}
            </div>
            <h1>{pageHeading}</h1>
            <p className="hero-copy">
              A little less scrolling. A lot more “this is exactly what I wanted to watch.”
            </p>
            <div className="hero-feature">
              <div className="hero-feature-art">
                {featuredMovie?.poster_path ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w185${featuredMovie.poster_path}`}
                    alt=""
                  />
                ) : (
                  <span className="poster-fallback" aria-hidden="true">F</span>
                )}
              </div>
              <div className="hero-feature-meta">
                <span className="feature-label">
                  {searchQuery.trim() ? "TOP MATCH" : "SPOTLIGHT"}
                </span>
                <strong>{featuredMovie ? getTitle(featuredMovie) : "Find your next favorite"}</strong>
                <span>
                  {featuredMovie
                    ? [getYear(featuredMovie), featuredMovie.media_type === "tv" ? "Series" : "Film"]
                        .filter(Boolean)
                        .join("  ·  ")
                    : "Fresh picks, every week"}
                </span>
              </div>
              {featuredMovie && (
                <button
                  type="button"
                  className="hero-arrow"
                  onClick={() => openMovie(featuredMovie)}
                  aria-label={`More about ${getTitle(featuredMovie)}`}
                >
                  <span aria-hidden="true">↗</span>
                </button>
              )}
            </div>
            <button
              className="hero-cta"
              type="button"
              onClick={() => {
                document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Explore the collection <span aria-hidden="true">↓</span>
            </button>
          </div>
          <div className="hero-side-note" aria-hidden="true">
            <span>01</span>
            <span />
            <span>DISCOVER</span>
          </div>
          <div className="hero-bottom-note" aria-hidden="true">
            MADE FOR YOUR NEXT “ONE MORE EPISODE”
          </div>
        </section>

        <section id="collection" className="collection-section">
          <div className="section-heading">
            <div>
              <p className="section-kicker">A SHORTLIST, NOT A SLOG</p>
              <h2>{sectionTitle}</h2>
            </div>
            <label className="sort-control">
              <span>Sort by</span>
              <select
                value={sortBy}
                onChange={(event) => {
                  setSortBy(event.target.value);
                  setPageNumber(1);
                }}
                aria-label="Sort titles"
                disabled={activePage === "discover" && !activeGenre && !searchQuery}
              >
                <option value="popularity.desc">Most popular</option>
                <option value="vote_average.desc">Top rated</option>
                <option value="release_date.desc">Newest</option>
              </select>
              <span className="select-chevron" aria-hidden="true">⌄</span>
            </label>
          </div>

          {activePage !== "watchlist" && !searchQuery.trim() && (
            <div className="genre-list" aria-label="Filter by genre">
              <button
                className={`genre-chip${activeGenre === null ? " is-selected" : ""}`}
                type="button"
                onClick={() => {
                  setActiveGenre(null);
                  setPageNumber(1);
                }}
                aria-pressed={activeGenre === null}
              >
                For you
              </button>
              {genres.map((genre) => (
                <button
                  className={`genre-chip${activeGenre === genre.id ? " is-selected" : ""}`}
                  type="button"
                  key={genre.id}
                  onClick={() => {
                    setActiveGenre(activeGenre === genre.id ? null : genre.id);
                    setPageNumber(1);
                  }}
                  aria-pressed={activeGenre === genre.id}
                >
                  {genre.name}
                </button>
              ))}
            </div>
          )}

          <div className="collection-status">
            <span>
              {searchQuery.trim()
                ? `SEARCHING ${scope === "all" ? "FILMS & SERIES" : scope === "tv" ? "SERIES" : "FILMS"}`
                : activePage === "watchlist"
                  ? `${watchlist.length} SAVED ${watchlist.length === 1 ? "TITLE" : "TITLES"}`
                  : activePage === "tv"
                    ? "SERIES TO GET INTO"
                    : "CURATED FOR YOUR NEXT WATCH"}
            </span>
            {currentMovies.length > 0 && !isLoading && (
              <span>{currentMovies.length} TITLES ON THIS PAGE</span>
            )}
          </div>

          <MovieList
            movies={currentMovies}
            isLoading={isLoading}
            error={error}
            onRetry={() => {
              setPageNumber(1);
              setReloadCount((current) => current + 1);
              setError(null);
            }}
            onOpen={openMovie}
            onToggleWatchlist={toggleWatchlist}
            isSaved={hasSaved}
            isWatchlist={activePage === "watchlist"}
            onBrowse={() => navigate("discover")}
          />

          {activePage !== "watchlist" && currentMovies.length > 0 && pageNumber < totalPages && (
            <button
              type="button"
              className={`load-more${isLoading ? " is-loading" : ""}`}
              onClick={() => setPageNumber((current) => current + 1)}
              disabled={isLoading}
            >
              {isLoading ? "Finding more titles…" : "Show me more"}
              <span aria-hidden="true">↓</span>
            </button>
          )}
        </section>

        <section className="editorial-note">
          <span className="editorial-mark" aria-hidden="true">✳</span>
          <div>
            <p className="section-kicker">A BETTER WAY TO PICK</p>
            <h2>Less endless scrolling.<br />More “that was so good.”</h2>
          </div>
          <p>
            Find something worth watching, save the ones you want to come back to, and let the
            opening credits do the rest.
          </p>
        </section>
      </main>

      <footer className="site-footer">
        <button className="brand footer-brand" type="button" onClick={() => navigate("discover")}>
          <span className="brand-mark" aria-hidden="true"><span /><span /><span /></span>
          <span>frame<span className="brand-period">.</span></span>
        </button>
        <span>Good stories. Better evenings.</span>
        <span className="footer-credit">MOVIE DATA POWERED BY TMDB</span>
      </footer>

      {selectedMovie && (
        <div
          className="dialog-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedMovie(null);
          }}
        >
          <section
            className="movie-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="movie-dialog-title"
          >
            <button
              ref={dialogCloseRef}
              type="button"
              className="dialog-close"
              onClick={() => setSelectedMovie(null)}
              aria-label="Close details"
            >
              ×
            </button>
            {selectedMovie.backdrop_path && (
              <div
                className="dialog-backdrop-image"
                style={{
                  backgroundImage: `linear-gradient(180deg, transparent, #121319), url(https://image.tmdb.org/t/p/w1280${selectedMovie.backdrop_path})`,
                }}
                aria-hidden="true"
              />
            )}
            <div className="dialog-body">
              <p className="section-kicker">
                {selectedMovie.media_type === "tv" ? "SERIES" : "FEATURED FILM"}
              </p>
              <h2 id="movie-dialog-title">{getTitle(selectedMovie)}</h2>
              <p className="dialog-metadata">
                {[getYear(selectedMovie), selectedMovie.vote_average
                  ? `★ ${selectedMovie.vote_average.toFixed(1)}`
                  : null]
                  .filter(Boolean)
                  .join("  ·  ")}
              </p>
              <p className="dialog-overview">
                {selectedMovie.overview || "A little mystery is part of the fun. Details coming soon."}
              </p>
              <div className="dialog-actions">
                {isTrailerLoading ? (
                  <button type="button" className="primary-button" disabled>
                    Finding trailer…
                  </button>
                ) : (
                  <a
                    className="primary-button trailer-link-button"
                    href={
                      trailerKey
                        ? `https://www.youtube.com/watch?v=${encodeURIComponent(trailerKey)}`
                        : `https://www.youtube.com/results?search_query=${encodeURIComponent(`${getTitle(selectedMovie)} official trailer`)}`
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {trailerKey ? "▶  Play trailer" : "⌕  Search YouTube trailers"}
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
                <button
                  type="button"
                  className={`secondary-button${hasSaved(selectedMovie) ? " is-saved" : ""}`}
                  onClick={() => toggleWatchlist(selectedMovie)}
                  aria-pressed={hasSaved(selectedMovie)}
                >
                  <span aria-hidden="true">{hasSaved(selectedMovie) ? "✓" : "+"}</span>
                  {hasSaved(selectedMovie) ? "In your list" : "Add to my list"}
                </button>
              </div>
              {trailerMessage && <p className="trailer-message" role="status">{trailerMessage}</p>}
            </div>
          </section>
        </div>
      )}

      <div className="toast" role="status" aria-live="polite" data-visible={Boolean(toast)}>
        {toast}
      </div>
    </div>
  );
}

export default App;
