import { pluralize } from "../pluralize.js";

// Free places of a consultation, used in the card and in the details window
export default function SeatsBadge({ consultation }) {
  const free = consultation.maxParticipants - consultation.participants;

  if (free <= 0) {
    return <span className="badge badge--inactive">Nav brīvu vietu</span>;
  }
  return (
    <span className="badge badge--active">
      {pluralize(free, "Pieejama", "Pieejamas")} {free}{" "}
      {pluralize(free, "vieta", "vietas")}
    </span>
  );
}
