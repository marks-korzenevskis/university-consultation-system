import { useState } from "react";
import "./RegisterButton.css";

// "Pieteikties", or "Pieteikts" when the student is already registered
export default function RegisterButton({ consultation, onRegister }) {
  const [sending, setSending] = useState(false); // no double clicks
  const full = consultation.participants >= consultation.maxParticipants;

  async function handleClick() {
    setSending(true);
    await onRegister(consultation);
    setSending(false);
  }

  if (consultation.reserved) {
    return (
      <button type="button" className="button button--reserved" disabled>
        Pieteikts
      </button>
    );
  }
  return (
    <button
      type="button"
      className="button button--primary button--register"
      disabled={sending || full}
      onClick={handleClick}
    >
      Pieteikties
    </button>
  );
}
