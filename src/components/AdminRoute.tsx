import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../store";

// Va adentro de PrivateRoute, que ya se encarga de pedir la sesión
const AdminRoute = () => {
  const user = useAppSelector((state) => state.auth.user);

  return user?.role === "admin" ? <Outlet /> : <Navigate to="/" replace />;
};

export default AdminRoute;
