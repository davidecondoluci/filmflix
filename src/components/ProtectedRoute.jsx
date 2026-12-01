import PropTypes from "prop-types";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import Spinner from "./Spinner";

const FullPageSpinner = () => (
  <div className="grid min-h-[60vh] place-items-center">
    <Spinner />
  </div>
);

/** Accessibile solo agli utenti autenticati. */
export const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageSpinner />;
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
};

/** Accessibile solo agli ospiti (login, registrazione...). */
export const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <FullPageSpinner />;
  if (user) {
    const from = location.state?.from;
    const to = from ? `${from.pathname}${from.search || ""}` : "/wishlist";
    return <Navigate to={to} replace />;
  }
  return children;
};

ProtectedRoute.propTypes = { children: PropTypes.node.isRequired };
GuestRoute.propTypes = { children: PropTypes.node.isRequired };
