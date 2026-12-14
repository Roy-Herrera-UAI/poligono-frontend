import { lazy, Suspense, useState } from "react";
import type { Asset } from "../types";
import AssetImage from "./AssetImage";
import Modal from "./Modal";

// Se descarga recién al abrir el primer modelo
const ModelViewer = lazy(() => import("./ModelViewer"));

const AssetCard = ({ asset }: { asset: Asset }) => {
  const [viewing, setViewing] = useState(false);

  return (
    <article className="card">
      <AssetImage src={asset.imageUrl || asset.previewUrl} alt={asset.name} />
      <div className="card-body">
        <h2>{asset.name}</h2>
        <p className="muted">{asset.description}</p>
        <p className="card-data">
          <span>{asset.category}</span>
          <span>{asset.polygons.toLocaleString("es-AR")} polígonos</span>
        </p>
        {asset.modelUrl && (
          <div className="actions">
            <a
              className="button"
              href={`${asset.modelUrl}?download=1`}
              aria-label={`Descargar ${asset.name}`}
            >
              Descargar
            </a>
            <button
              className="button primary"
              onClick={() => setViewing(true)}
              aria-label={`Ver ${asset.name} en 3D`}
            >
              Ver en 3D
            </button>
          </div>
        )}
      </div>

      {viewing && asset.modelUrl && (
        <Modal title={asset.name} onClose={() => setViewing(false)}>
          <Suspense fallback={<div className="viewer muted">Cargando visor...</div>}>
            <ModelViewer src={asset.modelUrl} />
          </Suspense>
          <div className="actions">
            <button className="button" onClick={() => setViewing(false)}>
              Cerrar
            </button>
          </div>
        </Modal>
      )}
    </article>
  );
};

export default AssetCard;
