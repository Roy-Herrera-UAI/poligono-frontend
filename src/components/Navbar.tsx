import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../store";
import { logout } from "../store/authSlice";

const Navbar = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const user = useAppSelector((state) => state.auth.user);

  const handleLogout = () => {
    // Primero se va al Home: si no, la ruta privada redirige al login.
    // flushSync hace que el cambio de página se aplique antes del logout
    navigate("/", { flushSync: true });
    dispatch(logout());
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        <img src="/favicon.svg" alt="" width="26" height="26" />
        Polígono
      </Link>
      <nav>
        <NavLink to="/">Catálogo</NavLink>
        {user ? (
          <>
            <NavLink to="/admin">{user.role === "admin" ? "Administrar" : "Mis modelos"}</NavLink>
            <button className="button" onClick={handleLogout}>
              Salir ({user.username})
            </button>
          </>
        ) : (
          <NavLink to="/login">Ingresar</NavLink>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
