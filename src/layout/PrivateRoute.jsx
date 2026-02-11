import { Navigate, useLocation } from "react-router-dom";
import { getAuthToken } from "../api/apiClient";

export default function PrivateRoute({ children }) {
  const location = useLocation();
  const token = getAuthToken();

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

