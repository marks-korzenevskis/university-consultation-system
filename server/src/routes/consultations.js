import { Router } from "express";
import { notStartedYet } from "../dates.js";
import { prisma } from "../db.js";

// What a student sees: only consultations that match their studies
export const consultationsRouter = Router();

const include = {
  course: true,
  teacher: true,
  // the active reservations: their number, and is one of them mine?
  reservations: { where: { status: "active" } },
};
const orderBy = [{ consultationDate: "asc" }, { startTime: "asc" }];

function toClient(item, studentId) {
  return {
    id: item.id,
    courseId: item.courseId,
    courseName: item.course.name,
    // only the name, never the whole user row
    teacherName: `${item.teacher.firstName} ${item.teacher.lastName}`,
    date: item.consultationDate.toISOString().slice(0, 10),
    startTime: item.startTime.toISOString().slice(11, 16),
    endTime: item.endTime.toISOString().slice(11, 16),
    location: item.location,
    comment: item.comment,
    maxParticipants: item.maxParticipants,
    participants: item.reservations.length,
    reserved: item.reservations.some((r) => r.studentId === studentId),
  };
}

// Courses of the student's study program and year (program_courses, PPA 5.2)
async function studentCourses(student) {
  return prisma.course.findMany({
    where: {
      programCourses: {
        some: {
          studyProgramId: student.studyProgramId,
          studyYear: student.studyYear,
        },
      },
    },
    orderBy: { name: "asc" },
  });
}

// Upcoming consultations and the courses for the filter (PPS 3.1.2, PPA 5.2)
consultationsRouter.get("/", async (req, res) => {
  const student = await prisma.student.findUnique({
    where: { userId: req.user.id },
  });
  const courses = await studentCourses(student);

  const consultations = await prisma.consultation.findMany({
    where: {
      status: "active",
      courseId: { in: courses.map((course) => course.id) },
      ...notStartedYet(),
    },
    include,
    orderBy,
  });

  res.json({
    courses,
    consultations: consultations.map((item) => toClient(item, student.id)),
  });
});

// Own active reservations of upcoming consultations (PPS 3.1.4, PPA 5.4)
consultationsRouter.get("/reserved", async (req, res) => {
  const student = await prisma.student.findUnique({
    where: { userId: req.user.id },
  });
  const consultations = await prisma.consultation.findMany({
    where: {
      status: "active",
      reservations: { some: { studentId: student.id, status: "active" } },
      ...notStartedYet(),
    },
    include,
    orderBy,
  });
  res.json(consultations.map((item) => toClient(item, student.id)));
});

// Register for a consultation (PPS 3.1.3, PPA 5.3)
consultationsRouter.post("/:id/reservation", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    return res.status(404).json({ message: "Konsultācija nav atrasta" });
  }

  const student = await prisma.student.findUnique({
    where: { userId: req.user.id },
  });
  const courses = await studentCourses(student);

  // all checks and the insert happen in one transaction
  const error = await prisma.$transaction(async (tx) => {
    // lock the row: a second student waits here until we are done,
    // so two people cannot both take the last place
    await tx.$queryRaw`
      SELECT 1 FROM consultations WHERE id_consultations = ${id} FOR UPDATE`;

    const consultation = await tx.consultation.findFirst({
      where: {
        id,
        status: "active",
        courseId: { in: courses.map((course) => course.id) },
        ...notStartedYet(),
      },
      include: { reservations: { where: { status: "active" } } },
    });

    if (!consultation) {
      return { status: 404, message: "Konsultācija nav atrasta" };
    }
    if (consultation.reservations.some((r) => r.studentId === student.id)) {
      return { status: 409, message: "Tu jau esi pieteicies" };
    }
    if (consultation.reservations.length >= consultation.maxParticipants) {
      return { status: 409, message: "Konsultācijai vairs nav brīvu vietu." };
    }

    // a cancelled reservation is activated again, otherwise a new one is made
    await tx.reservation.upsert({
      where: {
        studentId_consultationId: {
          studentId: student.id,
          consultationId: id,
        },
      },
      update: { status: "active" },
      create: { studentId: student.id, consultationId: id },
    });
    return null;
  });

  if (error) {
    return res.status(error.status).json({ message: error.message });
  }
  res.status(201).end();
});

// Cancel own reservation (PPS 3.1.5, PPA 5.5)
consultationsRouter.delete("/:id/reservation", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
    return res.status(404).json({ message: "Pieteikums nav atrasts" });
  }

  // one query: it must be mine, active, and the consultation not yet started.
  // The row is not deleted, so the student can register again (PPA 5.3).
  const { count } = await prisma.reservation.updateMany({
    where: {
      consultationId: id,
      status: "active",
      student: { userId: req.user.id },
      consultation: { status: "active", ...notStartedYet() },
    },
    data: { status: "cancelled" },
  });

  if (count === 0) {
    return res.status(404).json({ message: "Pieteikums nav atrasts" });
  }
  res.status(204).end();
});
