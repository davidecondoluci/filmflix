import PropTypes from "prop-types";
import { forwardRef } from "react";
import { IoClose, IoSearch } from "react-icons/io5";

const SIZES = {
  lg: {
    input: "h-14 pr-14 pl-13 text-lg shadow-lg shadow-black/5 focus:ring-4",
    icon: "left-5 text-xl",
    clear: "right-3 h-9 w-9 text-xl",
  },
  sm: {
    input: "h-10 pr-10 pl-10 text-sm focus:ring-2",
    icon: "left-3.5 text-base",
    clear: "right-1.5 h-7 w-7 text-base",
  },
};

const SearchField = forwardRef(function SearchField(
  { id, value, onChange, onClear, size = "lg", className = "" },
  ref
) {
  const s = SIZES[size];
  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        e.currentTarget.querySelector("input")?.blur();
      }}
      className={className}
    >
      <label htmlFor={id} className="sr-only">
        Search for a movie
      </label>
      <div className="relative">
        <IoSearch
          className={`pointer-events-none absolute top-1/2 -translate-y-1/2 text-gray ${s.icon}`}
        />
        <input
          ref={ref}
          id={id}
          type="search"
          autoComplete="off"
          placeholder="Search for a movie..."
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`w-full rounded-full border border-lightgray bg-white transition placeholder:text-gray/70 focus:border-purple focus:ring-purple/15 focus:outline-none [&::-webkit-search-cancel-button]:hidden ${s.input}`}
        />
        {value && (
          <button
            type="button"
            onClick={onClear}
            className={`absolute top-1/2 grid -translate-y-1/2 place-items-center rounded-full text-gray transition hover:bg-lightgray/30 hover:text-black ${s.clear}`}
            aria-label="Clear search"
          >
            <IoClose />
          </button>
        )}
      </div>
    </form>
  );
});

SearchField.propTypes = {
  id: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  onChange: PropTypes.func.isRequired,
  onClear: PropTypes.func.isRequired,
  size: PropTypes.oneOf(["lg", "sm"]),
  className: PropTypes.string,
};

export default SearchField;
