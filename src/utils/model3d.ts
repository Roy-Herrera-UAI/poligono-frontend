import {
  Box3,
  DirectionalLight,
  HemisphereLight,
  InstancedMesh,
  LoadingManager,
  Material,
  Mesh,
  PerspectiveCamera,
  Scene,
  Sphere,
  Texture,
  WebGLRenderer,
  type Object3D,
} from "three";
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

const parseGlb = async (data: ArrayBuffer, manager: LoadingManager) => {
  const { scene, animations } = await new GLTFLoader(manager).parseAsync(data, "");
  // FBXLoader ya las deja en el modelo, así los dos formatos quedan iguales
  scene.animations = animations;
  return scene;
};

export const parseModel = async (data: ArrayBuffer, fileName: string): Promise<Object3D> => {
  const manager = new LoadingManager();
  let loadingTextures = false;
  let finishLoading = () => {};
  manager.onStart = () => (loadingTextures = true);
  manager.onLoad = () => {
    loadingTextures = false;
    finishLoading();
  };
  // Solo se pueden usar las texturas que vienen adentro del archivo
  manager.setURLModifier((url) => (/^(blob|data):/.test(url) ? url : "data:,"));

  const model = /\.fbx$/i.test(fileName)
    ? new FBXLoader(manager).parse(data, "")
    : await parseGlb(data, manager);

  // El .fbx se devuelve antes de que terminen de cargar sus texturas
  if (loadingTextures) await new Promise<void>((resolve) => (finishLoading = resolve));
  removeMissingTextures(model);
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

// La usan el visor y la captura, para que los dos muestren lo mismo
export const createView = (model: Object3D) => {
  const light = new DirectionalLight(0xffffff, 2);
  light.position.set(1, 2, 3);
  const scene = new Scene();
  scene.add(model, new HemisphereLight(0xffffff, 0x555555, 2), light);

  // La cámara se aleja según el tamaño del modelo para que entre completo
  const { center, radius } = new Box3().setFromObject(model).getBoundingSphere(new Sphere());
  const size = radius || 1;
  const camera = new PerspectiveCamera(45, 4 / 3, size / 100, size * 100);
  camera.position.set(1, 0.6, 1.4).setLength(size * 2.8).add(center);
  camera.lookAt(center);

  return { scene, camera, center };
};

// Libera la memoria de la placa de video
export const disposeModel = (model: Object3D) => {
  for (const mesh of getMeshes(model)) {
    mesh.geometry.dispose();
    for (const material of getMaterials(mesh)) {
      for (const value of Object.values(material)) {
        if (value instanceof Texture) value.dispose();
      }
      material.dispose();
    }
  }
};

// Captura del modelo en su pose original, porque no se reproduce ninguna animación
export const captureModel = async (model: Object3D): Promise<File> => {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true });
  try {
    const { scene, camera } = createView(model);
    renderer.setSize(800, 600, false);
    renderer.render(scene, camera);

    // toBlob va en el mismo paso que render, después el canvas se borra
    const blob = await new Promise<Blob | null>((resolve) => renderer.domElement.toBlob(resolve));
    if (!blob) throw new Error("No se pudo generar la captura");
    return new File([blob], "captura.png", { type: "image/png" });
  } finally {
    renderer.dispose();
    renderer.forceContextLoss();
  }
};
