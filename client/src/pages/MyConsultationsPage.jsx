import { useEffect, useState } from "react";
import { api } from "../api.js";
import ConsultationCard from "../components/ConsultationCard.jsx";
import ConsultationForm from "../components/ConsultationForm.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import { CalendarIcon, PlusIcon } from "../components/icons.jsx";
import Loader from "../components/Loader.jsx";
import Modal from "../components/Modal.jsx";
import "./MyConsultationsPage.css";

// The teacher's own upcoming consultations (PPA 5.6.1)
export default function MyConsultationsPage() {
  const [consultations, setConsultations] = useState(null); // null = loading
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0); // changes when we retry
  const [creating, setCreating] = useState(false); // is the modal open?
  const [editing, setEditing] = useState(null); // consultation being edited

  useEffect(() => {
    api
      .get("/my-consultations")
      .then(setConsultations)
      .catch((err) => setError(err.message));
  }, [attempt]);

  function retry() {
    setError("");
    setAttempt(attempt + 1);
  }

  function handleSaved() {
    setCreating(false);
    setEditing(null);
    setAttempt(attempt + 1); // load the list again
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h1>Manas konsultācijas</h1>
          <p className="page__subtitle">
            Tavu izveidoto konsultāciju saraksts.
          </p>
        </div>
        <button
          type="button"
          className="button button--primary button--icon"
          onClick={() => setCreating(true)}
        >
          <PlusIcon />
          Izveidot konsultāciju
        </button>
      </div>

      {error && <ErrorMessage text={error} onRetry={retry} />}
      {!consultations && !error && <Loader />}
      {consultations?.length === 0 && (
        <EmptyState
          icon={<CalendarIcon />}
          title="Tev vēl nav gaidāmu konsultāciju"
          text="Izveidotās konsultācijas parādīsies šeit."
        />
      )}
      {consultations?.length > 0 && (
        <div className="consultation-list">
          {consultations.map((consultation) => (
            <ConsultationCard
              key={consultation.id}
              consultation={consultation}
              onEdit={setEditing}
            />
          ))}
        </div>
      )}

      {creating && (
        <Modal
          title="Izveidot konsultāciju"
          subtitle="Pievieno jaunu konsultāciju studentiem."
          onClose={() => setCreating(false)}
        >
          <ConsultationForm
            onCancel={() => setCreating(false)}
            onSaved={handleSaved}
          />
        </Modal>
      )}

      {editing && (
        <Modal
          title="Labot konsultāciju"
          subtitle="Atjauno konsultācijas informāciju."
          onClose={() => setEditing(null)}
        >
          <ConsultationForm
            consultation={editing}
            onCancel={() => setEditing(null)}
            onSaved={handleSaved}
          />
        </Modal>
      )}
    </>
  );
}
