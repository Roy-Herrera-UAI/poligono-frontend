import { useEffect } from "react";
import { joiResolver } from "@hookform/resolvers/joi";
import { useForm } from "react-hook-form";
import { Link, Navigate } from "react-router-dom";
import Field from "../components/Field";
import { useAppDispatch, useAppSelector } from "../store";
import { clearAuthError, login } from "../store/authSlice";
import type { LoginData } from "../types";
import { loginSchema } from "../validations/userValidation";

const Login = () => {
  const dispatch = useAppDispatch();
  const { user, status, error, expired } = useAppSelector((state) => state.auth);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginData>({
    resolver: joiResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

  // Limpia el error al salir para que no aparezca en el registro
  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  if (user) return <Navigate to={user.role === "admin" ? "/admin" : "/"} replace />;

  return (
    <section className="auth">
      <h1>Ingresar</h1>
      {expired && <p className="alert">Tu sesión expiró, volvé a ingresar</p>}
      <form className="form" noValidate onSubmit={handleSubmit((data) => dispatch(login(data)))}>
        <Field
          label="Usuario"
          autoComplete="username"
          registration={register("username")}
          error={errors.username?.message}
        />
        <Field
          label="Contraseña"
          type="password"
          autoComplete="current-password"
          registration={register("password")}
          error={errors.password?.message}
        />
        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}
        <button className="button primary" disabled={status === "loading"}>
          {status === "loading" ? "Ingresando..." : "Ingresar"}
        </button>
      </form>
      <p className="muted">
        ¿No tenés cuenta? <Link to="/register">Registrate</Link>
      </p>
    </section>
  );
};

export default Login;
