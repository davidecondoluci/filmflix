import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";

/**
 * Il dettaglio film è un modale controllato dal parametro ?movie=ID,
 * così è linkabile e il tasto "indietro" del browser lo chiude.
 */
export const useMovieModal = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const raw = searchParams.get("movie");
  const movieId = raw && /^\d+$/.test(raw) ? Number(raw) : null;

  const open = useCallback(
    (id) =>
      setSearchParams((prev) => {
        const next = new URLSearchParams(prev);
        next.set("movie", String(id));
        return next;
      }),
    [setSearchParams]
  );

  const close = useCallback(
    () =>
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.delete("movie");
          return next;
        },
        { replace: true }
      ),
    [setSearchParams]
  );

  return { movieId, open, close };
};
