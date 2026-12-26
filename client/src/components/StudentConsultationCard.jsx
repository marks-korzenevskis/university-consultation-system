import { formatDate } from "../formatDate.js";
import { pluralize } from "../pluralize.js";
import { CalendarIcon, ClockIcon, PinIcon, UserIcon } from "./icons.jsx";
import "./StudentConsultationCard.css";

// One consultation as a student sees it (PPA Fig. 6)
export default function StudentConsultationCard({ consultation }) {
  const { courseName, teacherName, date, startTime, endTime, location } =
    consultation;
  const free = consultation.maxParticipants - consultation.participants;

  return (
    <article className="student-consultation">
      <h2 className="student-consultation__course">{courseName}</h2>
      {free > 0 ? (
        <span className="badge badge--active">
          {pluralize(free, "Pieejama", "Pieejamas")} {free}{" "}
          {pluralize(free, "vieta", "vietas")}
        </span>
      ) : (
        <span className="badge badge--inactive">Nav brīvu vietu</span>
      )}
      <ul className="student-consultation__details">
        <li>
          <UserIcon />
          {teacherName}
        </li>
        <li>
          <CalendarIcon />
          {formatDate(date)}
        </li>
        <li>
          <ClockIcon />
          {startTime} – {endTime}
        </li>
        <li>
          <PinIcon />
          {location}
        </li>
      </ul>
    </article>
  );
}
