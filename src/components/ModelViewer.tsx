import { useEffect, useRef, useState } from "react";
import { AnimationMixer, SkinnedMesh, WebGLRenderer, type AnimationClip } from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { createView, disposeModel, getMeshes, parseModel } from "../utils/model3d";

// Blender exporta los nombres como "Esqueleto|Animación"
const getClipName = (clip: AnimationClip, index: number) => {
  return clip.name.split("|").pop() || `Animación ${index + 1}`;
};

const NO_CLIP = -1;

const ModelViewer = ({ src }: { src: string }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [mixer, setMixer] = useState<AnimationMixer | null>(null);
  const [clips, setClips] = useState<AnimationClip[]>([]);
  const [selected, setSelected] = useState(0);
  const [paused, setPaused] = useState(false);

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

      const { scene, camera, center } = createView(model);

      // Al animarse puede salir de su tamaño original y three dejaría de dibujarlo
      for (const mesh of getMeshes(model)) {
        if (mesh instanceof SkinnedMesh) mesh.frustumCulled = false;
      }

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

      const modelMixer = new AnimationMixer(model);
      let lastTime = 0;
      renderer.setAnimationLoop((time) => {
        // El máximo evita un salto al volver de otra pestaña
        modelMixer.update(Math.min((time - lastTime) / 1000, 0.1));
        lastTime = time;
        controls.update();
        renderer.render(scene, camera);
      });

      cleanScene = () => {
        resize.disconnect();
        renderer.setAnimationLoop(null);
        controls.dispose();
        modelMixer.stopAllAction();
        disposeModel(model);
        renderer.dispose();
        renderer.domElement.remove();
      };
      setMixer(modelMixer);
      setClips(model.animations);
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

  useEffect(() => {
    const clip = clips[selected];
    if (!mixer || !clip) return;

    const action = mixer.clipAction(clip).play();
    // Al frenarla el modelo vuelve a su pose original
    return () => {
      action.stop();
    };
  }, [mixer, clips, selected]);

  useEffect(() => {
    if (mixer) mixer.timeScale = paused ? 0 : 1;
  }, [mixer, paused]);

  return (
    <>
      <div className="viewer" ref={containerRef}>
        {status === "loading" && <p className="muted">Cargando modelo...</p>}
        {status === "error" && <p role="alert">No se pudo mostrar el modelo</p>}
      </div>

      {clips.length > 0 && (
        <div className="viewer-controls">
          <div className="field">
            <label htmlFor="viewer-clip">Animación</label>
            <select
              id="viewer-clip"
              value={selected}
              onChange={(event) => setSelected(Number(event.target.value))}
            >
              <option value={NO_CLIP}>Sin animación</option>
              {clips.map((clip, index) => (
                <option key={clip.uuid} value={index}>
                  {getClipName(clip, index)}
                </option>
              ))}
            </select>
          </div>
          <button
            className="button"
            onClick={() => setPaused(!paused)}
            disabled={selected === NO_CLIP}
          >
            {paused ? "Reproducir" : "Pausar"}
          </button>
        </div>
      )}
    </>
  );
};

export default ModelViewer;
