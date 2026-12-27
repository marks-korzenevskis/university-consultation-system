import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useToast } from "../context/ToastContext.jsx";
import { pluralize } from "../pluralize.js";
import ChoiceCards from "./ChoiceCards.jsx";
import ErrorMessage from "./ErrorMessage.jsx";
import FormField from "./FormField.jsx";
import { CalendarIcon, PinIcon, RepeatIcon, UsersIcon } from "./icons.jsx";
import Loader from "./Loader.jsx";
import "./ConsultationForm.css";

const kindOptions = [
  {
    value: "single",
    label: "Vienreizēja konsultācija",
    hint: "Konkrēts datums un laiks",
    Icon: CalendarIcon,
  },
  {
    value: "regular",
    label: "Regulāra konsultācija",
    hint: "Atkārtojas noteiktā dienā",
    Icon: RepeatIcon,
  },
];
// the position in the list + 1 is the weekday number (1 = Monday)
const weekdays = [
  "Pirmdiena",
  "Otrdiena",
  "Trešdiena",
  "Ceturtdiena",
  "Piektdiena",
  "Sestdiena",
  "Svētdiena",
];

const emptyConsultation = {
  weekday: "", // these three are used only by a schedule
  startDate: "",
  endDate: "",
  courseId: "",
  date: "",
  startTime: "",
  endTime: "",
  location: "",
  maxParticipants: "20", // as in the PPA mockup
  comment: "",
};

// The saved consultation as the text values the inputs need
function toValues(consultation) {
  return {
    ...consultation,
    courseId: String(consultation.courseId),
    maxParticipants: String(consultation.maxParticipants),
    comment: consultation.comment ?? "",
  };
}

// Create (PPS 3.1.6, PPA 5.6) or edit (PPS 3.1.7, PPA 5.7) a consultation.
// Without the consultation prop it creates a new one. With it, it edits one
// consultation, or the whole schedule if consultation.wholeSchedule is true.
export default function ConsultationForm({ consultation, onCancel, onSaved }) {
  const isEdit = consultation !== undefined;
  const showToast = useToast();
  const [values, setValues] = useState(
    isEdit ? toValues(consultation) : emptyConsultation,
  );
  const [errors, setErrors] = useState({}); // field name -> message from server
  const [formError, setFormError] = useState(""); // why the whole form failed
  const [sending, setSending] = useState(false);
  // "single" or "regular"; when editing it comes from the saved consultation
  const [kind, setKind] = useState(
    consultation?.scheduleId ? "regular" : "single",
  );
  const wholeSchedule = consultation?.wholeSchedule === true;
  // weekday and period instead of one date: a new or an edited schedule
  const scheduleFields = wholeSchedule || (!isEdit && kind === "regular");
  // only this teacher's courses; when editing, just the current one (D-009)
  const [courses, setCourses] = useState(
    isEdit
      ? [{ id: consultation.courseId, name: consultation.courseName }]
      : null,
  );
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (isEdit) return; // the course cannot be changed, nothing to load
    api
      .get("/my-consultations/courses")
      .then(setCourses)
      .catch((err) => setLoadError(err.message));
  }, [attempt, isEdit]);

  // props shared by all the controls
  const bind = (name) => ({
    id: name,
    value: values[name],
    onChange: (event) => {
      setValues({ ...values, [name]: event.target.value });
      setErrors({ ...errors, [name]: undefined }); // the user is fixing it
    },
    "aria-invalid": Boolean(errors[name]),
  });

  async function handleSubmit(event) {
    event.preventDefault(); // do not reload the page
    setSending(true);
    try {
      const body = {
        ...values,
        // inputs give text, the server expects numbers
        courseId: Number(values.courseId),
        maxParticipants: Number(values.maxParticipants),
      };
      if (wholeSchedule) {
        await api.put(
          `/my-consultations/schedules/${consultation.scheduleId}`,
          { ...body, weekday: Number(values.weekday) },
        );
        showToast("success", "Grafiks saglabāts", consultation.courseName);
      } else if (scheduleFields) {
        const schedule = await api.post("/my-consultations/schedules", {
          ...body,
          weekday: Number(values.weekday),
        });
        const { courseName, count } = schedule;
        const word = pluralize(count, "konsultācija", "konsultācijas");
        showToast(
          "success",
          "Grafiks izveidots",
          `${courseName}: ${count} ${word}`,
        );
      } else {
        const saved = isEdit
          ? await api.put(`/my-consultations/${consultation.id}`, body)
          : await api.post("/my-consultations", body);
        const title = isEdit ? "Izmaiņas saglabātas" : "Konsultācija izveidota";
        showToast("success", title, saved.courseName); // PPA 5.6.1, 5.7.1
      }
      onSaved();
    } catch (err) {
      setErrors(err.errors ?? {});
      setFormError(err.message);
      setSending(false);
    }
  }

  // the two forms have different fields, so old errors are removed
  function changeKind(next) {
    setKind(next);
    setErrors({});
    setFormError("");
  }

  if (loadError) {
    const retry = () => {
      setLoadError("");
      setAttempt(attempt + 1);
    };
    return <ErrorMessage text={loadError} onRetry={retry} />;
  }
  if (!courses) return <Loader />;

  return (
    <form className="consultation-form" onSubmit={handleSubmit} noValidate>
      {/* disabled when editing: the kind cannot be changed (PPA 5.7) */}
      <ChoiceCards
        legend="Konsultācijas veids"
        name="kind"
        options={kindOptions}
        value={kind}
        disabled={isEdit}
        onChange={changeKind}
      />

      <FormField label="Kurss" name="courseId" error={errors.courseId}>
        <select className="select" {...bind("courseId")} disabled={isEdit}>
          <option value="">Izvēlieties kursu</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.name}
            </option>
          ))}
        </select>
      </FormField>

      <div className="consultation-form__row">
        {scheduleFields ? (
          <FormField
            label="Atkārtošanās diena"
            name="weekday"
            error={errors.weekday}
          >
            <select className="select" {...bind("weekday")}>
              <option value="">Izvēlieties</option>
              {weekdays.map((day, index) => (
                <option key={day} value={index + 1}>
                  {day}
                </option>
              ))}
            </select>
          </FormField>
        ) : (
          <FormField label="Datums" name="date" error={errors.date}>
            <div className="field">
              <input type="date" {...bind("date")} />
            </div>
          </FormField>
        )}
        <FormField
          label="Sākuma laiks"
          name="startTime"
          error={errors.startTime}
        >
          <div className="field">
            <input type="time" {...bind("startTime")} />
          </div>
        </FormField>
        <FormField label="Beigu laiks" name="endTime" error={errors.endTime}>
          <div className="field">
            <input type="time" {...bind("endTime")} />
          </div>
        </FormField>
      </div>

      {scheduleFields && (
        <div className="consultation-form__period">
          <FormField
            label="Grafika sākuma datums"
            name="startDate"
            error={errors.startDate}
          >
            <div className="field">
              <input type="date" {...bind("startDate")} />
            </div>
          </FormField>
          <FormField
            label="Grafika beigu datums"
            name="endDate"
            error={errors.endDate}
            hint={
              wholeSchedule
                ? "Datumi ārpus perioda tiks atcelti kopā ar pieteikumiem"
                : undefined
            }
          >
            <div className="field">
              <input type="date" {...bind("endDate")} />
            </div>
          </FormField>
        </div>
      )}

      <FormField label="Norises vieta" name="location" error={errors.location}>
        <div className="field">
          <PinIcon />
          <input {...bind("location")} placeholder="200. telpa" />
        </div>
      </FormField>

      <FormField
        label="Maksimālais dalībnieku skaits"
        name="maxParticipants"
        error={errors.maxParticipants}
        hint={
          isEdit
            ? `Pašlaik pieteikušies: ${consultation.participants}`
            : undefined
        }
      >
        <div className="field">
          <UsersIcon />
          <input type="number" min="1" {...bind("maxParticipants")} />
        </div>
      </FormField>

      <FormField
        label="Komentāri (neobligāti)"
        name="comment"
        error={errors.comment}
      >
        <textarea
          className="consultation-form__comment"
          rows="3"
          placeholder="Papildu informācija studentiem"
          {...bind("comment")}
        />
      </FormField>

      {formError && (
        <div className="alert" role="alert">
          <strong>
            {isEdit
              ? "Neizdevās saglabāt izmaiņas"
              : "Neizdevās izveidot konsultāciju"}
          </strong>
          <p>{formError}</p>
        </div>
      )}

      <div className="modal__actions">
        <button
          type="button"
          className="button button--outline"
          onClick={onCancel}
        >
          Atcelt
        </button>
        <button
          type="submit"
          className="button button--primary"
          disabled={sending}
        >
          {isEdit ? "Saglabāt izmaiņas" : "Izveidot konsultāciju"}
        </button>
      </div>
    </form>
  );
}
