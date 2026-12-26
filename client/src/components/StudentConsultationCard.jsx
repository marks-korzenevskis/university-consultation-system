import { formatDate } from "../formatDate.js";
import { CalendarIcon, ClockIcon, PinIcon, UserIcon } from "./icons.jsx";
import RegisterButton from "./RegisterButton.jsx";
import SeatsBadge from "./SeatsBadge.jsx";
import "./StudentConsultationCard.css";

// One consultation as a student sees it (PPA Fig. 6)
export default function StudentConsultationCard({
  consultation,
  onRegister,
  onOpen,
}) {
  const { courseName, teacherName, date, startTime, endTime, location } =
    consultation;
  return (
    <article className="student-consultation">
      <h2 className="student-consultation__course">
        {/* a real button, so the card can also be opened with the keyboard */}
        <button
          type="button"
          className="student-consultation__open"
          onClick={() => onOpen(consultation.id)}
        >
          {courseName}
        </button>
      </h2>
      <SeatsBadge consultation={consultation} />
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
      <RegisterButton consultation={consultation} onRegister={onRegister} />
    </article>
  );
}
