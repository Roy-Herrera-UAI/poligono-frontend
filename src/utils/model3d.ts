import { InstancedMesh, LoadingManager, Material, Mesh, Texture, type Object3D } from "three";
import { FBXLoader } from "three/addons/loaders/FBXLoader.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

// Este archivo se importa solo cuando hace falta, porque three es pesado

export const getMaterials = (mesh: Mesh): Material[] => {
  return Array.isArray(mesh.material) ? mesh.material : [mesh.material];
};

export const getMeshes = (model: Object3D) => {
  const meshes: Mesh[] = [];
  model.traverse((child) => {
    if (child instanceof Mesh) meshes.push(child);
  });
  return meshes;
};

// Una textura que no cargó se ve negra, es mejor mostrar el color del material
const removeMissingTextures = (model: Object3D) => {
  for (const material of getMeshes(model).flatMap(getMaterials)) {
    for (const [key, value] of Object.entries(material)) {
      if (value instanceof Texture && !value.image) {
        Object.assign(material, { [key]: null });
        material.needsUpdate = true;
      }
    }
  }
};

export const parseModel = async (data: ArrayBuffer, fileName: string): Promise<Object3D> => {
  const manager = new LoadingManager();
  let loadingTextures = false;
  manager.onStart = () => (loadingTextures = true);
  manager.onLoad = () => (loadingTextures = false);
  // Solo se pueden usar las texturas que vienen adentro del archivo
  manager.setURLModifier((url) => (/^(blob|data):/.test(url) ? url : "data:,"));

  const model = /\.fbx$/i.test(fileName)
    ? new FBXLoader(manager).parse(data, "")
    : (await new GLTFLoader(manager).parseAsync(data, "")).scene;

  // El .fbx se devuelve antes de que terminen de cargar sus texturas
  if (loadingTextures) manager.onLoad = () => removeMissingTextures(model);
  else removeMissingTextures(model);
  return model;
};

// Cuenta triángulos, que es en lo que se dibuja cualquier modelo
export const countPolygons = (model: Object3D) => {
  return getMeshes(model).reduce((total, mesh) => {
    const { index, attributes } = mesh.geometry;
    const vertices = index?.count ?? attributes.position?.count ?? 0;
    const copies = mesh instanceof InstancedMesh ? mesh.count : 1;
    return total + Math.floor(vertices / 3) * copies;
  }, 0);
};
