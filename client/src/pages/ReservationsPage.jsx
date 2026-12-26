import { useEffect, useState } from "react";
import { api } from "../api.js";
import ConsultationDetails from "../components/ConsultationDetails.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import { CalendarIcon } from "../components/icons.jsx";
import Loader from "../components/Loader.jsx";
import StudentConsultationCard from "../components/StudentConsultationCard.jsx";

const badge = <span className="badge badge--active">Pieteikts</span>;

// The student's own reservations (PPS 3.1.4, PPA 5.4)
export default function ReservationsPage() {
  const [consultations, setConsultations] = useState(null); // null = loading
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0); // changes when we retry
  const [openId, setOpenId] = useState(null); // details window

  useEffect(() => {
    api
      .get("/consultations/reserved")
      .then(setConsultations)
      .catch((err) => setError(err.message));
  }, [attempt]);

  function retry() {
    setError("");
    setAttempt(attempt + 1);
  }

  const opened = consultations?.find((item) => item.id === openId);

  return (
    <>
      <h1>Mani pieteikumi</h1>
      <p className="page__subtitle">
        Konsultāciju saraksts, kurām tu esi pieteicies.
      </p>

      {error && <ErrorMessage text={error} onRetry={retry} />}
      {!consultations && !error && <Loader />}
      {consultations?.length === 0 && (
        <EmptyState
          icon={<CalendarIcon />}
          title="Tev nav aktīvu pieteikumu"
          text="Piesakies konsultācijai sadaļā “Konsultācijas”."
        />
      )}
      {consultations?.length > 0 && (
        <div className="consultation-grid">
          {consultations.map((consultation) => (
            <StudentConsultationCard
              key={consultation.id}
              consultation={consultation}
              badge={badge}
              onOpen={setOpenId}
            />
          ))}
        </div>
      )}

      {opened && (
        <ConsultationDetails
          consultation={opened}
          onClose={() => setOpenId(null)}
        />
      )}
    </>
  );
}
