
import { Navigate, Outlet } from "react-router-dom";
import { useAdmin } from "../Context/AdminContext";

const GuestRoute = () => {
  const { admin, loading } = useAdmin();

  if (loading) return null;

  return admin
    ? <Navigate to="/admin" replace />
    : <Outlet />;
};

export default GuestRoute;