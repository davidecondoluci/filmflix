import PropTypes from "prop-types";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db, getErrorMessage } from "../utils/firebaseClient";
import { toWishlistItem } from "../utils/tmdb";
import { useAuth } from "./useAuth";
import { useToast } from "./useToast";

const WishlistContext = createContext(null);

const itemRef = (uid, movieId) =>
  doc(db, "users", uid, "wishlist", String(movieId));

export const WishlistProvider = ({ children }) => {
  const { user } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pending, setPending] = useState(() => new Set());

  // Sottoscrizione realtime alla wishlist dell'utente loggato.
  useEffect(() => {
    if (!user) {
      setItems([]);
      setLoading(false);
      return undefined;
    }
    setLoading(true);
    const unsubscribe = onSnapshot(
      collection(db, "users", user.uid, "wishlist"),
      (snapshot) => {
        setItems(
          snapshot.docs.map((d) => ({
            ...d.data(),
            addedAt: d.data().addedAt?.toMillis?.() ?? Date.now(),
          }))
        );
        setLoading(false);
      },
      (error) => {
        console.error("Wishlist subscription error:", error);
        toast.error(getErrorMessage(error));
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [user, toast]);

  const byId = useMemo(
    () => new Map(items.map((item) => [item.movieId, item])),
    [items]
  );

  const withPending = useCallback(async (movieId, action) => {
    setPending((prev) => new Set(prev).add(movieId));
    try {
      await action();
    } finally {
      setPending((prev) => {
        const next = new Set(prev);
        next.delete(movieId);
        return next;
      });
    }
  }, []);

  const add = useCallback(
    (movie) => {
      if (!user) return Promise.resolve();
      const data = toWishlistItem(movie);
      return withPending(data.movieId, async () => {
        try {
          await setDoc(itemRef(user.uid, data.movieId), {
            ...data,
            watched: false,
            addedAt: serverTimestamp(),
          });
          toast.success(`"${data.title}" added to your wishlist`);
        } catch (error) {
          toast.error(getErrorMessage(error));
        }
      });
    },
    [user, toast, withPending]
  );

  const remove = useCallback(
    (movieId, title) => {
      if (!user) return Promise.resolve();
      return withPending(movieId, async () => {
        try {
          await deleteDoc(itemRef(user.uid, movieId));
          toast.info(
            title ? `"${title}" removed from your wishlist` : "Removed"
          );
        } catch (error) {
          toast.error(getErrorMessage(error));
        }
      });
    },
    [user, toast, withPending]
  );

  const toggle = useCallback(
    (movie) =>
      byId.has(Number(movie.id))
        ? remove(Number(movie.id), movie.title)
        : add(movie),
    [byId, add, remove]
  );

  const setWatched = useCallback(
    (movieId, watched) => {
      if (!user) return Promise.resolve();
      return withPending(movieId, async () => {
        try {
          await updateDoc(itemRef(user.uid, movieId), {
            watched,
            watchedAt: watched ? serverTimestamp() : null,
          });
        } catch (error) {
          toast.error(getErrorMessage(error));
        }
      });
    },
    [user, toast, withPending]
  );

  const value = useMemo(
    () => ({
      items,
      loading,
      isInWishlist: (id) => byId.has(Number(id)),
      getItem: (id) => byId.get(Number(id)),
      isPending: (id) => pending.has(Number(id)),
      add,
      remove,
      toggle,
      setWatched,
    }),
    [items, loading, byId, pending, add, remove, toggle, setWatched]
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};

WishlistProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

// eslint-disable-next-line react-refresh/only-export-components
export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context)
    throw new Error("useWishlist must be used inside <WishlistProvider>");
  return context;
};
