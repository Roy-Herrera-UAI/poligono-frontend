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
  polygons: number;
}

export interface Asset extends Omit<AssetData, "modelUrl"> {
  _id: string;
  // Los modelos viejos no tienen archivo
  modelUrl?: string;
  active: boolean;
  // Id del usuario que lo creó, los modelos viejos no lo tienen
  owner?: string;
}

export type Status = "idle" | "loading" | "ready" | "error";
