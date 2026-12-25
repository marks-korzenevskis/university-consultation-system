import { useState } from "react";
import Modal from "./Modal.jsx";
import "./ConfirmDialog.css";

// "Are you sure?" window for actions that cannot be undone (PPA Fig. 29)
export default function ConfirmDialog({
  icon,
  title,
  confirmLabel,
  onConfirm, // async; the button stays disabled until it finishes
  onClose,
  children, // the question
}) {
  const [sending, setSending] = useState(false);

  async function handleConfirm() {
    setSending(true);
    await onConfirm();
  }

  return (
    <Modal onClose={onClose} className="confirm">
      <span className="confirm__icon">{icon}</span>
      <h2 className="confirm__title">{title}</h2>
      <p className="confirm__text">{children}</p>
      <div className="modal__actions">
        <button
          type="button"
          className="button button--outline"
          data-autofocus // Modal focuses the safe choice first
          onClick={onClose}
        >
          Atgriezties
        </button>
        <button
          type="button"
          className="button button--primary"
          disabled={sending}
          onClick={handleConfirm}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
