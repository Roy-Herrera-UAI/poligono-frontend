import Joi from "joi";

export const CATEGORIES = ["Personajes", "Armas", "Arquitectura", "Vehículos", "Props"];

export const MAX_MODEL_SIZE = 100 * 1024 * 1024;

// El archivo y los polígonos no están porque no son campos que se escriban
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
  imageUrl: Joi.string().trim().uri({ scheme: ["http", "https"] }).allow("").messages({
    "string.uri": "Tiene que ser una URL válida",
    "string.uriCustomScheme": "Tiene que empezar con http:// o https://",
  }),
});
