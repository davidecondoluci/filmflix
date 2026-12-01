import PropTypes from "prop-types";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  IoCalendarClearOutline,
  IoCheckmarkCircle,
  IoClose,
  IoEllipseOutline,
  IoFilmOutline,
  IoPlay,
  IoStar,
  IoTimeOutline,
} from "react-icons/io5";
import WishlistButton from "./WishlistButton";
import Spinner from "./Spinner";
import Card from "./Card";
import { useWishlist } from "../hooks/useWishlist";
import { formatRuntime, getMovieDetails, imageUrl, year } from "../utils/tmdb";

const Detail = ({ movieId, onClose, onSelect }) => {
  const [details, setDetails] = useState(null);
  const [error, setError] = useState("");
  const [showTrailer, setShowTrailer] = useState(false);
  const dialogRef = useRef(null);
  const scrollRef = useRef(null);
  const { getItem, setWatched, isPending } = useWishlist();

  useEffect(() => {
    const controller = new AbortController();
    setDetails(null);
    setError("");
    setShowTrailer(false);
    getMovieDetails(movieId, controller.signal)
      .then(setDetails)
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message);
      });
    scrollRef.current?.scrollTo({ top: 0 });
    return () => controller.abort();
  }, [movieId]);

  // Esc per chiudere + blocco dello scroll della pagina
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const { overflow, paddingRight } = document.body.style;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    document.body.style.paddingRight = `${scrollbar}px`;
    dialogRef.current?.focus();
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      document.body.style.paddingRight = paddingRight;
    };
  }, [onClose]);

  const wishlistItem = getItem(movieId);
  const trailer = details?.videos?.results?.find(
    (v) =>
      v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser"),
  );
  const directors =
    details?.credits?.crew?.filter((c) => c.job === "Director") ?? [];
  const cast = details?.credits?.cast?.slice(0, 12) ?? [];
  const similar =
    details?.similar?.results?.filter((m) => m.poster_path).slice(0, 8) ?? [];
  const backdrop = imageUrl(details?.backdrop_path, "w1280");
  const poster = imageUrl(details?.poster_path, "w500");

  return (
    <motion.div
      className="fixed inset-0 z-40 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center sm:p-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={details?.title || "Movie details"}
        tabIndex={-1}
        initial={{ y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 40, opacity: 0 }}
        transition={{ type: "spring", damping: 28, stiffness: 300 }}
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl outline-none sm:rounded-2xl"
      >
        <button
          type="button"
          className="absolute top-3 right-3 z-20 grid h-10 w-10 place-items-center rounded-full bg-black/60 text-2xl text-white backdrop-blur transition hover:bg-black"
          onClick={onClose}
          aria-label="Close"
        >
          <IoClose />
        </button>
        <div ref={scrollRef} className="overflow-y-auto overscroll-contain">
          {!details && !error && (
            <div className="grid h-96 place-items-center">
              <Spinner />
            </div>
          )}

          {error && (
            <div className="grid h-72 place-items-center p-8 text-center">
              <div>
                <p className="text-lg font-semibold">
                  Could not load this movie
                </p>
                <p className="mt-1 text-gray">{error}</p>
              </div>
            </div>
          )}

          {details && (
            <>
              {/* Hero con backdrop */}
              <div className="relative h-48 overflow-hidden bg-black sm:h-72">
                {backdrop && (
                  <img
                    src={backdrop}
                    alt=""
                    className="h-full w-full object-cover opacity-80"
                  />
                )}
                <div className="absolute inset-0 bg-linear-to-t from-white via-white/30 to-transparent" />
              </div>

              <div className="relative -mt-24 flex flex-col gap-6 px-5 pb-8 sm:-mt-32 sm:flex-row sm:px-8">
                <div className="mx-auto w-40 shrink-0 sm:mx-0 sm:w-56">
                  {poster ? (
                    <img
                      src={poster}
                      alt={details.title}
                      className="aspect-2/3 w-full rounded-lg object-cover shadow-xl ring-4 ring-white"
                    />
                  ) : (
                    <div className="flex aspect-2/3 w-full items-center justify-center rounded-lg bg-lightgray text-gray shadow-xl ring-4 ring-white">
                      <IoFilmOutline className="text-5xl" />
                    </div>
                  )}
                </div>

                <div className="flex-1 space-y-4 sm:pt-28">
                  <div>
                    <h2 className="text-3xl leading-tight font-bold sm:text-4xl">
                      {details.title}{" "}
                      <span className="font-light text-gray">
                        ({year(details.release_date)})
                      </span>
                    </h2>
                    {details.tagline && (
                      <p className="mt-1 text-gray italic">{details.tagline}</p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray">
                    {details.vote_average > 0 && (
                      <span className="inline-flex items-center gap-1 font-semibold text-black">
                        <IoStar className="text-purple" />
                        {details.vote_average.toFixed(1)}
                        <span className="font-normal text-gray">
                          / 10 · {details.vote_count.toLocaleString()} votes
                        </span>
                      </span>
                    )}
                    {details.release_date && (
                      <span className="inline-flex items-center gap-1">
                        <IoCalendarClearOutline />
                        {new Date(details.release_date).toLocaleDateString(
                          undefined,
                          { year: "numeric", month: "long", day: "numeric" },
                        )}
                      </span>
                    )}
                    {details.runtime > 0 && (
                      <span className="inline-flex items-center gap-1">
                        <IoTimeOutline />
                        {formatRuntime(details.runtime)}
                      </span>
                    )}
                  </div>

                  {details.genres?.length > 0 && (
                    <ul className="flex flex-wrap gap-2">
                      {details.genres.map((g) => (
                        <li
                          key={g.id}
                          className="rounded-full bg-lightgray/30 px-3 py-1 text-sm text-black"
                        >
                          {g.name}
                        </li>
                      ))}
                    </ul>
                  )}

                  <div className="flex flex-wrap gap-3">
                    <WishlistButton movie={details} variant="full" />
                    {wishlistItem && (
                      <button
                        type="button"
                        disabled={isPending(movieId)}
                        onClick={() =>
                          setWatched(movieId, !wishlistItem.watched)
                        }
                        className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-medium ring-1 ring-gray/40 transition hover:ring-black disabled:opacity-60"
                      >
                        {wishlistItem.watched ? (
                          <IoCheckmarkCircle className="text-purple" />
                        ) : (
                          <IoEllipseOutline />
                        )}
                        {wishlistItem.watched ? "Watched" : "Mark as watched"}
                      </button>
                    )}
                    {trailer && (
                      <button
                        type="button"
                        onClick={() => setShowTrailer((s) => !s)}
                        className="inline-flex items-center gap-2 rounded-full bg-black px-5 py-2.5 font-medium text-white transition hover:bg-black/80"
                      >
                        <IoPlay />
                        {showTrailer ? "Hide trailer" : "Watch trailer"}
                      </button>
                    )}
                  </div>

                  {showTrailer && trailer && (
                    <div className="aspect-video overflow-hidden rounded-lg bg-black">
                      <iframe
                        className="h-full w-full"
                        src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1`}
                        title={trailer.name}
                        allow="autoplay; encrypted-media; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  )}

                  <section>
                    <h3 className="mb-1 text-lg font-semibold">Overview</h3>
                    <p className="leading-relaxed text-black/80">
                      {details.overview || "No overview available."}
                    </p>
                  </section>

                  {directors.length > 0 && (
                    <p className="text-sm">
                      <span className="text-gray">Directed by </span>
                      <span className="font-medium">
                        {directors.map((d) => d.name).join(", ")}
                      </span>
                    </p>
                  )}
                </div>
              </div>

              {cast.length > 0 && (
                <section className="border-t border-lightgray/50 px-5 py-6 sm:px-8">
                  <h3 className="mb-4 text-lg font-semibold">Top cast</h3>
                  <ul className="-mx-5 flex gap-4 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8">
                    {cast.map((person) => (
                      <li key={person.credit_id} className="w-24 shrink-0">
                        <div className="aspect-square overflow-hidden rounded-full bg-lightgray/40">
                          {person.profile_path ? (
                            <img
                              src={imageUrl(person.profile_path, "w185")}
                              alt={person.name}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="grid h-full w-full place-items-center text-2xl font-semibold text-gray">
                              {person.name.charAt(0)}
                            </div>
                          )}
                        </div>
                        <p className="mt-2 line-clamp-2 text-center text-sm font-medium leading-tight">
                          {person.name}
                        </p>
                        <p className="line-clamp-2 text-center text-xs text-gray">
                          {person.character}
                        </p>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {similar.length > 0 && (
                <section className="border-t border-lightgray/50 px-5 py-6 sm:px-8">
                  <h3 className="mb-4 text-lg font-semibold">
                    You might also like
                  </h3>
                  <ul className="-mx-5 flex gap-4 overflow-x-auto px-5 pt-2 pb-4 sm:-mx-8 sm:px-8">
                    {similar.map((m) => (
                      <li key={m.id} className="w-36 shrink-0 sm:w-40">
                        <Card movie={m} onClick={() => onSelect(m.id)} />
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

Detail.propTypes = {
  movieId: PropTypes.number.isRequired,
  onClose: PropTypes.func.isRequired,
  onSelect: PropTypes.func.isRequired,
};

export default Detail;
