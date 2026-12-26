// "2026-12-02" -> "Trešd., 2. dec. 2026" (as in the PPA mockups)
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

export function formatDate(text) {
  // without "Z": read as local time and written as local time, so no shift
  const date = new Date(`${text}T00:00`);
  return `${weekdays[date.getDay()]}, ${date.getDate()}. ${months[date.getMonth()]} ${date.getFullYear()}`;
}
