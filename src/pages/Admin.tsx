import { useEffect, useState } from "react";
import AssetFormModal from "../components/AssetFormModal";
import AssetRow from "../components/AssetRow";
import ConfirmModal from "../components/ConfirmModal";
import { useAppDispatch, useAppSelector } from "../store";
import { changeAssetStatus, deleteAsset, fetchManagedAssets } from "../store/assetsSlice";
import type { Asset } from "../types";

// Qué modal está abierto y sobre qué modelo
type OpenModal =
  | { type: "create" }
  | { type: "edit" | "status" | "delete"; asset: Asset }
  | null;

const Admin = () => {
  const dispatch = useAppDispatch();
  const { items, status, error } = useAppSelector((state) => state.assets.adminList);
  const role = useAppSelector((state) => state.auth.user?.role ?? "user");
  const [modal, setModal] = useState<OpenModal>(null);

  useEffect(() => {
    dispatch(fetchManagedAssets(role));
  }, [dispatch, role]);

  const closeModal = () => setModal(null);

  const handleChangeStatus = async (asset: Asset) => {
    const result = await dispatch(changeAssetStatus({ id: asset._id, active: !asset.active }));
    return changeAssetStatus.rejected.match(result) ? (result.payload ?? "Error") : null;
  };

  const handleDelete = async (asset: Asset) => {
    const result = await dispatch(deleteAsset(asset._id));
    return deleteAsset.rejected.match(result) ? (result.payload ?? "Error") : null;
  };

  return (
    <>
      <div className="page-header">
        <h1>{role === "admin" ? "Administrar modelos" : "Mis modelos"}</h1>
        <button className="button primary" onClick={() => setModal({ type: "create" })}>
          Nuevo modelo
        </button>
      </div>

      {status === "loading" && <p className="muted">Cargando modelos...</p>}

      {status === "error" && (
        <div className="message">
          <p className="alert" role="alert">
            {error}
          </p>
          <button className="button" onClick={() => dispatch(fetchManagedAssets(role))}>
            Reintentar
          </button>
        </div>
      )}

      {status === "ready" && items.length === 0 && (
        <p className="muted">Todavía no hay modelos. Subí el primero con "Nuevo modelo".</p>
      )}

      {status === "ready" && (
        <ul className="rows">
          {items.map((asset) => (
            <AssetRow
              key={asset._id}
              asset={asset}
              onEdit={() => setModal({ type: "edit", asset })}
              onChangeStatus={() => setModal({ type: "status", asset })}
              onDelete={() => setModal({ type: "delete", asset })}
            />
          ))}
        </ul>
      )}

      {modal?.type === "create" && <AssetFormModal onClose={closeModal} />}

      {modal?.type === "edit" && <AssetFormModal asset={modal.asset} onClose={closeModal} />}

      {modal?.type === "status" && (
        <ConfirmModal
          title={modal.asset.active ? "Dar de baja" : "Reactivar"}
          message={
            modal.asset.active
              ? `"${modal.asset.name}" deja de verse en el catálogo. Lo podés reactivar después.`
              : `"${modal.asset.name}" vuelve a verse en el catálogo.`
          }
          confirmText={modal.asset.active ? "Dar de baja" : "Reactivar"}
          onConfirm={() => handleChangeStatus(modal.asset)}
          onClose={closeModal}
        />
      )}

      {modal?.type === "delete" && (
        <ConfirmModal
          title="Eliminar modelo"
          message={`"${modal.asset.name}" se borra de la base de datos y no se puede recuperar.`}
          confirmText="Eliminar"
          onConfirm={() => handleDelete(modal.asset)}
          onClose={closeModal}
        />
      )}
    </>
  );
};

export default Admin;
