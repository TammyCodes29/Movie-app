interface MovieCardProps {
    movie: {
        title: string;
        id: number;
        poster_path: string;
        overview: string;
    };
}

const MovieCard = ({movie}: MovieCardProps) => {
    return (
        <div 
          className="bg-gray-800 shadow-md rounded-lg overflow-hidden">
            <img 
            src={`https://image.tmdb.org/t/p/w500${movie.poster_path}`} 
            alt={movie.title}/>
            <div>
              <h2 className="p-4 font-bold text-lg ">{movie.title}</h2>
              <p className="text-gray-400">...{movie.overview.substring(0, 100)}...</p>
            </div>
          </div>
    )
}


export default MovieCard;