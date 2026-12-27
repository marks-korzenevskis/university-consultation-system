// What has to happen to the consultations of a schedule when it is edited
// (D-012). No database here, only dates, so it is easy to test.

// The Monday of the week, "YYYY-MM-DD". Dates of the same week give the same text.
export function weekOf(dateText) {
  const date = new Date(`${dateText}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() - ((date.getUTCDay() + 6) % 7));
  return date.toISOString().slice(0, 10);
}

// rows: all consultations of the schedule, sorted by date:
//       { id, date, active, upcoming }
// dates: every date of the new weekday inside the new period
// isFuture(date): would a consultation on this date still be ahead of us?
export function planScheduleUpdate(rows, dates, isFuture, oldDates) {
  const newDates = new Map(dates.map((date) => [weekOf(date), date]));
  const update = []; // { id, date }: moved within its week, stays signed up
  const cancel = []; // ids: their week is outside the new period
  const updatedWeeks = new Set();

  for (const row of rows) {
    if (!row.active || !row.upcoming) continue; // history stays as it is

    const week = weekOf(row.date);
    const date = newDates.get(week);
    if (!date) {
      cancel.push(row.id);
    } else if (isFuture(date) && !updatedWeeks.has(week)) {
      update.push({ id: row.id, date });
      updatedWeeks.add(week);
    }
    // otherwise unchanged: the new day of this week has already passed
  }

  // a week that has any row, also a cancelled one, gets no new consultation
  const takenWeeks = new Set(rows.map((row) => weekOf(row.date)));
  const create = dates.filter(
    (date) => isFuture(date) && !takenWeeks.has(weekOf(date)),
  );

  return { update, cancel, create };
}
