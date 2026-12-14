import { useEffect, useRef, useState } from "react";
import {
  Box3,
  DirectionalLight,
  HemisphereLight,
  PerspectiveCamera,
  Scene,
  Sphere,
  Texture,
  WebGLRenderer,
  type Object3D,
} from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { getMaterials, getMeshes, parseModel } from "../utils/model3d";

// Libera la memoria de la placa de video
const disposeModel = (model: Object3D) => {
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

const ModelViewer = ({ src }: { src: string }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const abort = new AbortController();
    let cleanScene = () => {};

    const start = async () => {
      const response = await fetch(src, { signal: abort.signal });
      if (!response.ok) throw new Error("No se pudo descargar el modelo");
      const model = await parseModel(await response.arrayBuffer(), src);

      if (abort.signal.aborted) {
        disposeModel(model);
        return;
      }

      const renderer = new WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      container.append(renderer.domElement);

      const scene = new Scene();
      const light = new DirectionalLight(0xffffff, 2);
      light.position.set(1, 2, 3);
      scene.add(model, new HemisphereLight(0xffffff, 0x555555, 2), light);

      // La cámara se aleja según el tamaño del modelo para que entre completo
      const { center, radius } = new Box3().setFromObject(model).getBoundingSphere(new Sphere());
      const size = radius || 1;
      const camera = new PerspectiveCamera(45, 1, size / 100, size * 100);
      camera.position.set(1, 0.6, 1.4).setLength(size * 2.8).add(center);

      const controls = new OrbitControls(camera, renderer.domElement);
      controls.target.copy(center);
      controls.enableDamping = true;

      const resize = new ResizeObserver(() => {
        const { clientWidth, clientHeight } = container;
        if (!clientWidth || !clientHeight) return;
        renderer.setSize(clientWidth, clientHeight);
        camera.aspect = clientWidth / clientHeight;
        camera.updateProjectionMatrix();
      });
      resize.observe(container);

      renderer.setAnimationLoop(() => {
        controls.update();
        renderer.render(scene, camera);
      });

      cleanScene = () => {
        resize.disconnect();
        renderer.setAnimationLoop(null);
        controls.dispose();
        disposeModel(model);
        renderer.dispose();
        renderer.domElement.remove();
      };
      setStatus("ready");
    };

    start().catch((error) => {
      if (abort.signal.aborted) return;
      console.error(error);
      setStatus("error");
    });

    return () => {
      abort.abort();
      cleanScene();
    };
  }, [src]);

  return (
    <div className="viewer" ref={containerRef}>
      {status === "loading" && <p className="muted">Cargando modelo...</p>}
      {status === "error" && <p role="alert">No se pudo mostrar el modelo</p>}
    </div>
  );
};

export default ModelViewer;
