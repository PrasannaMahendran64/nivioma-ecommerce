
import { Navigate, Outlet } from "react-router-dom";
import { useAdmin } from "../Context/AdminContext";

const ProtectedRoute = () => {
  const { admin, loading } = useAdmin();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-green-800 border-t-transparent" />
      </div>
    );
  }

  if (!admin) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;