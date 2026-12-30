
import { Navigate, Outlet, useLocation } from "react-router-dom";

function AdminProtectedRoute() {
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role")?.trim().toUpperCase();
  const location = useLocation();

  if (!token) {
    return (
      <Navigate
        to="/login"
        state={{ from: location }}
        replace
      />
    );
  }

  if (role !== "ADMIN") {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default AdminProtectedRoute;
