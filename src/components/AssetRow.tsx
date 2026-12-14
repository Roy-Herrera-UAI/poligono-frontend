import type { Asset } from "../types";
import AssetImage from "./AssetImage";

interface Props {
  asset: Asset;
  onEdit: () => void;
  onChangeStatus: () => void;
  onDelete: () => void;
}

const AssetRow = ({ asset, onEdit, onChangeStatus, onDelete }: Props) => {
  return (
    <li className={asset.active ? "row" : "row inactive"}>
      <AssetImage src={asset.imageUrl || asset.previewUrl} alt="" />
      <div className="row-info">
        <h2>{asset.name}</h2>
        <p className="muted">
          {asset.category}, {asset.polygons.toLocaleString("es-AR")} polígonos
        </p>
      </div>
      <span className="status">{asset.active ? "Activo" : "Dado de baja"}</span>
      <div className="actions">
        <button className="button" onClick={onEdit} aria-label={`Editar ${asset.name}`}>
          Editar
        </button>
        <button
          className="button"
          onClick={onChangeStatus}
          aria-label={`${asset.active ? "Dar de baja" : "Reactivar"} ${asset.name}`}
        >
          {asset.active ? "Dar de baja" : "Reactivar"}
        </button>
        <button
          className="button danger"
          onClick={onDelete}
          aria-label={`Eliminar ${asset.name}`}
        >
          Eliminar
        </button>
      </div>
    </li>
  );
};

export default AssetRow;
