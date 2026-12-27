// Input checks for consultations and schedules (PPS 3.1.6, PPA 5.6).
const text = (value) => (typeof value === "string" ? value.trim() : "");
const isPositiveInt = (value) => Number.isInteger(value) && value > 0;

const MAX_PARTICIPANTS = 1000;
const MAX_SCHEDULE_MONTHS = 6; // "half a year" (PPS 3.1.6)
const TIME_FORMAT = /^([01]\d|2[0-3]):[0-5]\d$/; // 00:00 - 23:59

// "2026-02-31" has the right shape but is not a real day
function isRealDate(value) {
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

function checkDate(data, errors, field) {
  const value = data[field];
  if (!value) errors[field] = "Aizpildiet šo lauku";
  else if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || !isRealDate(value))
    errors[field] = "Nederīgs datums";
}

// without "Z" the string is read as local time
export const startsInFuture = (date, time, now) =>
  new Date(`${date}T${time}`) > now;
const isPastDay = (date, now) => new Date(`${date}T23:59`) < now;

// The fields a one-time consultation and a schedule have in common
function checkCommon(body) {
  const data = {
    courseId: body.courseId,
    startTime: text(body.startTime), // "14:00"
    endTime: text(body.endTime),
    location: text(body.location),
    maxParticipants: body.maxParticipants,
    comment: text(body.comment),
  };
  const errors = {}; // field name -> message, so the form can mark the field

  if (!isPositiveInt(data.courseId)) errors.courseId = "Izvēlieties kursu";

  for (const field of ["startTime", "endTime"]) {
    if (!data[field]) errors[field] = "Aizpildiet šo lauku";
    else if (!TIME_FORMAT.test(data[field])) errors[field] = "Nederīgs laiks";
  }
  // "HH:MM" strings can be compared as text
  if (!errors.startTime && !errors.endTime && data.endTime <= data.startTime)
    errors.endTime = "Jābūt vēlākam par sākuma laiku";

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

export function validateConsultation(body, now = new Date()) {
  const { data, errors } = checkCommon(body);
  data.date = text(body.date); // "2027-01-15", as <input type="date"> sends it
  checkDate(data, errors, "date");

  // the consultation must start in the future (D-008)
  if (!errors.date && !errors.startTime) {
    if (!startsInFuture(data.date, data.startTime, now)) {
      if (isPastDay(data.date, now)) errors.date = "Datums nevar būt pagātnē";
      else errors.startTime = "Šis laiks jau ir pagājis";
    }
  }

  return { data, errors };
}

// All dates of one weekday (1 = Monday ... 7 = Sunday) between two dates.
// Calculated in UTC, so summer time cannot move a day.
export function occurrenceDates(weekday, startDate, endDate) {
  const date = new Date(`${startDate}T00:00:00Z`);
  const last = new Date(`${endDate}T00:00:00Z`);

  // getUTCDay: Sunday is 0, so "|| 7" makes it 7
  const startDay = date.getUTCDay() || 7;
  // move forward to the first wanted weekday
  date.setUTCDate(date.getUTCDate() + ((weekday - startDay + 7) % 7));

  const dates = [];
  while (date <= last) {
    dates.push(date.toISOString().slice(0, 10));
    date.setUTCDate(date.getUTCDate() + 7);
  }
  return dates;
}

// savedStartDate: when editing, the start date of a running schedule may be
// in the past, as long as it is not changed
export function validateSchedule(body, now = new Date(), savedStartDate) {
  const { data, errors } = checkCommon(body);
  data.weekday = body.weekday;
  data.startDate = text(body.startDate);
  data.endDate = text(body.endDate);
  let dates = []; // the consultations to create

  if (!isPositiveInt(data.weekday) || data.weekday > 7)
    errors.weekday = "Izvēlieties nedēļas dienu";

  checkDate(data, errors, "startDate");
  checkDate(data, errors, "endDate");

  if (
    !errors.startDate &&
    data.startDate !== savedStartDate &&
    isPastDay(data.startDate, now)
  )
    errors.startDate = "Datums nevar būt pagātnē";

  if (!errors.startDate && !errors.endDate) {
    const limit = new Date(`${data.startDate}T00:00:00Z`);
    limit.setUTCMonth(limit.getUTCMonth() + MAX_SCHEDULE_MONTHS);

    // "YYYY-MM-DD" strings can also be compared as text
    if (data.endDate <= data.startDate)
      errors.endDate = "Jābūt vēlākam par sākuma datumu";
    else if (data.endDate > limit.toISOString().slice(0, 10))
      errors.endDate = `Periods nedrīkst pārsniegt ${MAX_SCHEDULE_MONTHS} mēnešus`;
    else if (!errors.weekday && !errors.startTime) {
      // today's consultation is skipped if its time has passed
      dates = occurrenceDates(
        data.weekday,
        data.startDate,
        data.endDate,
      ).filter((date) => startsInFuture(date, data.startTime, now));
      if (dates.length === 0)
        errors.endDate = "Šajā periodā nav nevienas konsultācijas";
    }
  }

  return { data, errors, dates };
}
