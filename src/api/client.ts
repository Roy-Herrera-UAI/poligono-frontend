import axios from "axios";
import { loadSession } from "./session";

const client = axios.create({ baseURL: import.meta.env.VITE_API_URL });

// Agrega el token a todos los pedidos cuando hay sesión
client.interceptors.request.use((config) => {
  const session = loadSession();
  if (session) config.headers.Authorization = `Bearer ${session.token}`;
  return config;
});

// Saca el mensaje que manda el backend, o uno genérico si no hubo respuesta
export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.error ?? "No se pudo conectar con el servidor";
  }
  return "Ocurrió un error inesperado";
};

export default client;
