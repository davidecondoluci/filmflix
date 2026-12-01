import PropTypes from "prop-types";

const Spinner = ({ className = "h-8 w-8 border-lightgray border-t-purple" }) => (
  <span
    role="status"
    aria-label="Loading"
    className={`inline-block animate-spin rounded-full border-3 ${className}`}
  />
);

Spinner.propTypes = {
  className: PropTypes.string,
};

export default Spinner;
