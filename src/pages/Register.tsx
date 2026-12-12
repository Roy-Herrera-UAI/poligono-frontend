import { useEffect } from "react";
import { joiResolver } from "@hookform/resolvers/joi";
import { useForm } from "react-hook-form";
import { Link, Navigate } from "react-router-dom";
import Field from "../components/Field";
import { useAppDispatch, useAppSelector } from "../store";
import { clearAuthError, register as registerUser } from "../store/authSlice";
import type { RegisterData } from "../types";
import { registerSchema } from "../validations/userValidation";

interface RegisterForm extends RegisterData {
  confirmPassword: string;
}

const Register = () => {
  const dispatch = useAppDispatch();
  const { user, status, error } = useAppSelector((state) => state.auth);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterForm>({
    resolver: joiResolver(registerSchema),
    defaultValues: { username: "", email: "", password: "", confirmPassword: "" },
  });

  useEffect(() => {
    return () => {
      dispatch(clearAuthError());
    };
  }, [dispatch]);

  // confirmPassword solo se usa en el formulario, no se manda al backend
  const onSubmit = ({ username, email, password }: RegisterForm) => {
    dispatch(registerUser({ username, email, password }));
  };

  if (user) return <Navigate to="/admin" replace />;

  return (
    <section className="auth">
      <h1>Crear cuenta</h1>
      <form className="form" noValidate onSubmit={handleSubmit(onSubmit)}>
        <Field
          label="Usuario"
          autoComplete="username"
          registration={register("username")}
          error={errors.username?.message}
        />
        <Field
          label="Email"
          type="email"
          autoComplete="email"
          registration={register("email")}
          error={errors.email?.message}
        />
        <Field
          label="Contraseña"
          type="password"
          autoComplete="new-password"
          registration={register("password")}
          error={errors.password?.message}
        />
        <Field
          label="Repetir contraseña"
          type="password"
          autoComplete="new-password"
          registration={register("confirmPassword")}
          error={errors.confirmPassword?.message}
        />
        {error && (
          <p className="alert" role="alert">
            {error}
          </p>
        )}
        <button className="button primary" disabled={status === "loading"}>
          {status === "loading" ? "Creando cuenta..." : "Crear cuenta"}
        </button>
      </form>
      <p className="muted">
        ¿Ya tenés cuenta? <Link to="/login">Ingresá</Link>
      </p>
    </section>
  );
};

export default Register;
