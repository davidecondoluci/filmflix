import { useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  IoCheckmarkCircle,
  IoEllipseOutline,
  IoHeartOutline,
  IoTrashOutline,
} from "react-icons/io5";
import Card, { CardSkeleton, MovieGrid } from "../components/Card";
import { useAuth } from "../hooks/useAuth";
import { useWishlist } from "../hooks/useWishlist";
import { fromWishlistItem } from "../utils/tmdb";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "towatch", label: "To watch" },
  { key: "watched", label: "Watched" },
];

const SORTS = {
  recent: { label: "Recently added", fn: (a, b) => b.addedAt - a.addedAt },
  title: { label: "Title (A–Z)", fn: (a, b) => a.title.localeCompare(b.title) },
  rating: {
    label: "Rating",
    fn: (a, b) => (b.voteAverage ?? 0) - (a.voteAverage ?? 0),
  },
  release: {
    label: "Release date",
    fn: (a, b) => (b.releaseDate || "").localeCompare(a.releaseDate || ""),
  },
};

const Wishlist = () => {
  const { openMovie } = useOutletContext();
  const { user } = useAuth();
  const { items, loading, setWatched, remove, isPending } = useWishlist();
  const [filter, setFilter] = useState("all");
  const [sort, setSort] = useState("recent");

  const counts = useMemo(() => {
    const watched = items.filter((i) => i.watched).length;
    return { all: items.length, watched, towatch: items.length - watched };
  }, [items]);

  const visible = useMemo(
    () =>
      items
        .filter((i) =>
          filter === "all" ? true : filter === "watched" ? i.watched : !i.watched
        )
        .sort(SORTS[sort].fn),
    [items, filter, sort]
  );

  const progress = counts.all ? Math.round((counts.watched / counts.all) * 100) : 0;
  const firstName = user?.displayName?.split(" ")[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <header className="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">
            {firstName ? `${firstName}'s wishlist` : "My wishlist"}
          </h1>
          <p className="mt-1 text-gray">
            {counts.all === 0
              ? "Your saved movies will appear here."
              : `${counts.all} ${counts.all === 1 ? "movie" : "movies"} saved · ${counts.watched} watched`}
          </p>
        </div>
        {counts.all > 0 && (
          <div className="w-full md:w-64">
            <div className="mb-1 flex justify-between text-sm">
              <span className="text-gray">Watched</span>
              <span className="font-semibold">{progress}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-lightgray/40">
              <div
                className="h-full rounded-full bg-purple transition-all duration-500"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}
      </header>

      {counts.all > 0 && (
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="inline-flex rounded-full bg-lightgray/30 p-1" role="tablist">
            {FILTERS.map((f) => (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={filter === f.key}
                onClick={() => setFilter(f.key)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  filter === f.key
                    ? "bg-white text-black shadow-sm"
                    : "text-gray hover:text-black"
                }`}
              >
                {f.label}{" "}
                <span className={filter === f.key ? "text-purple" : ""}>
                  {counts[f.key]}
                </span>
              </button>
            ))}
          </div>
          <label className="flex items-center gap-2 text-sm text-gray">
            Sort by
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="rounded-full border border-lightgray bg-white px-3 py-1.5 text-sm text-black focus:border-purple focus:ring-2 focus:ring-purple/20 focus:outline-none"
            >
              {Object.entries(SORTS).map(([key, { label }]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {loading ? (
        <MovieGrid>
          {Array.from({ length: 6 }, (_, i) => (
            <CardSkeleton key={i} />
          ))}
        </MovieGrid>
      ) : counts.all === 0 ? (
        <div className="flex flex-col items-center rounded-2xl border-2 border-dashed border-lightgray px-6 py-20 text-center">
          <span className="grid h-16 w-16 place-items-center rounded-full bg-purple/10 text-3xl text-purple">
            <IoHeartOutline />
          </span>
          <h2 className="mt-4 text-xl font-semibold">Your wishlist is empty</h2>
          <p className="mt-1 max-w-sm text-gray">
            Tap the heart on any movie to save it here and keep track of what
            you&apos;ve watched.
          </p>
          <Link
            to="/"
            className="mt-6 rounded-full bg-purple px-6 py-3 font-medium text-white transition hover:bg-purple/90"
          >
            Discover movies
          </Link>
        </div>
      ) : visible.length === 0 ? (
        <p className="py-16 text-center text-gray">
          {filter === "watched"
            ? "You haven't marked any movie as watched yet."
            : "You've watched everything on your list. 🎉"}
        </p>
      ) : (
        <MovieGrid>
          {visible.map((item) => {
            const movie = fromWishlistItem(item);
            const busy = isPending(item.movieId);
            return (
              <Card
                key={item.movieId}
                movie={movie}
                onClick={() => openMovie(item.movieId)}
              >
                <div className="mt-2 flex items-center gap-1">
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => setWatched(item.movieId, !item.watched)}
                    className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition disabled:opacity-60 ${
                      item.watched
                        ? "bg-purple/10 text-purple"
                        : "ring-1 ring-lightgray hover:ring-gray"
                    }`}
                  >
                    {item.watched ? <IoCheckmarkCircle /> : <IoEllipseOutline />}
                    {item.watched ? "Watched" : "Mark watched"}
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => remove(item.movieId, item.title)}
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-gray transition hover:bg-red-50 hover:text-red-500 disabled:opacity-60"
                    aria-label={`Remove ${item.title}`}
                    title="Remove"
                  >
                    <IoTrashOutline />
                  </button>
                </div>
              </Card>
            );
          })}
        </MovieGrid>
      )}
    </div>
  );
};

export default Wishlist;
