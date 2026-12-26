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
      consultationDate: new Date(`${data.date}T00:00:00Z`),
      startTime: new Date(`1970-01-01T${data.startTime}:00Z`),
      endTime: new Date(`1970-01-01T${data.endTime}:00Z`),
      location: data.location,
      maxParticipants: data.maxParticipants,
      comment: data.comment || null,
    },
    include,
  });

  res.status(201).json(toClient(consultation));
});
