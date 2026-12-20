import { Navigate, Outlet, useLocation } from "react-router-dom";

/**
 * Route guard: blocks access to anything nested under it unless an access
 * token exists in localStorage. Without this, every screen (wallet, rides,
 * profile, sos...) was reachable just by typing the URL, logged in or not.
 */
export default function RequireAuth() {
  const location = useLocation();
  const token = localStorage.getItem("shaki_access_token");

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }
  return <Outlet />;
}