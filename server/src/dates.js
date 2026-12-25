// Prisma filter: consultations that have not started yet.
// The database keeps local date and time separately, without a time zone.
export function notStartedYet(now = new Date()) {
  const date = new Date(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()),
  );
  const time = new Date(Date.UTC(1970, 0, 1, now.getHours(), now.getMinutes()));

  return {
    OR: [
      { consultationDate: { gt: date } },
      { consultationDate: date, startTime: { gt: time } },
    ],
  };
}
