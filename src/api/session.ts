import type { Session } from "../types";

const KEY = "poligono_session";

// La sesión se guarda en localStorage para no perderla al recargar la página
export const loadSession = (): Session | null => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "null");
  } catch {
    return null;
  }
};

export const saveSession = (session: Session) => {
  localStorage.setItem(KEY, JSON.stringify(session));
};

export const clearSession = () => {
  localStorage.removeItem(KEY);
};
