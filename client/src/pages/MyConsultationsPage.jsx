import { useEffect, useState } from "react";
import { api } from "../api.js";
import ConfirmDialog from "../components/ConfirmDialog.jsx";
import ConsultationCard from "../components/ConsultationCard.jsx";
import ConsultationForm from "../components/ConsultationForm.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import {
  CalendarIcon,
  PlusIcon,
  SearchIcon,
  TrashIcon,
} from "../components/icons.jsx";
import Loader from "../components/Loader.jsx";
import Modal from "../components/Modal.jsx";
import ScheduleCard from "../components/ScheduleCard.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { formatDate } from "../formatDate.js";
import "./MyConsultationsPage.css";

const noFilters = { courseId: "", type: "" }; // "" = all

// One card = a one-time consultation, or a schedule with all its dates.
// The list is sorted by date and a Map keeps the order of insertion,
// so a schedule stands where its nearest date is.
function groupIntoCards(consultations) {
  const cards = new Map();
  for (const item of consultations) {
    const key = item.scheduleId ? `schedule-${item.scheduleId}` : item.id;
    if (!cards.has(key)) cards.set(key, []);
    cards.get(key).push(item);
  }
  return [...cards]; // [[key, [consultation, ...]], ...]
}

// What the form needs to edit a whole schedule
function toScheduleEdit(consultations) {
  const { scheduleId, courseId, courseName, schedule } = consultations[0];
  return {
    ...schedule,
    scheduleId,
    courseId,
    courseName,
    wholeSchedule: true,
    // the most signed up on one date: the lowest possible maximum
    participants: Math.max(...consultations.map((item) => item.participants)),
  };
}

// The teacher's own upcoming consultations (PPA 5.6.1)
export default function MyConsultationsPage() {
  const showToast = useToast();
  const [consultations, setConsultations] = useState(null); // null = loading
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0); // changes when we retry
  const [creating, setCreating] = useState(false); // is the modal open?
  const [editing, setEditing] = useState(null); // consultation being edited
  const [cancelling, setCancelling] = useState(null); // to be cancelled
  // all dates of the schedule that is to be cancelled
  const [cancellingSchedule, setCancellingSchedule] = useState(null);
  const [filters, setFilters] = useState(noFilters);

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
    if (creating) setFilters(noFilters); // so the new one is not hidden
    setAttempt(attempt + 1); // load the list again
  }

  // PPS 3.1.8, PPA 5.8
  async function handleCancel() {
    try {
      await api.delete(`/my-consultations/${cancelling.id}`);
      showToast("success", "Konsultācija atcelta", cancelling.courseName);
    } catch (err) {
      showToast("error", "Neizdevās atcelt konsultāciju", err.message);
    }
    setCancelling(null);
    setAttempt(attempt + 1); // load the list again
  }

  // PPA 5.8: the whole schedule with all its upcoming dates
  async function handleCancelSchedule() {
    const { scheduleId, courseName } = cancellingSchedule[0];
    try {
      await api.delete(`/my-consultations/schedules/${scheduleId}`);
      showToast("success", "Grafiks atcelts", courseName);
    } catch (err) {
      showToast("error", "Neizdevās atcelt grafiku", err.message);
    }
    setCancellingSchedule(null);
    setAttempt(attempt + 1); // load the list again
  }

  // each course once, taken from the loaded consultations
  const courses = new Map(
    consultations?.map((item) => [item.courseId, item.courseName]),
  );
  // filtered in the browser (as D-004), calculated on every render
  const visible = consultations?.filter(
    (item) =>
      (!filters.courseId || item.courseId === Number(filters.courseId)) &&
      (!filters.type ||
        (item.scheduleId ? "regular" : "single") === filters.type),
  );

  // value and onChange of one filter select
  const bindFilter = (name) => ({
    value: filters[name],
    onChange: (event) => setFilters({ ...filters, [name]: event.target.value }),
  });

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
        <div className="my-filters">
          <select
            className="select"
            aria-label="Kurss"
            {...bindFilter("courseId")}
          >
            <option value="">Visi kursi</option>
            {[...courses].map(([id, name]) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </select>
          <select className="select" aria-label="Veids" {...bindFilter("type")}>
            <option value="">Visi veidi</option>
            <option value="single">Vienreizēja</option>
            <option value="regular">Regulāra</option>
          </select>
        </div>
      )}
      {consultations?.length > 0 && visible.length === 0 && (
        <EmptyState
          icon={<SearchIcon />}
          title="Netika atrasta neviena konsultācija"
          text="Mēģiniet mainīt filtrus."
        >
          <button
            type="button"
            className="button button--outline"
            onClick={() => setFilters(noFilters)}
          >
            Notīrīt filtrus
          </button>
        </EmptyState>
      )}
      {visible?.length > 0 && (
        <div className="consultation-list">
          {groupIntoCards(visible).map(([key, items]) =>
            items[0].scheduleId ? (
              <ScheduleCard
                key={key}
                consultations={items}
                onEdit={setEditing}
                onCancel={setCancelling}
                onEditSchedule={(dates) => setEditing(toScheduleEdit(dates))}
                onCancelSchedule={setCancellingSchedule}
              />
            ) : (
              <ConsultationCard
                key={key}
                consultation={items[0]}
                onEdit={setEditing}
                onCancel={setCancelling}
              />
            ),
          )}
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
          title={editing.wholeSchedule ? "Labot grafiku" : "Labot konsultāciju"}
          subtitle={
            editing.wholeSchedule
              ? "Izmaiņas skars visas gaidāmās norises."
              : "Atjauno konsultācijas informāciju."
          }
          onClose={() => setEditing(null)}
        >
          <ConsultationForm
            consultation={editing}
            onCancel={() => setEditing(null)}
            onSaved={handleSaved}
          />
        </Modal>
      )}

      {cancelling && (
        <ConfirmDialog
          icon={<TrashIcon />}
          title="Atcelt konsultāciju?"
          confirmLabel="Atcelt konsultāciju"
          onConfirm={handleCancel}
          onClose={() => setCancelling(null)}
        >
          Vai tiešām vēlies atcelt konsultāciju “{cancelling.courseName}” (
          {formatDate(cancelling.date)}, {cancelling.startTime})? Tā vairs nebūs
          pieejama studentiem, un visi aktīvie pieteikumi tiks atcelti.
        </ConfirmDialog>
      )}

      {cancellingSchedule && (
        <ConfirmDialog
          icon={<TrashIcon />}
          title="Atcelt grafiku?"
          confirmLabel="Atcelt grafiku"
          onConfirm={handleCancelSchedule}
          onClose={() => setCancellingSchedule(null)}
        >
          Vai tiešām vēlies atcelt visu grafiku “
          {cancellingSchedule[0].courseName}”? Tiks atceltas visas gaidāmās
          norises ({cancellingSchedule.length}) un visi aktīvie pieteikumi uz
          tām.
        </ConfirmDialog>
      )}
    </>
  );
}
