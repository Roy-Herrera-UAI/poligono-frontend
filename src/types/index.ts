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
  imageUrl: string;
  polygons: number;
}

export interface Asset extends AssetData {
  _id: string;
  active: boolean;
  // Id del usuario que lo creó, los modelos viejos no lo tienen
  owner?: string;
}

export type Status = "idle" | "loading" | "ready" | "error";
