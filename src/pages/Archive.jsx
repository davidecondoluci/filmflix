import { useEffect, useRef, useState } from "react";
import { useOutletContext, useSearchParams } from "react-router-dom";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { IoSadOutline } from "react-icons/io5";
import Logo from "../components/Logo";
import Card, { CardSkeleton, MovieGrid } from "../components/Card";
import Spinner from "../components/Spinner";
import SearchField from "../components/SearchField";
import { useDebounce } from "../hooks/useDebounce";
import { getTrending, hasApiKey, searchMovies } from "../utils/tmdb";

const dedupe = (list) => {
  const seen = new Set();
  return list.filter((m) => !seen.has(m.id) && seen.add(m.id));
};

const Archive = () => {
  const { openMovie, navSearchSlot } = useOutletContext();
  const [searchParams, setSearchParams] = useSearchParams();
  const [input, setInput] = useState(searchParams.get("q") || "");
  const query = useDebounce(input.trim(), 400);
  const inputRef = useRef(null);
  const navInputRef = useRef(null);
  const heroSearchRef = useRef(null);
  const [showNavSearch, setShowNavSearch] = useState(false);

  // Quando la barra dell'hero esce sotto la nav, mostra quella compatta nella nav
  useEffect(() => {
    const el = heroSearchRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setShowNavSearch(!entry.isIntersecting),
      { rootMargin: "-64px 0px 0px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const [movies, setMovies] = useState([]);
  // query + pagina in un unico stato: cambiare query riparte da pagina 1
  const [request, setRequest] = useState({ query, page: 1, attempt: 0 });
  const { page } = request;
  const [totalPages, setTotalPages] = useState(0);
  const [totalResults, setTotalResults] = useState(0);
  const [status, setStatus] = useState("loading"); // loading | more | idle | error
  const [error, setError] = useState("");

  // Sincronizza la query con l'URL (?q=) per link condivisibili
  useEffect(() => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (query) next.set("q", query);
        else next.delete("q");
        return next;
      },
      { replace: true },
    );
  }, [query, setSearchParams]);

  useEffect(() => {
    setRequest((prev) =>
      prev.query === query ? prev : { query, page: 1, attempt: 0 },
    );
  }, [query]);

  useEffect(() => {
    const controller = new AbortController();
    setStatus(request.page === 1 ? "loading" : "more");
    setError("");

    const { query: q, page } = request;
    const fetcher = q
      ? searchMovies(q, page, controller.signal)
      : getTrending(page, controller.signal);

    fetcher
      .then((data) => {
        setMovies((prev) =>
          dedupe(page === 1 ? data.results : [...prev, ...data.results]),
        );
        setTotalPages(Math.min(data.total_pages || 0, 500));
        setTotalResults(data.total_results || 0);
        setStatus("idle");
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(err.message);
        setStatus("error");
        if (page === 1) setMovies([]);
      });

    return () => controller.abort();
  }, [request]);

  const loadMore = () => setRequest((r) => ({ ...r, page: r.page + 1 }));
  const retry = () => setRequest((r) => ({ ...r, attempt: r.attempt + 1 }));

  const clear = () => {
    setInput("");
    inputRef.current?.focus();
  };

  const isSearching = Boolean(request.query);
  const showSkeleton = status === "loading";

  return (
    <div className="pb-16">
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-lightgray/50 bg-linear-to-b from-lightgray/30 to-white">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-purple/10 blur-3xl" />
        <div className="relative mx-auto flex max-w-3xl flex-col items-center px-4 pt-14 pb-10 text-center sm:pt-20">
          <h1 className="w-52 sm:w-64 [&_svg]:h-auto [&_svg]:w-full">
            <span className="sr-only">FilmFlix</span>
            <Logo />
          </h1>
          <h2 className="mt-6 text-3xl font-bold tracking-tight sm:text-4xl">
            Find your next favourite movie
          </h2>
          <p className="mt-3 max-w-xl text-gray">
            Search millions of titles powered by TMDB, explore cast and
            trailers, and save what you want to watch to your personal wishlist.
          </p>
        </div>
      </section>

      {/* Search bar: nell'hero; scrollando oltre compare compatta nella nav */}
      <div ref={heroSearchRef} className="relative z-10 -mt-7 px-4">
        <SearchField
          ref={inputRef}
          id="search"
          value={input}
          onChange={setInput}
          onClear={clear}
          className="mx-auto max-w-2xl"
        />
      </div>

      {navSearchSlot &&
        createPortal(
          <AnimatePresence>
            {showNavSearch && (
              <motion.div
                key="nav-search"
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
              >
                <SearchField
                  ref={navInputRef}
                  id="nav-search"
                  size="sm"
                  value={input}
                  onChange={setInput}
                  onClear={() => {
                    setInput("");
                    navInputRef.current?.focus();
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>,
          navSearchSlot,
        )}

      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2 className="text-xl font-bold sm:text-2xl">
            {isSearching ? (
              <>
                Results for{" "}
                <span className="text-purple">
                  &ldquo;{request.query}&rdquo;
                </span>
              </>
            ) : (
              "Trending this week"
            )}
          </h2>
          {isSearching && status !== "loading" && totalResults > 0 && (
            <p className="shrink-0 text-sm text-gray">
              {totalResults.toLocaleString()} movies
            </p>
          )}
        </div>

        {!hasApiKey && (
          <p className="mb-6 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-200">
            TMDB API key is missing. Add <code>VITE_MOVIE_API_KEY</code> to your{" "}
            <code>.env</code> file.
          </p>
        )}

        {status === "error" && hasApiKey && (
          <div className="mb-6 flex items-center justify-between gap-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 ring-1 ring-red-200">
            <span>{error}</span>
            <button
              type="button"
              onClick={retry}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {showSkeleton ? (
          <MovieGrid>
            {Array.from({ length: 12 }, (_, i) => (
              <CardSkeleton key={i} />
            ))}
          </MovieGrid>
        ) : movies.length > 0 ? (
          <>
            <MovieGrid>
              {movies.map((movie) => (
                <Card
                  key={movie.id}
                  movie={movie}
                  onClick={() => openMovie(movie.id)}
                />
              ))}
            </MovieGrid>

            {page < totalPages && (
              <div className="mt-12 flex justify-center">
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={status === "more"}
                  className="inline-flex items-center gap-2 rounded-full px-6 py-3 font-medium ring-1 ring-gray/40 transition hover:bg-black hover:text-white hover:ring-black disabled:opacity-60"
                >
                  {status === "more" && (
                    <Spinner className="h-5 w-5 border-lightgray border-t-purple" />
                  )}
                  Load more
                </button>
              </div>
            )}
          </>
        ) : (
          status === "idle" &&
          isSearching && (
            <div className="flex flex-col items-center py-16 text-center">
              <IoSadOutline className="text-5xl text-lightgray" />
              <p className="mt-4 text-lg font-semibold">No movies found</p>
              <p className="mt-1 text-gray">
                Try a different title or check the spelling.
              </p>
            </div>
          )
        )}
      </section>
    </div>
  );
};

export default Archive;
