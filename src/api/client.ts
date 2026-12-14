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
    if (!error.response) return "No se pudo conectar con el servidor";
    const message = error.response.data?.error;
    return typeof message === "string" ? message : "El servidor rechazó el pedido";
  }
  return "Ocurrió un error inesperado";
};

export default client;
