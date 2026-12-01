import { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import {
  IoChevronDown,
  IoHeartOutline,
  IoLogOutOutline,
  IoMenu,
  IoClose,
  IoSearch,
} from "react-icons/io5";
import Detail from "./Detail";
import { useAuth } from "../hooks/useAuth";
import { useWishlist } from "../hooks/useWishlist";
import { useMovieModal } from "../hooks/useMovieModal";
import { useToast } from "../hooks/useToast";

const navLinkClass = ({ isActive }) =>
  `inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition ${
    isActive ? "bg-purple/10 text-purple" : "text-black hover:bg-lightgray/30"
  }`;

const UserMenu = () => {
  const { user, logout } = useAuth();
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const name = user.displayName || user.email;
  const initial = (name || "?").charAt(0).toUpperCase();

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    toast.info("You have been logged out");
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 transition hover:bg-lightgray/30"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="grid h-8 w-8 place-items-center rounded-full bg-purple text-sm font-semibold text-white">
          {initial}
        </span>
        <span className="hidden max-w-40 truncate text-sm font-medium sm:inline">
          {name}
        </span>
        <IoChevronDown className="text-gray" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl bg-white py-1 shadow-xl ring-1 ring-black/10"
        >
          <div className="border-b border-lightgray/50 px-4 py-3">
            <p className="truncate text-sm font-semibold">
              {user.displayName || "Signed in"}
            </p>
            <p className="truncate text-xs text-gray">{user.email}</p>
          </div>
          <button
            type="button"
            role="menuitem"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm transition hover:bg-lightgray/20"
          >
            <IoLogOutOutline className="text-lg text-gray" />
            Log out
          </button>
        </div>
      )}
    </div>
  );
};

const Layout = () => {
  const { user, loading } = useAuth();
  const { items } = useWishlist();
  const { movieId, open, close } = useMovieModal();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [navSearchSlot, setNavSearchSlot] = useState(null);

  useEffect(() => setMobileOpen(false), [location.pathname]);

  const wishlistCount = items.length;

  return (
    <div className="flex min-h-screen flex-col bg-white text-black">
      <header className="sticky top-0 z-30 border-b border-lightgray/50 bg-white/85 backdrop-blur-md">
        <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex shrink-0 items-center gap-1">
            <NavLink to="/" end className={navLinkClass}>
              <IoSearch /> <span className="hidden sm:inline">Discover</span>
            </NavLink>
            <NavLink to="/wishlist" className={navLinkClass}>
              <IoHeartOutline />{" "}
              <span className="hidden sm:inline">Wishlist</span>
              {user && wishlistCount > 0 && (
                <span className="rounded-full bg-purple px-1.5 text-xs leading-5 font-semibold text-white">
                  {wishlistCount}
                </span>
              )}
            </NavLink>
          </div>

          {/* slot riempito dalla pagina Discover con la ricerca compatta */}
          <div ref={setNavSearchSlot} className="max-w-md min-w-0 flex-1" />

          <div className="flex shrink-0 items-center gap-2">
            {loading ? (
              <span className="h-8 w-24 animate-pulse rounded-full bg-lightgray/40" />
            ) : user ? (
              <UserMenu />
            ) : (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  to="/login"
                  state={{ from: location }}
                  className="rounded-full px-4 py-2 text-sm font-medium transition hover:bg-lightgray/30"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="rounded-full bg-purple px-4 py-2 text-sm font-medium text-white transition hover:bg-purple/90"
                >
                  Sign up
                </Link>
              </div>
            )}
            {!user && !loading && (
              <button
                type="button"
                className="grid h-10 w-10 place-items-center rounded-full text-2xl transition hover:bg-lightgray/30 sm:hidden"
                onClick={() => setMobileOpen((o) => !o)}
                aria-label="Toggle menu"
                aria-expanded={mobileOpen}
              >
                {mobileOpen ? <IoClose /> : <IoMenu />}
              </button>
            )}
          </div>
        </nav>

        {mobileOpen && !user && !loading && (
          <div className="border-t border-lightgray/50 px-4 py-3 sm:hidden">
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/login"
                state={{ from: location }}
                className="rounded-full py-2 text-center text-sm font-medium ring-1 ring-gray/40"
              >
                Log in
              </Link>
              <Link
                to="/register"
                className="rounded-full bg-purple py-2 text-center text-sm font-medium text-white"
              >
                Sign up
              </Link>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet context={{ openMovie: open, navSearchSlot }} />
      </main>

      <footer className="border-t border-lightgray/50">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-center text-sm text-gray sm:flex-row sm:px-6 sm:text-left">
          <p>© {new Date().getFullYear()} FilmFlix — Movie Storage App</p>
          <p>
            Movie data provided by{" "}
            <a
              href="https://www.themoviedb.org/"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-purple hover:underline"
            >
              TMDB
            </a>
            . Not endorsed or certified by TMDB.
          </p>
        </div>
      </footer>

      <AnimatePresence>
        {movieId && (
          <Detail
            key="movie-detail"
            movieId={movieId}
            onClose={close}
            onSelect={open}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default Layout;
