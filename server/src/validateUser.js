// Input checks for a new or edited account (PPA 5.9, 5.10).
// Never trust what the client sends.
const text = (value) => (typeof value === "string" ? value.trim() : "");
const isPositiveInt = (value) =>
  Number.isInteger(value) && value > 0 && value <= 32767;

const MAX_STUDY_YEAR = 6;

export function validateUser(body, { isNew = true } = {}) {
  const data = {
    role: body.role,
    username: text(body.username),
    firstName: text(body.firstName),
    lastName: text(body.lastName),
    // not trimmed: spaces are part of a password
    password: typeof body.password === "string" ? body.password : "",
    studyProgramId: body.studyProgramId,
    studyYear: body.studyYear,
    courseIds: Array.isArray(body.courseIds)
      ? [...new Set(body.courseIds)]
      : [],
  };
  const errors = {}; // field name -> message, so the form can mark the field

  // required text field with the column size from the database
  function check(field, max) {
    if (!data[field]) errors[field] = "Aizpildiet šo lauku";
    else if (data[field].length > max)
      errors[field] = `Ne vairāk kā ${max} simboli`;
  }

  check("username", 50);
  check("firstName", 100);
  check("lastName", 100);
  // control characters (for example \0) would crash the database query
  for (const field of ["firstName", "lastName"]) {
    if (/\p{Cc}/u.test(data[field]))
      errors[field] = "Lauks satur neatļautus simbolus";
  }
  if (data.username && !/^[a-zA-Z0-9._-]+$/.test(data.username))
    errors.username =
      "Atļauti tikai burti a-z (bez garumzīmēm), cipari un . _ -";

  // when editing, an empty password means "keep the old one" (PPA 5.10)
  if (isNew || data.password) {
    if (!data.password.trim()) errors.password = "Aizpildiet šo lauku";
    // bcrypt reads only 72 bytes, a letter like "ā" takes 2 bytes
    else if (Buffer.byteLength(data.password) > 72)
      errors.password = "Parole ir pārāk gara";
  }

  if (data.role === "student") {
    if (!isPositiveInt(data.studyProgramId))
      errors.studyProgramId = "Izvēlieties derīgu studiju programmu";
    if (!isPositiveInt(data.studyYear) || data.studyYear > MAX_STUDY_YEAR)
      errors.studyYear = `Studiju gadam jābūt no 1 līdz ${MAX_STUDY_YEAR}`;
  } else if (data.role === "teacher") {
    if (data.courseIds.length === 0)
      errors.courseIds = "Izvēlieties vismaz vienu kursu";
    else if (!data.courseIds.every(isPositiveInt)) {
      errors.courseIds = "Izvēlieties derīgus kursus";
    }
  } else {
    // admin accounts cannot be created here (PPS 3.1.9)
    errors.role = "Izvēlieties derīgu lietotāja veidu";
  }

  return { data, errors };
}
