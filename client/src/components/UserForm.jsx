import { useEffect, useState } from "react";
import { api } from "../api.js";
import { useToast } from "../context/ToastContext.jsx";
import ErrorMessage from "./ErrorMessage.jsx";
import FormField from "./FormField.jsx";
import { CapIcon, EyeIcon, EyeOffIcon, UserIcon } from "./icons.jsx";
import Loader from "./Loader.jsx";
import "./UserForm.css";

const emptyUser = {
  role: "student",
  username: "",
  password: "",
  firstName: "",
  lastName: "",
  studyProgramId: "",
  studyYear: "",
  courseIds: [],
};
const roleOptions = [
  {
    value: "student",
    label: "Students",
    hint: "Studējošais lietotājs",
    Icon: CapIcon,
  },
  {
    value: "teacher",
    label: "Pasniedzējs",
    hint: "Pasniedzēja lietotājs",
    Icon: UserIcon,
  },
];
const studyYears = [1, 2, 3, 4, 5, 6]; // DECISIONS D-005

// Create (PPS 3.1.9, PPA 5.9) or edit (PPS 3.1.10, PPA 5.10) an account.
// With userId it edits that account, without it creates a new one.
export default function UserForm({ userId, onCancel, onSaved }) {
  const isEdit = userId !== undefined;
  const showToast = useToast();
  const [values, setValues] = useState(emptyUser);
  const [errors, setErrors] = useState({}); // field name -> message from server
  const [formError, setFormError] = useState(""); // why the whole form failed
  const [sending, setSending] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [options, setOptions] = useState(null); // { programs, courses }
  const [loadError, setLoadError] = useState("");
  const [attempt, setAttempt] = useState(0);

  // the choices and, when editing, the saved data of the user
  useEffect(() => {
    Promise.all([
      api.get("/study-programs"),
      api.get("/courses"),
      isEdit ? api.get(`/users/${userId}`) : null,
    ])
      .then(([programs, courses, user]) => {
        // the password field stays empty, the server never sends it
        if (user) setValues({ ...emptyUser, ...user });
        setOptions({ programs, courses });
      })
      .catch((err) => setLoadError(err.message));
  }, [attempt, isEdit, userId]);

  function setValue(name, value) {
    setValues({ ...values, [name]: value });
    setErrors({ ...errors, [name]: undefined }); // the user is fixing it
  }

  // props shared by the inputs and selects
  const bind = (name) => ({
    id: name,
    value: values[name],
    onChange: (event) => setValue(name, event.target.value),
    "aria-invalid": Boolean(errors[name]),
  });

  function toggleCourse(id) {
    const selected = values.courseIds.includes(id)
      ? values.courseIds.filter((courseId) => courseId !== id)
      : [...values.courseIds, id];
    setValue("courseIds", selected);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSending(true);
    const body = {
      ...values,
      // a select gives text, the server expects numbers
      studyProgramId: Number(values.studyProgramId),
      studyYear: Number(values.studyYear),
    };
    try {
      const user = isEdit
        ? await api.put(`/users/${userId}`, body)
        : await api.post("/users", body);
      const title = isEdit ? "Izmaiņas saglabātas" : "Lietotājs izveidots";
      showToast("success", title, `Konts "${user.username}"`);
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
  if (!options) return <Loader />;

  return (
    <form className="user-form" onSubmit={handleSubmit} noValidate>
      {/* disabled: the role cannot be changed (PPA 5.10) */}
      <fieldset className="user-form__roles" disabled={isEdit}>
        <legend>Lietotāja veids</legend>
        {roleOptions.map((role) => (
          <label key={role.value} className="role-card">
            <input
              type="radio"
              name="role"
              checked={values.role === role.value}
              onChange={() => setValue("role", role.value)}
            />
            <role.Icon />
            <span>
              <strong>{role.label}</strong>
              <small>{role.hint}</small>
            </span>
          </label>
        ))}
      </fieldset>

      <h3 className="user-form__heading">Kopīgā informācija</h3>
      <div className="user-form__grid">
        <FormField
          label="Lietotājvārds"
          name="username"
          error={errors.username}
          hint="Bez garumzīmēm un atstarpēm"
        >
          <div className="field">
            <input
              {...bind("username")}
              placeholder="janis.berzins"
              autoComplete="off"
            />
          </div>
        </FormField>

        <FormField
          label="Parole"
          name="password"
          error={errors.password}
          hint={isEdit ? "Atstājiet tukšu, lai nemainītu" : undefined}
        >
          <div className="field">
            <input
              {...bind("password")}
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
            />
            <button
              type="button"
              className="field__toggle"
              aria-label={showPassword ? "Slēpt paroli" : "Rādīt paroli"}
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
        </FormField>

        <FormField label="Vārds" name="firstName" error={errors.firstName}>
          <div className="field">
            <input
              {...bind("firstName")}
              placeholder="Jānis"
              autoComplete="off"
            />
          </div>
        </FormField>

        <FormField label="Uzvārds" name="lastName" error={errors.lastName}>
          <div className="field">
            <input
              {...bind("lastName")}
              placeholder="Bērziņš"
              autoComplete="off"
            />
          </div>
        </FormField>
      </div>

      <h3 className="user-form__heading user-form__heading--divided">
        {values.role === "student"
          ? "Studenta informācija"
          : "Pasniedzēja informācija"}
      </h3>

      {values.role === "student" && (
        <div className="user-form__grid">
          <FormField
            label="Studiju programma"
            name="studyProgramId"
            error={errors.studyProgramId}
          >
            <select className="select" {...bind("studyProgramId")}>
              <option value="">Izvēlieties</option>
              {options.programs.map((program) => (
                <option key={program.id} value={program.id}>
                  {program.name}
                </option>
              ))}
            </select>
          </FormField>

          <FormField
            label="Studiju gads"
            name="studyYear"
            error={errors.studyYear}
          >
            <select className="select" {...bind("studyYear")}>
              <option value="">Izvēlieties</option>
              {studyYears.map((year) => (
                <option key={year} value={year}>
                  {year}. gads
                </option>
              ))}
            </select>
          </FormField>
        </div>
      )}

      {values.role === "teacher" && (
        <fieldset className="user-form__courses">
          <legend>Pasniedzamie kursi</legend>
          <div className="course-list" aria-invalid={Boolean(errors.courseIds)}>
            {options.courses.map((course) => (
              <label key={course.id}>
                <input
                  type="checkbox"
                  checked={values.courseIds.includes(course.id)}
                  onChange={() => toggleCourse(course.id)}
                />
                {course.name}
              </label>
            ))}
          </div>
          {errors.courseIds && (
            <p className="form-field__error">{errors.courseIds}</p>
          )}
        </fieldset>
      )}

      {formError && (
        <div className="alert" role="alert">
          <strong>
            {isEdit
              ? "Neizdevās saglabāt izmaiņas"
              : "Neizdevās izveidot lietotāju"}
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
          {isEdit ? "Saglabāt izmaiņas" : "Izveidot lietotāju"}
        </button>
      </div>
    </form>
  );
}
