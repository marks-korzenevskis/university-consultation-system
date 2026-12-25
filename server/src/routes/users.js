import bcrypt from "bcrypt";
import { Router } from "express";
import { notStartedYet } from "../dates.js";
import { prisma } from "../db.js";
import { validateUser } from "../validateUser.js";

export const usersRouter = Router();

// What the client may see: never the password hash
const userFields = {
  id: true,
  username: true,
  firstName: true,
  lastName: true,
  role: true,
  isDeleted: true,
};

// List of student and teacher accounts (admins are not shown, PPA 5.9.1)
usersRouter.get("/", async (req, res) => {
  const users = await prisma.user.findMany({
    where: { role: { in: ["student", "teacher"] } },
    select: userFields,
    orderBy: { id: "desc" },
  });
  res.json(users);
});

// Create a student or teacher account (PPS 3.1.9, PPA 5.9)
usersRouter.post("/", async (req, res) => {
  const { data, errors } = validateUser(req.body ?? {});

  if (Object.keys(errors).length === 0) {
    Object.assign(errors, await checkDatabase(data));
  }
  if (Object.keys(errors).length > 0) {
    return res
      .status(400)
      .json({ message: "Pārbaudiet ievadītos datus", errors });
  }

  const { role, username, firstName, lastName, password } = data;

  // Nested create: Prisma saves both tables in one transaction
  const user = await prisma.user.create({
    data: {
      role,
      username,
      firstName,
      lastName,
      passwordHash: await bcrypt.hash(password, 10),
      ...(role === "student"
        ? {
            student: {
              create: {
                studyProgramId: data.studyProgramId,
                studyYear: data.studyYear,
              },
            },
          }
        : {
            teacherCourses: {
              create: data.courseIds.map((courseId) => ({ courseId })),
            },
          }),
    },
    select: userFields,
  });

  res.status(201).json(user);
});

// One account with everything the edit form needs
usersRouter.get("/:id", async (req, res) => {
  const user = await findUser(req.params.id);
  if (!user) return res.status(404).json({ message: "Lietotājs nav atrasts" });

  res.json({
    id: user.id,
    username: user.username,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
    studyProgramId: user.student?.studyProgramId,
    studyYear: user.student?.studyYear,
    courseIds: user.teacherCourses.map((item) => item.courseId),
  });
});

// Edit a student or teacher account (PPS 3.1.10, PPA 5.10)
usersRouter.put("/:id", async (req, res) => {
  const user = await findUser(req.params.id);
  if (!user) return res.status(404).json({ message: "Lietotājs nav atrasts" });
  if (user.isDeleted) {
    return res.status(409).json({ message: "Dzēstu kontu nevar labot" });
  }

  // the role cannot be changed, so it is taken from the database
  const body = { ...req.body, role: user.role };
  const { data, errors } = validateUser(body, { isNew: false });

  if (Object.keys(errors).length === 0) {
    Object.assign(errors, await checkDatabase(data, user.id));
  }
  if (Object.keys(errors).length > 0) {
    return res
      .status(400)
      .json({ message: "Pārbaudiet ievadītos datus", errors });
  }

  const { username, firstName, lastName, password } = data;

  const updated = await prisma.user.update({
    where: { id: user.id },
    data: {
      username,
      firstName,
      lastName,
      // the hash is replaced only if a new password was typed
      ...(password && { passwordHash: await bcrypt.hash(password, 10) }),
      ...(user.role === "student"
        ? {
            student: {
              update: {
                studyProgramId: data.studyProgramId,
                studyYear: data.studyYear,
              },
            },
          }
        : {
            // replace the whole set of courses
            teacherCourses: {
              deleteMany: {},
              create: data.courseIds.map((courseId) => ({ courseId })),
            },
          }),
    },
    select: userFields,
  });

  res.json(updated);
});

// Delete = deactivate and anonymize (PPS 3.1.11, PPA 5.11), D-007
usersRouter.delete("/:id", async (req, res) => {
  const user = await findUser(req.params.id);
  if (!user) return res.status(404).json({ message: "Lietotājs nav atrasts" });
  if (user.isDeleted) {
    return res.status(409).json({ message: "Konts jau ir dzēsts" });
  }

  const upcoming = notStartedYet();

  // All or nothing: if one step fails, the database stays unchanged
  await prisma.$transaction([
    // reservations of this student, or for this teacher's consultations
    prisma.reservation.updateMany({
      where: {
        status: "active",
        consultation: upcoming,
        OR: [
          { student: { userId: user.id } },
          { consultation: { teacherId: user.id } },
        ],
      },
      data: { status: "cancelled" },
    }),
    // for a student the next two match nothing
    prisma.consultation.updateMany({
      where: { teacherId: user.id, status: "active", ...upcoming },
      data: { status: "cancelled" },
    }),
    prisma.consultationSchedule.updateMany({
      where: { teacherId: user.id, status: "active" },
      data: { status: "cancelled" },
    }),
    // the row stays, so history keeps its links
    prisma.user.update({
      where: { id: user.id },
      data: {
        isDeleted: true,
        deletedAt: new Date(),
        username: null,
        passwordHash: null,
        firstName: null,
        lastName: null,
      },
    }),
  ]);

  res.json({ message: "Konts dzēsts" });
});

// A student or teacher by the id from the URL, or null
function findUser(id) {
  if (!/^\d{1,9}$/.test(id)) return null;
  return prisma.user.findFirst({
    where: { id: Number(id), role: { in: ["student", "teacher"] } },
    include: { student: true, teacherCourses: true },
  });
}

// Checks that need the database: free username, existing program and courses
// ownId: the account being edited, its own username is not "taken"
async function checkDatabase(data, ownId) {
  const { role, username, studyProgramId, courseIds } = data;
  const errors = {};

  const taken = await prisma.user.findFirst({
    where: {
      username: { equals: username, mode: "insensitive" },
      id: { not: ownId },
    },
  });
  if (taken) {
    errors.username = "Šāds lietotājvārds jau tiek izmantots";
  }

  if (role === "student") {
    const where = { id: studyProgramId };
    if (!(await prisma.studyProgram.findUnique({ where }))) {
      errors.studyProgramId = "Šāda studiju programma neeksistē";
    }
  } else {
    const where = { id: { in: courseIds } };
    if ((await prisma.course.count({ where })) !== courseIds.length) {
      errors.courseIds = "Izvēlēts neeksistējošs kurss";
    }
  }

  return errors;
}
