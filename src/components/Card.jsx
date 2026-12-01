import PropTypes from "prop-types";
import { IoFilmOutline, IoStar } from "react-icons/io5";
import WishlistButton from "./WishlistButton";
import { imageUrl, year } from "../utils/tmdb";

const Card = ({ movie, onClick, children }) => {
  const poster = imageUrl(movie.poster_path, "w342");
  const rating =
    typeof movie.vote_average === "number" && movie.vote_average > 0
      ? movie.vote_average.toFixed(1)
      : null;

  return (
    <article className="group relative flex flex-col">
      <button
        type="button"
        onClick={() => onClick(movie)}
        className="relative block aspect-2/3 w-full overflow-hidden rounded-lg bg-lightgray/40 shadow-sm ring-1 ring-black/5 transition duration-300 group-hover:-translate-y-1 group-hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple"
        aria-label={`Open details for ${movie.title}`}
      >
        {poster ? (
          <img
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            src={poster}
            alt=""
            loading="lazy"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 p-4 text-center text-gray">
            <IoFilmOutline className="text-4xl" />
            <span className="text-sm">No poster available</span>
          </div>
        )}
        {rating && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-xs font-semibold text-white backdrop-blur">
            <IoStar className="text-purple" />
            {rating}
          </span>
        )}
      </button>

      <WishlistButton movie={movie} className="absolute top-2 right-2" />

      <div className="mt-3 flex flex-1 flex-col">
        <h3
          className="line-clamp-2 font-semibold leading-tight"
          title={movie.title}
        >
          {movie.title}
        </h3>
        <p className="mt-0.5 text-sm text-gray">{year(movie.release_date)}</p>
        {children}
      </div>
    </article>
  );
};

Card.propTypes = {
  movie: PropTypes.object.isRequired,
  onClick: PropTypes.func.isRequired,
  children: PropTypes.node,
};

export const CardSkeleton = () => (
  <div className="animate-pulse" aria-hidden="true">
    <div className="aspect-2/3 w-full rounded-lg bg-lightgray/40" />
    <div className="mt-3 h-4 w-3/4 rounded bg-lightgray/40" />
    <div className="mt-2 h-3 w-1/4 rounded bg-lightgray/40" />
  </div>
);

export const MovieGrid = ({ children }) => (
  <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
    {children}
  </div>
);

MovieGrid.propTypes = {
  children: PropTypes.node,
};

export default Card;
