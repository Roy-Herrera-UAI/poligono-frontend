export type Role = "user" | "admin";

export interface User {
  id: string;
  username: string;
  email: string;
  role: Role;
}

export interface Session {
  token: string;
  user: User;
}

export interface LoginData {
  username: string;
  password: string;
}

export interface RegisterData extends LoginData {
  email: string;
}

export interface AssetData {
  name: string;
  description: string;
  category: string;
  // Opcional, puede venir vacía
  imageUrl: string;
  modelUrl: string;
  // Captura del modelo, puede venir vacía si no se pudo generar
  previewUrl: string;
  polygons: number;
}

export interface Asset extends Omit<AssetData, "modelUrl" | "previewUrl"> {
  _id: string;
  // Los modelos viejos no tienen archivo ni captura
  modelUrl?: string;
  previewUrl?: string;
  active: boolean;
  // Id del usuario que lo creó, los modelos viejos no lo tienen
  owner?: string;
}

export type Status = "idle" | "loading" | "ready" | "error";
