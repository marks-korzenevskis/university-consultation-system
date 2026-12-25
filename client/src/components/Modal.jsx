import { useEffect, useRef } from "react";
import { CloseIcon } from "./icons.jsx";
import "./Modal.css";

// A window above the page, built on the browser's own <dialog> element.
// The parent renders it only while it is open.
export default function Modal({
  title,
  subtitle,
  className = "",
  onClose,
  children,
}) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal(); // darkens the page and keeps keyboard focus inside
    dialog.querySelector("[data-autofocus]")?.focus(); // chosen first button
    return () => dialog.close();
  }, []);

  // Esc key: let React close the modal instead of the browser
  function handleCancel(event) {
    event.preventDefault();
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      className={`modal ${className}`}
      onCancel={handleCancel}
    >
      <button
        type="button"
        className="modal__close"
        aria-label="Aizvērt"
        onClick={onClose}
      >
        <CloseIcon />
      </button>
      {title && <h2 className="modal__title">{title}</h2>}
      {subtitle && <p className="modal__subtitle">{subtitle}</p>}
      {children}
    </dialog>
  );
}
