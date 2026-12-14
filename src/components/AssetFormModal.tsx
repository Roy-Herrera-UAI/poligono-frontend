import { useRef, useState, type ChangeEvent } from "react";
import { joiResolver } from "@hookform/resolvers/joi";
import { useForm } from "react-hook-form";
import { getErrorMessage } from "../api/client";
import { uploadFile } from "../api/upload";
import { useAppDispatch } from "../store";
import { createAsset, updateAsset } from "../store/assetsSlice";
import type { Asset, AssetData } from "../types";
import { assetSchema, CATEGORIES, MAX_MODEL_SIZE } from "../validations/assetValidation";
import Field from "./Field";
import Modal from "./Modal";

// Lo que se escribe a mano: el archivo y los polígonos van aparte
type AssetForm = Omit<AssetData, "modelUrl" | "previewUrl" | "polygons">;

interface ModelFile {
  file: File;
  polygons: number;
  // Si no se pudo generar, el modelo se guarda igual
  preview: File | null;
  // Se completa al subirlo, así no se sube dos veces si falla el guardado
  url?: string;
}

interface Props {
  // Si viene un modelo se edita, si no se crea uno nuevo
  asset?: Asset;
  onClose: () => void;
}

const AssetFormModal = ({ asset, onClose }: Props) => {
  const dispatch = useAppDispatch();
  const [serverError, setServerError] = useState<string | null>(null);
  const [model, setModel] = useState<ModelFile | null>(null);
  const [modelError, setModelError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);
  const lastFile = useRef<File | undefined>(undefined);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AssetForm>({
    resolver: joiResolver(assetSchema),
    defaultValues: {
      name: asset?.name ?? "",
      description: asset?.description ?? "",
      category: asset?.category ?? "",
      imageUrl: asset?.imageUrl ?? "",
    },
  });

  // Abre el archivo en el navegador para contar los polígonos y hacer la captura
  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    lastFile.current = file;
    setModel(null);
    setModelError(null);
    setReading(false);
    if (!file) return;

    if (!/\.(fbx|glb)$/i.test(file.name)) {
      setModelError("Tiene que ser un archivo .fbx o .glb");
      return;
    }
    if (file.size > MAX_MODEL_SIZE) {
      setModelError("El archivo no puede superar los 100 MB");
      return;
    }

    setReading(true);
    let polygons = 0;
    let preview: File | null = null;
    let error: string | null = null;
    try {
      const { captureModel, countPolygons, disposeModel, parseModel } = await import(
        "../utils/model3d"
      );
      const parsed = await parseModel(await file.arrayBuffer(), file.name);
      polygons = countPolygons(parsed);
      if (polygons === 0) error = "El archivo no tiene ninguna malla";
      else preview = await captureModel(parsed).catch(() => null);
      disposeModel(parsed);
    } catch (reason) {
      console.error(reason);
      error = "No se pudo leer el archivo. Probá exportarlo de nuevo";
    }

    // Mientras se leía pudo haber elegido otro archivo
    if (lastFile.current !== file) return;
    setReading(false);
    setModelError(error);
    if (!error) setModel({ file, polygons, preview });
  };

  const polygons = model?.polygons ?? asset?.polygons;
  const hasModel = Boolean(model || (asset?.modelUrl && !modelError));

  const checkModel = () => {
    if (!hasModel && !modelError) setModelError("Elegí el archivo del modelo");
    return hasModel;
  };

  const uploadFiles = async () => {
    if (!model) {
      return { modelUrl: asset?.modelUrl ?? "", previewUrl: asset?.previewUrl ?? "" };
    }

    setProgress(0);
    try {
      const modelUrl = model.url ?? (await uploadFile(model.file, setProgress));
      setModel({ ...model, url: modelUrl });
      const previewUrl = model.preview ? await uploadFile(model.preview) : "";
      return { modelUrl, previewUrl };
    } catch (error) {
      throw getErrorMessage(error);
    } finally {
      setProgress(null);
    }
  };

  const onSubmit = async (form: AssetForm) => {
    setServerError(null);
    if (!checkModel() || polygons === undefined) return;

    try {
      const data: AssetData = { ...form, ...(await uploadFiles()), polygons };
      if (asset) {
        await dispatch(updateAsset({ id: asset._id, data })).unwrap();
      } else {
        await dispatch(createAsset(data)).unwrap();
      }
      onClose();
    } catch (error) {
      // Tanto unwrap como uploadFiles lanzan el mensaje ya listo para mostrar
      setServerError(String(error));
    }
  };

  return (
    <Modal title={asset ? "Editar modelo" : "Nuevo modelo"} onClose={isSubmitting ? () => {} : onClose}>
      <form className="form" noValidate onSubmit={handleSubmit(onSubmit, checkModel)}>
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

        <div className="field">
          <label htmlFor="field-model">Modelo 3D (.fbx o .glb, hasta 100 MB)</label>
          <input
            id="field-model"
            type="file"
            accept=".fbx,.glb"
            disabled={isSubmitting}
            aria-invalid={Boolean(modelError)}
            aria-describedby={modelError ? "field-model-error" : "field-model-info"}
            onChange={handleFile}
          />
          {modelError ? (
            <p className="field-error" id="field-model-error">
              {modelError}
            </p>
          ) : (
            <p className="muted field-info" id="field-model-info" aria-live="polite">
              {reading && "Leyendo el modelo..."}
              {!reading && hasModel && `${polygons?.toLocaleString("es-AR")} polígonos`}
              {!reading && !model && asset?.modelUrl && ". Elegí otro archivo solo si querés reemplazarlo"}
              {!reading && !hasModel && "Los polígonos se calculan solos"}
            </p>
          )}
        </div>

        <Field
          label="URL de la imagen (opcional, si no se usa una captura)"
          type="url"
          placeholder="https://"
          registration={register("imageUrl")}
          error={errors.imageUrl?.message}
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
          <button className="button primary" disabled={isSubmitting || reading}>
            {progress !== null && `Subiendo ${progress}%`}
            {progress === null && (isSubmitting ? "Guardando..." : "Guardar")}
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default AssetFormModal;
