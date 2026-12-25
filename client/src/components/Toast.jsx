import { useEffect } from "react";
import { CheckIcon, CloseIcon } from "./icons.jsx";
import "./Toast.css";

// Notification in the top right corner (PPA figures 9 and 10)
export default function Toast({ type, title, text, onClose }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer); // cleanup if closed earlier
  }, [onClose]);

  return (
    <div
      className={`toast toast--${type}`}
      role={type === "error" ? "alert" : "status"}
    >
      <span className="toast__icon" aria-hidden="true">
        {type === "error" ? <CloseIcon /> : <CheckIcon />}
      </span>
      <div>
        <strong>{title}</strong>
        <p>{text}</p>
      </div>
      <button
        type="button"
        className="toast__close"
        onClick={onClose}
        aria-label="Aizvērt"
      >
        <CloseIcon />
      </button>
    </div>
  );
}
