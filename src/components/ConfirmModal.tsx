import { useState } from "react";
import Modal from "./Modal";

interface Props {
  title: string;
  message: string;
  confirmText: string;
  // Devuelve el mensaje de error, o null si salió bien
  onConfirm: () => Promise<string | null>;
  onClose: () => void;
}

const ConfirmModal = ({ title, message, confirmText, onConfirm, onClose }: Props) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirm = async () => {
    setLoading(true);
    const result = await onConfirm();

    if (result) {
      setError(result);
      setLoading(false);
    } else {
      onClose();
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      <p>{message}</p>
      {error && (
        <p className="alert" role="alert">
          {error}
        </p>
      )}
      <div className="actions">
        <button className="button" onClick={onClose} disabled={loading}>
          Cancelar
        </button>
        <button className="button danger" onClick={handleConfirm} disabled={loading}>
          {confirmText}
        </button>
      </div>
    </Modal>
  );
};

export default ConfirmModal;
