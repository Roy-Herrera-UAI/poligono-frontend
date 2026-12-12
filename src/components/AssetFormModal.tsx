import { useState } from "react";
import { joiResolver } from "@hookform/resolvers/joi";
import { useForm } from "react-hook-form";
import { useAppDispatch } from "../store";
import { createAsset, updateAsset } from "../store/assetsSlice";
import type { Asset, AssetData } from "../types";
import { assetSchema, CATEGORIES } from "../validations/assetValidation";
import Field from "./Field";
import Modal from "./Modal";

interface Props {
  // Si viene un modelo se edita, si no se crea uno nuevo
  asset?: Asset;
  onClose: () => void;
}

const AssetFormModal = ({ asset, onClose }: Props) => {
  const dispatch = useAppDispatch();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AssetData>({
    resolver: joiResolver(assetSchema),
    defaultValues: {
      name: asset?.name ?? "",
      description: asset?.description ?? "",
      category: asset?.category ?? "",
      imageUrl: asset?.imageUrl ?? "",
      polygons: asset?.polygons,
    },
  });

  const onSubmit = async (data: AssetData) => {
    setServerError(null);

    try {
      if (asset) {
        await dispatch(updateAsset({ id: asset._id, data })).unwrap();
      } else {
        await dispatch(createAsset(data)).unwrap();
      }
      onClose();
    } catch (error) {
      // unwrap lanza el mensaje que devolvió rejectWithValue
      setServerError(String(error));
    }
  };

  return (
    <Modal title={asset ? "Editar modelo" : "Nuevo modelo"} onClose={onClose}>
      <form className="form" noValidate onSubmit={handleSubmit(onSubmit)}>
        <Field label="Nombre" registration={register("name")} error={errors.name?.message} />

        <div className="field">
          <label htmlFor="field-description">Descripción</label>
          <textarea
            id="field-description"
            rows={3}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={errors.description ? "field-description-error" : undefined}
            {...register("description")}
          />
          {errors.description && (
            <p className="field-error" id="field-description-error">
              {errors.description.message}
            </p>
          )}
        </div>

        <div className="field">
          <label htmlFor="field-category">Categoría</label>
          <select
            id="field-category"
            aria-invalid={Boolean(errors.category)}
            aria-describedby={errors.category ? "field-category-error" : undefined}
            {...register("category")}
          >
            <option value="">Elegir...</option>
            {CATEGORIES.map((category) => (
              <option key={category}>{category}</option>
            ))}
          </select>
          {errors.category && (
            <p className="field-error" id="field-category-error">
              {errors.category.message}
            </p>
          )}
        </div>

        <Field
          label="URL de la imagen"
          type="url"
          placeholder="https://"
          registration={register("imageUrl")}
          error={errors.imageUrl?.message}
        />
        <Field
          label="Polígonos"
          type="number"
          registration={register("polygons", { valueAsNumber: true })}
          error={errors.polygons?.message}
        />

        {serverError && (
          <p className="alert" role="alert">
            {serverError}
          </p>
        )}

        <div className="actions">
          <button type="button" className="button" onClick={onClose} disabled={isSubmitting}>
            Cancelar
          </button>
          <button className="button primary" disabled={isSubmitting}>
            {isSubmitting ? "Guardando..." : "Guardar"}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default AssetFormModal;
