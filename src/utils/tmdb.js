const API_URL = (
  import.meta.env.VITE_MOVIE_API_URL || "https://api.themoviedb.org/3"
).replace(/\/$/, "");
const API_KEY = import.meta.env.VITE_MOVIE_API_KEY;

const IMAGE_BASE = "https://image.tmdb.org/t/p";

export const hasApiKey = Boolean(API_KEY);

export const imageUrl = (path, size = "w500") =>
  path ? `${IMAGE_BASE}/${size}${path}` : null;

const request = async (path, params = {}, signal) => {
  if (!API_KEY) {
    throw new Error(
      "TMDB API key missing. Set VITE_MOVIE_API_KEY in your .env file."
    );
  }
  const url = new URL(`${API_URL}${path}`);
  url.searchParams.set("api_key", API_KEY);
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      url.searchParams.set(key, value);
    }
  });

  const response = await fetch(url, { signal });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.status_message || `TMDB error (${response.status})`);
  }
  return data;
};

export const searchMovies = (query, page = 1, signal) =>
  request("/search/movie", { query, page, include_adult: false }, signal);

export const getTrending = (page = 1, signal) =>
  request("/trending/movie/week", { page }, signal);

export const getMovieDetails = (id, signal) =>
  request(
    `/movie/${id}`,
    { append_to_response: "videos,credits,similar" },
    signal
  );

/** Riduce un film TMDB ai soli campi salvati su Firestore. */
export const toWishlistItem = (movie) => ({
  movieId: Number(movie.id),
  title: movie.title || movie.name || "Untitled",
  posterPath: movie.poster_path || movie.posterPath || null,
  releaseDate: movie.release_date || movie.releaseDate || null,
  voteAverage:
    typeof (movie.vote_average ?? movie.voteAverage) === "number"
      ? movie.vote_average ?? movie.voteAverage
      : null,
});

/** Normalizza un elemento della wishlist nel formato "movie" TMDB usato dalle card. */
export const fromWishlistItem = (item) => ({
  id: item.movieId,
  title: item.title,
  poster_path: item.posterPath,
  release_date: item.releaseDate,
  vote_average: item.voteAverage,
});

export const year = (date) => (date ? date.slice(0, 4) : "—");

export const formatRuntime = (minutes) => {
  if (!minutes) return null;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h ? `${h}h ${m}m` : `${m}m`;
};
