import { formatDate } from "../formatDate.js";
import {
  CalendarIcon,
  ClockIcon,
  PinIcon,
  UserIcon,
  UsersIcon,
} from "./icons.jsx";
import Modal from "./Modal.jsx";
import RegisterButton from "./RegisterButton.jsx";
import SeatsBadge from "./SeatsBadge.jsx";
import "./ConsultationDetails.css";

// Everything about one consultation (PPA Fig. 7)
export default function ConsultationDetails({
  consultation,
  onRegister,
  onClose,
}) {
  const rows = [
    { label: "Pasniedzējs", value: consultation.teacherName, Icon: UserIcon },
    {
      label: "Datums",
      value: formatDate(consultation.date),
      Icon: CalendarIcon,
    },
    {
      label: "Laiks",
      value: `${consultation.startTime} – ${consultation.endTime}`,
      Icon: ClockIcon,
    },
    { label: "Norises vieta", value: consultation.location, Icon: PinIcon },
    {
      label: "Dalībnieki",
      value: `${consultation.participants} / ${consultation.maxParticipants}`,
      Icon: UsersIcon,
    },
  ];

  return (
    <Modal title="Konsultācijas informācija" onClose={onClose}>
      <div className="details__header">
        <h3>{consultation.courseName}</h3>
        <SeatsBadge consultation={consultation} />
      </div>

      {/* dl: a list of name and value pairs */}
      <dl className="details__list">
        {rows.map(({ label, value, Icon }) => (
          <div key={label} className="details__row">
            <span className="details__icon">
              <Icon />
            </span>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      {consultation.comment && (
        <>
          <h4 className="details__heading">Pasniedzēja komentārs</h4>
          <p className="details__comment">{consultation.comment}</p>
        </>
      )}

      <div className="modal__actions">
        <button
          type="button"
          className="button button--outline"
          onClick={onClose}
        >
          Aizvērt
        </button>
        <RegisterButton consultation={consultation} onRegister={onRegister} />
      </div>
    </Modal>
  );
}
