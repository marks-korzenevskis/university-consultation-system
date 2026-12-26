import { Router } from "express";
import { notStartedYet } from "../dates.js";
import { prisma } from "../db.js";
import { validateConsultation } from "../validateConsultation.js";

// The logged in teacher's own consultations. The teacher id always comes
// from req.user (the session), never from the client.
export const myConsultationsRouter = Router();

// What we read from the database for one consultation
const include = {
  course: true,
  _count: { select: { reservations: { where: { status: "active" } } } },
};

// The database stores date and time as Date objects, the client wants text
function toClient(item) {
  return {
    id: item.id,
    scheduleId: item.scheduleId, // null = one-time consultation
    courseId: item.courseId,
    courseName: item.course.name,
    date: item.consultationDate.toISOString().slice(0, 10), // "2027-01-15"
    startTime: item.startTime.toISOString().slice(11, 16), // "14:00"
    endTime: item.endTime.toISOString().slice(11, 16),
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

  // the teacher may use only their own courses
  if (!errors.courseId) {
    const own = await prisma.teacherCourse.findFirst({
      where: { userId: req.user.id, courseId: data.courseId },
    });
    if (!own) errors.courseId = "Šis kurss jums nav piešķirts";
  }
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

  // both or neither: a cancelled consultation has no active reservations
  await prisma.$transaction([
    prisma.reservation.updateMany({
      where: { consultationId: consultation.id, status: "active" },
      data: { status: "cancelled" },
    }),
    prisma.consultation.update({
      where: { id: consultation.id },
      data: { status: "cancelled" },
    }),
  ]);

  res.status(204).end();
});
