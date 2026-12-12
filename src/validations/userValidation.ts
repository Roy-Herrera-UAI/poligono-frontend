import Joi from "joi";

export const loginSchema = Joi.object({
  username: Joi.string().trim().required().messages({
    "string.empty": "Ingresá tu usuario",
  }),
  password: Joi.string().required().messages({
    "string.empty": "Ingresá tu contraseña",
  }),
});

export const registerSchema = Joi.object({
  username: Joi.string().trim().alphanum().min(3).max(20).required().messages({
    "string.empty": "El usuario es obligatorio",
    "string.alphanum": "Usá solo letras y números, sin espacios",
    "string.min": "Tiene que tener al menos 3 caracteres",
    "string.max": "No puede superar los 20 caracteres",
  }),
  // En el navegador Joi no incluye la lista de dominios, por eso tlds en false
  email: Joi.string().trim().email({ tlds: { allow: false } }).required().messages({
    "string.empty": "El email es obligatorio",
    "string.email": "El email no es válido",
  }),
  password: Joi.string().min(8).max(72, "utf8").required().messages({
    "string.empty": "La contraseña es obligatoria",
    "string.min": "Tiene que tener al menos 8 caracteres",
    "string.max": "La contraseña es demasiado larga",
  }),
  confirmPassword: Joi.valid(Joi.ref("password")).required().messages({
    "any.only": "Las contraseñas no coinciden",
    "any.required": "Repetí la contraseña",
  }),
});
