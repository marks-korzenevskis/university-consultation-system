import { formatDate } from "../formatDate.js";
import { CalendarIcon, ClockIcon, PinIcon, UsersIcon } from "./icons.jsx";
import "./ConsultationCard.css";

// One consultation in a list (PPA Fig. 17)
export default function ConsultationCard({ consultation }) {
  const { courseName, date, startTime, endTime, location, comment } =
    consultation;

  return (
    <article className="consultation">
      <div className="consultation__main">
        <h2 className="consultation__course">{courseName}</h2>
        <ul className="consultation__details">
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
          <li title="Pieteikušies / maksimālais skaits">
            <UsersIcon />
            {consultation.participants} / {consultation.maxParticipants}
          </li>
        </ul>
        {comment && <p className="consultation__comment">{comment}</p>}
      </div>
      <span className="badge badge--single">Vienreizēja</span>
    </article>
  );
}
