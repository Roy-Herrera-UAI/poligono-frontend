import axios from "axios";
import client from "./client";

// Sube el archivo directo al almacenamiento y devuelve su URL pública.
// El segundo pedido usa axios y no client para no mandarle el token de la sesión
export const uploadFile = async (file: File, onProgress?: (percentage: number) => void) => {
  // Los .fbx y .glb no tienen un tipo que reconozca el navegador
  const contentType = file.type || "application/octet-stream";
  const { data } = await client.post<{ uploadUrl: string }>("/assets/upload-url", {
    fileName: file.name,
    size: file.size,
  });

  const response = await axios.put<{ url: string }>(data.uploadUrl, file, {
    headers: {
      "Content-Type": contentType,
      "x-content-type": contentType,
      "x-vercel-blob-access": "public",
    },
    onUploadProgress: ({ progress }) => onProgress?.(Math.round((progress ?? 0) * 100)),
  });

  return response.data.url;
};
