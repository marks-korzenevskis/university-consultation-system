import { useState } from "react";
import { formatDate, formatShortDate } from "../formatDate.js";
import Collapse from "./Collapse.jsx";
import {
  CalendarIcon,
  ChevronIcon,
  ClockIcon,
  PencilIcon,
  PinIcon,
  RepeatIcon,
  TrashIcon,
  UsersIcon,
} from "./icons.jsx";
import "./ConsultationCard.css"; // shared header and button styles
import "./ScheduleCard.css";

// index 0 = Monday, the database has 1 = Monday
const everyWeekday = [
  "Katru pirmdienu",
  "Katru otrdienu",
  "Katru trešdienu",
  "Katru ceturtdienu",
  "Katru piektdienu",
  "Katru sestdienu",
  "Katru svētdienu",
];

const shown = 3; // dates visible before "Rādīt visas"

// A regular consultation: the schedule and its upcoming dates (PPA Fig. 17)
export default function ScheduleCard({
  consultations,
  onEdit,
  onCancel, // one date
  onEditSchedule, // the whole schedule
  onCancelSchedule, // the whole schedule
}) {
  const [open, setOpen] = useState(true); // is the list of dates visible?
  const [showAll, setShowAll] = useState(false);
  // all dates of one schedule carry the same course and schedule data
  const { courseName, schedule } = consultations[0];
  const first = consultations.slice(0, shown);
  const rest = consultations.slice(shown);

  // one row of the list
  const renderDate = (item) => (
    <li key={item.id} className="schedule__date">
      <span>
        <CalendarIcon />
        {formatDate(item.date)}
      </span>
      <span>
        <ClockIcon />
        {item.startTime} – {item.endTime}
      </span>
      <span>
        <PinIcon />
        {item.location}
      </span>
      <span title="Pieteikušies / maksimālais skaits">
        <UsersIcon />
        {item.participants} / {item.maxParticipants}
      </span>
      <div className="consultation__actions">
        <button
          type="button"
          className="button button--outline button--icon"
          onClick={() => onEdit(item)}
        >
          <PencilIcon />
          Rediģēt
        </button>
        <button
          type="button"
          className="button button--outline button--icon consultation__cancel"
          onClick={() => onCancel(item)}
        >
          <TrashIcon />
          Atcelt
        </button>
      </div>
    </li>
  );

  return (
    <article className="schedule">
      <div className="schedule__header">
        <div className="consultation__main">
          <h2 className="consultation__course">{courseName}</h2>
          <ul className="consultation__details">
            <li>
              <RepeatIcon />
              {everyWeekday[schedule.weekday - 1]}
            </li>
            <li>
              <ClockIcon />
              {schedule.startTime} – {schedule.endTime}
            </li>
            <li>
              <PinIcon />
              {schedule.location}
            </li>
            <li>
              <CalendarIcon />
              {formatShortDate(schedule.startDate)} -{" "}
              {formatShortDate(schedule.endDate)}
            </li>
            <li title="Maksimālais dalībnieku skaits">
              <UsersIcon />
              {schedule.maxParticipants}
            </li>
          </ul>
          {schedule.comment && (
            <p className="consultation__comment">{schedule.comment}</p>
          )}
        </div>
        <div className="schedule__corner">
          <span className="badge badge--regular">Regulāra</span>
          <button
            type="button"
            className="schedule__toggle"
            aria-expanded={open}
            aria-label="Konsultāciju norises"
            onClick={() => setOpen(!open)}
          >
            <ChevronIcon />
          </button>
        </div>
      </div>

      <Collapse open={open}>
        <div className="schedule__dates">
          <h3>Konsultāciju norises ({consultations.length})</h3>
          <ul>{first.map(renderDate)}</ul>
          {rest.length > 0 && (
            <Collapse open={showAll}>
              <ul>{rest.map(renderDate)}</ul>
            </Collapse>
          )}
          {rest.length > 0 && (
            <button
              type="button"
              className="schedule__more"
              onClick={() => setShowAll(!showAll)}
            >
              {showAll
                ? "Rādīt mazāk"
                : `Rādīt visas norises (${consultations.length})`}
            </button>
          )}
        </div>
        <div className="schedule__footer">
          <button
            type="button"
            className="button button--outline button--icon"
            onClick={() => onEditSchedule(consultations)}
          >
            <CalendarIcon />
            Rediģēt grafiku
          </button>
          <button
            type="button"
            className="button button--outline button--icon consultation__cancel"
            onClick={() => onCancelSchedule(consultations)}
          >
            <TrashIcon />
            Atcelt grafiku
          </button>
        </div>
      </Collapse>
    </article>
  );
}
