import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useToast } from "../context/ToastContext.jsx";
import ErrorMessage from "./ErrorMessage.jsx";
import FormField from "./FormField.jsx";
import { PinIcon, UsersIcon } from "./icons.jsx";
import Loader from "./Loader.jsx";
import "./ConsultationForm.css";

const emptyConsultation = {
  courseId: "",
  date: "",
  startTime: "",
  endTime: "",
  location: "",
  maxParticipants: "20", // as in the PPA mockup
  comment: "",
};

// Create a one-time consultation (PPS 3.1.6, PPA 5.6)
export default function ConsultationForm({ onCancel, onSaved }) {
  const showToast = useToast();
  const [values, setValues] = useState(emptyConsultation);
  const [errors, setErrors] = useState({}); // field name -> message from server
  const [formError, setFormError] = useState(""); // why the whole form failed
  const [sending, setSending] = useState(false);
  const [courses, setCourses] = useState(null); // only this teacher's courses
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    api
      .get("/my-consultations/courses")
      .then(setCourses)
      .catch((err) => setLoadError(err.message));
  }, [attempt]);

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
      const consultation = await api.post("/my-consultations", {
        ...values,
        // inputs give text, the server expects numbers
        courseId: Number(values.courseId),
        maxParticipants: Number(values.maxParticipants),
      });
      showToast(
        "success",
        "Konsultācija izveidota",
        consultation.courseName, // PPA 5.6.1
      );
      onSaved();
    } catch (err) {
      setErrors(err.errors ?? {});
      setFormError(err.message);
      setSending(false);
    }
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
      <FormField label="Kurss" name="courseId" error={errors.courseId}>
        <select className="select" {...bind("courseId")}>
          <option value="">Izvēlieties kursu</option>
          {courses.map((course) => (
            <option key={course.id} value={course.id}>
              {course.name}
            </option>
          ))}
        </select>
      </FormField>

      <div className="consultation-form__row">
        <FormField label="Datums" name="date" error={errors.date}>
          <div className="field">
            <input type="date" {...bind("date")} />
          </div>
        </FormField>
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
          <strong>Neizdevās izveidot konsultāciju</strong>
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
          Izveidot konsultāciju
        </button>
      </div>
    </form>
  );
}
