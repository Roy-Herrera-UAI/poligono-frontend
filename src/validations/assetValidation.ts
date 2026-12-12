import Joi from "joi";

export const CATEGORIES = ["Personajes", "Armas", "Arquitectura", "Vehículos", "Props"];

export const assetSchema = Joi.object({
  name: Joi.string().trim().min(3).max(60).required().messages({
    "string.empty": "El nombre es obligatorio",
    "string.min": "Tiene que tener al menos 3 caracteres",
    "string.max": "No puede superar los 60 caracteres",
  }),
  description: Joi.string().trim().min(10).max(300).required().messages({
    "string.empty": "La descripción es obligatoria",
    "string.min": "Tiene que tener al menos 10 caracteres",
    "string.max": "No puede superar los 300 caracteres",
  }),
  category: Joi.string().valid(...CATEGORIES).required().messages({
    "any.only": "Elegí una categoría",
  }),
  imageUrl: Joi.string().trim().uri({ scheme: ["http", "https"] }).required().messages({
    "string.empty": "La imagen es obligatoria",
    "string.uri": "Tiene que ser una URL válida",
    "string.uriCustomScheme": "Tiene que empezar con http:// o https://",
  }),
  polygons: Joi.number().integer().min(1).max(100000000).required().messages({
    "number.base": "Ingresá la cantidad de polígonos",
    "number.integer": "Tiene que ser un número entero",
    "number.min": "Tiene que ser mayor a 0",
    "number.max": "El número es demasiado grande",
  }),
});
