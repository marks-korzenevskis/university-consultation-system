// Input checks for a one-time consultation (PPS 3.1.6, PPA 5.6).
const text = (value) => (typeof value === "string" ? value.trim() : "");
const isPositiveInt = (value) => Number.isInteger(value) && value > 0;

const MAX_PARTICIPANTS = 1000;
const TIME_FORMAT = /^([01]\d|2[0-3]):[0-5]\d$/; // 00:00 - 23:59

// "2026-02-31" has the right shape but is not a real day
function isRealDate(value) {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

export function validateConsultation(body, now = new Date()) {
  const data = {
    courseId: body.courseId,
    date: text(body.date), // "2027-01-15", as <input type="date"> sends it
    startTime: text(body.startTime), // "14:00"
    endTime: text(body.endTime),
    location: text(body.location),
    maxParticipants: body.maxParticipants,
    comment: text(body.comment),
  };
  const errors = {}; // field name -> message, so the form can mark the field

  if (!isPositiveInt(data.courseId)) errors.courseId = "Izvēlieties kursu";

  if (!data.date) errors.date = "Aizpildiet šo lauku";
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date) || !isRealDate(data.date))
    errors.date = "Nederīgs datums";

  for (const field of ["startTime", "endTime"]) {
    if (!data[field]) errors[field] = "Aizpildiet šo lauku";
    else if (!TIME_FORMAT.test(data[field])) errors[field] = "Nederīgs laiks";
  }
  // "HH:MM" strings can be compared as text
  if (!errors.startTime && !errors.endTime && data.endTime <= data.startTime)
    errors.endTime = "Jābūt vēlākam par sākuma laiku";

  // the consultation must start in the future (D-008)
  if (!errors.date && !errors.startTime) {
    // without "Z" the string is read as local time
    if (new Date(`${data.date}T${data.startTime}`) <= now) {
      const today = new Date(`${data.date}T23:59`) > now;
      if (today) errors.startTime = "Šis laiks jau ir pagājis";
      else errors.date = "Datums nevar būt pagātnē";
    }
  }

  if (!data.location) errors.location = "Aizpildiet šo lauku";
  else if (data.location.length > 255)
    errors.location = "Ne vairāk kā 255 simboli";

  if (
    !isPositiveInt(data.maxParticipants) ||
    data.maxParticipants > MAX_PARTICIPANTS
  )
    errors.maxParticipants = `Skaitlim jābūt no 1 līdz ${MAX_PARTICIPANTS}`;

  // the database cannot store the \0 character
  for (const field of ["location", "comment"]) {
    if (data[field].includes("\0"))
      errors[field] = "Lauks satur neatļautus simbolus";
  }

  return { data, errors };
}
