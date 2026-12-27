const weekdays = [
  "Svētd.",
  "Pirmd.",
  "Otrd.",
  "Trešd.",
  "Ceturtd.",
  "Piektd.",
  "Sestd.",
];
const months = [
  "janv.",
  "febr.",
  "marts",
  "apr.",
  "maijs",
  "jūn.",
  "jūl.",
  "aug.",
  "sept.",
  "okt.",
  "nov.",
  "dec.",
];

// without "Z": read as local time and written as local time, so no shift
const toDate = (text) => new Date(`${text}T00:00`);

// "2026-12-02" -> "2. dec. 2026"
export function formatShortDate(text) {
  const date = toDate(text);
  return `${date.getDate()}. ${months[date.getMonth()]} ${date.getFullYear()}`;
}

// "2026-12-02" -> "Trešd., 2. dec. 2026" (as in the PPA mockups)
export function formatDate(text) {
  return `${weekdays[toDate(text).getDay()]}, ${formatShortDate(text)}`;
}
