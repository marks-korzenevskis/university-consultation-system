import { Router } from "express";
import { notStartedYet } from "../dates.js";
import { prisma } from "../db.js";
import { planScheduleUpdate } from "../planScheduleUpdate.js";
import {
  occurrenceDates,
  startsInFuture,
  validateConsultation,
  validateSchedule,
} from "../validateConsultation.js";

// The logged in teacher's own consultations. The teacher id always comes
// from req.user (the session), never from the client.
export const myConsultationsRouter = Router();

// What we read from the database for one consultation
const include = {
  course: true,
  schedule: true, // null for a one-time consultation
  _count: { select: { reservations: { where: { status: "active" } } } },
};

// The database stores date and time as Date objects, the client wants text
const toDate = (value) => value.toISOString().slice(0, 10); // "2027-01-15"
const toTime = (value) => value.toISOString().slice(11, 16); // "14:00"

// what the schedule card shows; the dates may differ after editing one of them
function toSchedule(schedule) {
  if (!schedule) return null;
  return {
    weekday: schedule.weekday, // 1 = Monday
    startDate: toDate(schedule.startDate),
    endDate: toDate(schedule.endDate),
    startTime: toTime(schedule.startTime),
    endTime: toTime(schedule.endTime),
    location: schedule.location,
    maxParticipants: schedule.maxParticipants,
    comment: schedule.comment,
  };
}

function toClient(item) {
  return {
    id: item.id,
    scheduleId: item.scheduleId, // null = one-time consultation
    courseId: item.courseId,
    courseName: item.course.name,
    schedule: toSchedule(item.schedule),
    date: toDate(item.consultationDate),
    startTime: toTime(item.startTime),
    endTime: toTime(item.endTime),
    location: item.location,
    maxParticipants: item.maxParticipants,
    participants: item._count.reservations,
    comment: item.comment,
  };
}

// The opposite direction: form text -> database values
function toDatabase(data) {
  return {
    consultationDate: new Date(`${data.date}T00:00:00Z`),
    startTime: new Date(`1970-01-01T${data.startTime}:00Z`),
    endTime: new Date(`1970-01-01T${data.endTime}:00Z`),
    location: data.location,
    maxParticipants: data.maxParticipants,
    comment: data.comment || null,
  };
}

// null if the id is wrong, the consultation is someone else's, cancelled
// or has already started
function findOwnUpcoming(idText, teacherId) {
  const id = Number(idText);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) return null;

  return prisma.consultation.findFirst({
    where: { id, teacherId, status: "active", ...notStartedYet() },
    include,
  });
}

// null if the id is wrong, the schedule is someone else's or cancelled
function findOwnSchedule(idText, teacherId) {
  const id = Number(idText);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) return null;

  return prisma.consultationSchedule.findFirst({
    where: { id, teacherId, status: "active" },
  });
}

// the teacher may use only their own courses
async function checkCourse(data, errors, teacherId) {
  if (errors.courseId) return;

  const own = await prisma.teacherCourse.findFirst({
    where: { userId: teacherId, courseId: data.courseId },
  });
  if (!own) errors.courseId = "Šis kurss jums nav piešķirts";
}

// The courses of this teacher, for the form (PPA 5.6.1)
myConsultationsRouter.get("/courses", async (req, res) => {
  const courses = await prisma.course.findMany({
    where: { teacherCourses: { some: { userId: req.user.id } } },
    orderBy: { name: "asc" },
  });
  res.json(courses);
});

// Upcoming consultations, the nearest first
myConsultationsRouter.get("/", async (req, res) => {
  const consultations = await prisma.consultation.findMany({
    where: { teacherId: req.user.id, status: "active", ...notStartedYet() },
    include,
    orderBy: [{ consultationDate: "asc" }, { startTime: "asc" }],
  });
  res.json(consultations.map(toClient));
});

// Create a one-time consultation (PPS 3.1.6, PPA 5.6)
myConsultationsRouter.post("/", async (req, res) => {
  const { data, errors } = validateConsultation(req.body ?? {});

  await checkCourse(data, errors, req.user.id);
  if (Object.keys(errors).length > 0) {
    return res
      .status(400)
      .json({ message: "Pārbaudiet ievadītos datus", errors });
  }

  const consultation = await prisma.consultation.create({
    data: {
      teacherId: req.user.id,
      courseId: data.courseId,
      ...toDatabase(data),
    },
    include,
  });

  res.status(201).json(toClient(consultation));
});

// Create a recurring schedule and all its consultations (PPA 5.6.2)
myConsultationsRouter.post("/schedules", async (req, res) => {
  const { data, errors, dates } = validateSchedule(req.body ?? {});
  await checkCourse(data, errors, req.user.id);
  if (Object.keys(errors).length > 0) {
    return res
      .status(400)
      .json({ message: "Pārbaudiet ievadītos datus", errors });
  }

  const owner = { teacherId: req.user.id, courseId: data.courseId };
  // one row per date, the same values as a one-time consultation
  const rows = dates.map((date) => ({
    ...owner,
    ...toDatabase({ ...data, date }),
  }));
  // the schedule has the same columns, only without a single date
  const common = { ...rows[0] };
  delete common.consultationDate;

  // a nested create is one transaction: everything is saved or nothing
  const schedule = await prisma.consultationSchedule.create({
    data: {
      ...common,
      weekday: data.weekday,
      startDate: new Date(`${data.startDate}T00:00:00Z`),
      endDate: new Date(`${data.endDate}T00:00:00Z`),
      consultations: { create: rows }, // schedule_id is filled in by Prisma
    },
    include: { course: true },
  });

  res.status(201).json({
    id: schedule.id,
    courseName: schedule.course.name,
    count: dates.length,
  });
});

// Edit an own upcoming consultation (PPS 3.1.7, PPA 5.7)
myConsultationsRouter.put("/:id", async (req, res) => {
  const consultation = await findOwnUpcoming(req.params.id, req.user.id);
  if (!consultation) {
    return res.status(404).json({ message: "Konsultācija nav atrasta" });
  }

  // the course cannot be changed (D-009), so it is taken from the database
  const body = { ...req.body, courseId: consultation.courseId };
  const { data, errors } = validateConsultation(body);

  // nobody who has signed up may lose their place
  const participants = consultation._count.reservations;
  if (!errors.maxParticipants && data.maxParticipants < participants) {
    errors.maxParticipants = `Jau pieteikušies: ${participants}`;
  }
  if (Object.keys(errors).length > 0) {
    return res
      .status(400)
      .json({ message: "Pārbaudiet ievadītos datus", errors });
  }

  const updated = await prisma.consultation.update({
    where: { id: consultation.id },
    data: toDatabase(data),
    include,
  });
  res.json(toClient(updated));
});

// Cancel an own upcoming consultation (PPS 3.1.8, PPA 5.8).
// The rows stay in the database, only the status changes.
myConsultationsRouter.delete("/:id", async (req, res) => {
  const consultation = await findOwnUpcoming(req.params.id, req.user.id);
  if (!consultation) {
    return res.status(404).json({ message: "Konsultācija nav atrasta" });
  }

  // both or neither: a cancelled consultation has no active reservations.
  // The consultation goes first: that locks its row, so a student who is
  // signing up right now (D-001) finishes before the reservations are read
  await prisma.$transaction([
    prisma.consultation.update({
      where: { id: consultation.id },
      data: { status: "cancelled" },
    }),
    prisma.reservation.updateMany({
      where: { consultationId: consultation.id, status: "active" },
      data: { status: "cancelled" },
    }),
  ]);

  res.status(204).end();
});

// Cancel a whole schedule (PPA 5.8): the schedule, its consultations that have
// not started yet and their reservations. Past consultations stay as they were.
myConsultationsRouter.delete("/schedules/:id", async (req, res) => {
  const schedule = await findOwnSchedule(req.params.id, req.user.id);
  if (!schedule) {
    return res.status(404).json({ message: "Grafiks nav atrasts" });
  }

  // one transaction: if any step fails, nothing is cancelled
  await prisma.$transaction(async (tx) => {
    await tx.consultationSchedule.update({
      where: { id: schedule.id },
      data: { status: "cancelled" },
    });
    // consultations before reservations, for the same reason as above
    const cancelled = await tx.consultation.updateManyAndReturn({
      where: { scheduleId: schedule.id, status: "active", ...notStartedYet() },
      data: { status: "cancelled" },
      select: { id: true },
    });
    await tx.reservation.updateMany({
      where: {
        consultationId: { in: cancelled.map((item) => item.id) },
        status: "active",
      },
      data: { status: "cancelled" },
    });
  });

  res.status(204).end();
});

// Edit a whole schedule (PPA 5.7). The schedule row and its consultations that
// have not started yet are changed together (D-012).
myConsultationsRouter.put("/schedules/:id", async (req, res) => {
  const schedule = await findOwnSchedule(req.params.id, req.user.id);
  if (!schedule) {
    return res.status(404).json({ message: "Grafiks nav atrasts" });
  }

  const now = new Date();
  // the course cannot be changed (D-009)
  const body = { ...req.body, courseId: schedule.courseId };
  const { data, errors } = validateSchedule(
    body,
    now,
    toDate(schedule.startDate),
  );
  const invalid = () =>
    res.status(400).json({ message: "Pārbaudiet ievadītos datus", errors });
  if (Object.keys(errors).length > 0) return invalid();

  await prisma.$transaction(async (tx) => {
    // lock the rows: nobody can sign up while we count and change (D-001)
    await tx.$queryRaw`
      SELECT 1 FROM consultations WHERE schedule_id = ${schedule.id} FOR UPDATE`;

    const consultations = await tx.consultation.findMany({
      where: { scheduleId: schedule.id },
      include,
      orderBy: [{ consultationDate: "asc" }, { startTime: "asc" }],
    });
    const rows = consultations.map((item) => {
      const date = toDate(item.consultationDate);
      return {
        id: item.id,
        date,
        active: item.status === "active",
        upcoming: startsInFuture(date, toTime(item.startTime), now),
        participants: item._count.reservations,
      };
    });

    // nobody who has signed up may lose their place
    const signedUp = Math.max(
      0,
      ...rows.filter((r) => r.active && r.upcoming).map((r) => r.participants),
    );
    if (data.maxParticipants < signedUp) {
      errors.maxParticipants = `Jau pieteikušies: ${signedUp}`;
      return; // nothing has been changed yet
    }

    const plan = planScheduleUpdate(
      rows,
      occurrenceDates(data.weekday, data.startDate, data.endDate),
      (date) => startsInFuture(date, data.startTime, now),
    );
    // the columns the schedule and its consultations have in common
    const common = toDatabase({ ...data, date: data.startDate });
    delete common.consultationDate;

    await tx.consultationSchedule.update({
      where: { id: schedule.id },
      data: {
        ...common,
        weekday: data.weekday,
        startDate: new Date(`${data.startDate}T00:00:00Z`),
        endDate: new Date(`${data.endDate}T00:00:00Z`),
      },
    });
    for (const { id, date } of plan.update) {
      await tx.consultation.update({
        where: { id },
        data: toDatabase({ ...data, date }),
      });
    }
    await tx.consultation.createMany({
      data: plan.create.map((date) => ({
        scheduleId: schedule.id,
        teacherId: schedule.teacherId,
        courseId: schedule.courseId,
        ...toDatabase({ ...data, date }),
      })),
    });
    await tx.consultation.updateMany({
      where: { id: { in: plan.cancel } },
      data: { status: "cancelled" },
    });
    await tx.reservation.updateMany({
      where: { consultationId: { in: plan.cancel }, status: "active" },
      data: { status: "cancelled" },
    });
  });

  if (Object.keys(errors).length > 0) return invalid();
  res.status(204).end();
});
