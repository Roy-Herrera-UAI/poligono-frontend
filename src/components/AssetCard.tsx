import type { Asset } from "../types";
import AssetImage from "./AssetImage";

const AssetCard = ({ asset }: { asset: Asset }) => {
  return (
    <article className="card">
      <AssetImage src={asset.imageUrl} alt={asset.name} />
      <div className="card-body">
        <h2>{asset.name}</h2>
        <p className="muted">{asset.description}</p>
        <p className="card-data">
          <span>{asset.category}</span>
          <span>{asset.polygons.toLocaleString("es-AR")} polígonos</span>
        </p>
      </div>
    </article>
  );
};

export default AssetCard;
