import PropTypes from "prop-types";
import { useLocation, useNavigate } from "react-router-dom";
import { IoHeart, IoHeartOutline } from "react-icons/io5";
import { useAuth } from "../hooks/useAuth";
import { useWishlist } from "../hooks/useWishlist";

const WishlistButton = ({ movie, variant = "icon", className = "" }) => {
  const { user } = useAuth();
  const { isInWishlist, isPending, toggle } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();

  const active = isInWishlist(movie.id);
  const busy = isPending(movie.id);
  const label = active ? "Remove from wishlist" : "Add to wishlist";

  const handleClick = (event) => {
    event.stopPropagation();
    event.preventDefault();
    if (!user) {
      navigate("/login", { state: { from: location } });
      return;
    }
    if (!busy) toggle(movie);
  };

  if (variant === "full") {
    return (
      <button
        type="button"
        onClick={handleClick}
        disabled={busy}
        aria-pressed={active}
        className={`inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 font-medium transition disabled:opacity-60 ${
          active
            ? "bg-purple/10 text-purple ring-1 ring-purple hover:bg-purple/20"
            : "bg-purple text-white hover:bg-purple/90"
        } ${className}`}
      >
        {active ? <IoHeart /> : <IoHeartOutline />}
        {active ? "In your wishlist" : "Add to wishlist"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      aria-pressed={active}
      aria-label={label}
      title={label}
      className={`grid h-10 w-10 place-items-center rounded-full text-xl shadow-md backdrop-blur transition active:scale-90 disabled:opacity-60 ${
        active
          ? "bg-purple text-white"
          : "bg-white/90 text-gray hover:text-purple"
      } ${className}`}
    >
      {active ? <IoHeart /> : <IoHeartOutline />}
    </button>
  );
};

WishlistButton.propTypes = {
  movie: PropTypes.object.isRequired,
  variant: PropTypes.oneOf(["icon", "full"]),
  className: PropTypes.string,
};

export default WishlistButton;
