import { useEffect, useState } from "react";
import { api } from "../api.js";
import ConsultationCard from "../components/ConsultationCard.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import { CalendarIcon } from "../components/icons.jsx";
import Loader from "../components/Loader.jsx";
import "./MyConsultationsPage.css";

// The teacher's own upcoming consultations (PPA 5.6.1)
export default function MyConsultationsPage() {
  const [consultations, setConsultations] = useState(null); // null = loading
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0); // changes when we retry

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

  return (
    <>
      <h1>Manas konsultācijas</h1>
      <p className="page__subtitle">Tavu izveidoto konsultāciju saraksts.</p>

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
            />
          ))}
        </div>
      )}
    </>
  );
}
