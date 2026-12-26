import { useEffect, useState } from "react";
import { api } from "../api.js";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import ConsultationDetails from "../components/ConsultationDetails.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import { CalendarIcon, TrashIcon } from "../components/icons.jsx";
import Loader from "../components/Loader.jsx";
import StudentConsultationCard from "../components/StudentConsultationCard.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { formatDate } from "../formatDate.js";
import "./ReservationsPage.css";

const badge = <span className="badge badge--active">Pieteikts</span>;

// The student's own reservations (PPS 3.1.4, PPA 5.4)
export default function ReservationsPage() {
  const showToast = useToast();
  const [consultations, setConsultations] = useState(null); // null = loading
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0); // changes when we retry
  const [openId, setOpenId] = useState(null); // details window
  const [cancelling, setCancelling] = useState(null); // to be cancelled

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

  // the details window closes first, so only one window is open
  function askToCancel(consultation) {
    setOpenId(null);
    setCancelling(consultation);
  }

  // PPS 3.1.5, messages as in PPA 5.5.1
  async function handleCancel() {
    try {
      await api.delete(`/consultations/${cancelling.id}/reservation`);
      showToast("success", "Pieteikums atcelts", cancelling.courseName);
    } catch (err) {
      showToast("error", "Pieteikums netika atcelts", err.message);
    }
    setCancelling(null);
    setAttempt((current) => current + 1); // load the list again
  }

  const cancelButton = (consultation) => (
    <button
      type="button"
      className="button button--outline button--cancel"
      onClick={() => askToCancel(consultation)}
    >
      Atcelt pieteikumu
    </button>
  );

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
              action={cancelButton(consultation)}
              onOpen={setOpenId}
            />
          ))}
        </div>
      )}

      {opened && (
        <ConsultationDetails
          consultation={opened}
          action={cancelButton(opened)}
          onClose={() => setOpenId(null)}
        />
      )}

      {cancelling && (
        <ConfirmDialog
          icon={<TrashIcon />}
          title="Atcelt pieteikumu?"
          confirmLabel="Atcelt pieteikumu"
          onConfirm={handleCancel}
          onClose={() => setCancelling(null)}
        >
          Vai tiešām vēlies atcelt pieteikumu konsultācijai “
          {cancelling.courseName}” ({formatDate(cancelling.date)},{" "}
          {cancelling.startTime})?
        </ConfirmDialog>
      )}
    </>
  );
}
