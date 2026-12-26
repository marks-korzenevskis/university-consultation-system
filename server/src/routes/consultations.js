import { Router } from "express";
import { notStartedYet } from "../dates.js";
import { prisma } from "../db.js";

// What a student sees: only consultations that match their studies
export const consultationsRouter = Router();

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
    include: {
      course: true,
      teacher: true,
      // the active reservations: their number, and is one of them mine?
      reservations: { where: { status: "active" } },
    },
    orderBy: [{ consultationDate: "asc" }, { startTime: "asc" }],
  });

  res.json({
    courses,
    consultations: consultations.map((item) => ({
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
      reserved: item.reservations.some((r) => r.studentId === student.id),
    })),
  });
});
