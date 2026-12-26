import { useEffect, useState } from "react";
import { api } from "../api.js";
import ConsultationDetails from "../components/ConsultationDetails.jsx";
import EmptyState from "../components/EmptyState.jsx";
import ErrorMessage from "../components/ErrorMessage.jsx";
import { SearchIcon } from "../components/icons.jsx";
import Loader from "../components/Loader.jsx";
import RegisterButton from "../components/RegisterButton.jsx";
import SeatsBadge from "../components/SeatsBadge.jsx";
import StudentConsultationCard from "../components/StudentConsultationCard.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { pluralize } from "../pluralize.js";
import "./ConsultationsPage.css";

// Available consultations (PPS 3.1.2, PPA 5.2)
export default function ConsultationsPage() {
  const showToast = useToast();
  const [data, setData] = useState(null); // { courses, consultations }
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0); // changes when we retry
  const [courseId, setCourseId] = useState(""); // "" = all courses
  const [onlyFree, setOnlyFree] = useState(true); // on by default (PPA Fig. 6)
  const [openId, setOpenId] = useState(null); // details window

  useEffect(() => {
    api
      .get("/consultations")
      .then(setData)
      .catch((err) => setError(err.message));
  }, [attempt]);

  function retry() {
    setError("");
    setAttempt(attempt + 1);
  }

  // PPS 3.1.3, messages as in PPA Fig. 9 and 10
  async function handleRegister(consultation) {
    try {
      await api.post(`/consultations/${consultation.id}/reservation`);
      showToast(
        "success",
        "Veiksmīgi pieteicies!",
        `Tu esi veiksmīgi pieteicies konsultācijai “${consultation.courseName}”`,
      );
    } catch (err) {
      showToast("error", "Neveiksmīga pieteikšanās", err.message);
    }
    setOpenId(null); // the message would be hidden behind the window
    // load again: the places changed, also after an error
    setAttempt((current) => current + 1);
  }

  // filtered in the browser (as D-004), calculated on every render
  const visible = data?.consultations.filter(
    (item) =>
      (!courseId || item.courseId === Number(courseId)) &&
      (!onlyFree || item.participants < item.maxParticipants),
  );

  // looked up in the loaded list, so it is always up to date
  const opened = data?.consultations.find((item) => item.id === openId);

  return (
    <>
      <h1>Pieejamās konsultācijas</h1>
      <p className="page__subtitle">
        Apskati savām studijām pieejamās konsultācijas un piesakies uz tām.
      </p>

      {error && <ErrorMessage text={error} onRetry={retry} />}
      {!data && !error && <Loader />}
      {data && (
        <>
          <div className="consultation-filters">
            <select
              className="select"
              aria-label="Kurss"
              value={courseId}
              onChange={(event) => setCourseId(event.target.value)}
            >
              <option value="">Visi kursi</option>
              {data.courses.map((course) => (
                <option key={course.id} value={course.id}>
                  {course.name}
                </option>
              ))}
            </select>
            <label className="switch">
              <input
                type="checkbox"
                role="switch"
                checked={onlyFree}
                onChange={(event) => setOnlyFree(event.target.checked)}
              />
              Rādīt tikai pieejamas
            </label>
          </div>

          {visible.length > 0 ? (
            <>
              <p className="page__subtitle">
                {pluralize(visible.length, "Atrasta", "Atrastas")}{" "}
                {visible.length}{" "}
                {pluralize(visible.length, "konsultācija", "konsultācijas")}
              </p>
              <div className="consultation-grid">
                {visible.map((consultation) => (
                  <StudentConsultationCard
                    key={consultation.id}
                    consultation={consultation}
                    badge={<SeatsBadge consultation={consultation} />}
                    action={
                      <RegisterButton
                        consultation={consultation}
                        onRegister={handleRegister}
                      />
                    }
                    onOpen={setOpenId}
                  />
                ))}
              </div>
            </>
          ) : (
            <EmptyState
              icon={<SearchIcon />}
              title="Netika atrasta neviena konsultācija"
              text="Mēģiniet mainīt kursu vai filtru."
            />
          )}
        </>
      )}

      {opened && (
        <ConsultationDetails
          consultation={opened}
          action={
            <RegisterButton consultation={opened} onRegister={handleRegister} />
          }
          onClose={() => setOpenId(null)}
        />
      )}
    </>
  );
}
