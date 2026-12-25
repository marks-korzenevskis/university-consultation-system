import bcrypt from "bcrypt";
import { Router } from "express";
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
    orderBy: { id: "asc" },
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

// Checks that need the database: free username, existing program and courses
async function checkDatabase({ role, username, studyProgramId, courseIds }) {
  const errors = {};

  const taken = await prisma.user.findFirst({
    where: { username: { equals: username, mode: "insensitive" } },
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
