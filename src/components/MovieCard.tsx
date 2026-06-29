interface MovieCardProps {
  movie: {
    title: string;
    id: number;
    poster_path?: string | null;
    overview?: string;
  };
}

const MovieCard = ({ movie }: MovieCardProps) => {
  const poster = movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : undefined;
  const description = movie.overview && movie.overview.trim().length > 0 ? movie.overview : "No description available.";

  return (
    <article className="group overflow-hidden rounded-2xl border border-white/10 bg-slate-900/80 shadow-xl transition duration-300 hover:-translate-y-1 hover:shadow-2xl">
      <div className="relative h-72 w-full overflow-hidden bg-slate-800">
        {poster ? (
          <img src={poster} alt={movie.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-gray-400">No image available</div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent" />
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-lg font-semibold text-white">{movie.title}</h3>
          <span className="rounded-full border border-blue-400/20 bg-blue-400/10 px-2.5 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-blue-300">
            Movie
          </span>
        </div>
        <p className="mt-2 text-sm text-gray-300 max-h-20 overflow-hidden">{description}</p>
      </div>
    </article>
  );
};

export default MovieCard;