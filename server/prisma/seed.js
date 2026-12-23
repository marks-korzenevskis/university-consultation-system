// Demo data. Safe to run many times: upsert creates a row only if it is missing.
import bcrypt from "bcrypt";
import { prisma } from "../src/db.js";

const password = process.env.SEED_PASSWORD;
if (!password) throw new Error("SEED_PASSWORD is missing in .env");

const upsertProgram = (name) =>
  prisma.studyProgram.upsert({ where: { name }, update: {}, create: { name } });

const upsertCourse = (name) =>
  prisma.course.upsert({ where: { name }, update: {}, create: { name } });

async function main() {
  const passwordHash = await bcrypt.hash(password, 10);

  const upsertUser = (username, firstName, lastName, role, extra = {}) =>
    prisma.user.upsert({
      where: { username },
      update: {},
      create: { username, firstName, lastName, role, passwordHash, ...extra },
    });

  // Study programs and courses (the app has no screens to manage them)
  const it = await upsertProgram("Informācijas tehnoloģijas");
  const cs = await upsertProgram("Datorsistēmas");

  const web = await upsertCourse("Web programmēšana");
  const algorithms = await upsertCourse("Algoritmi un datu struktūras");
  const databases = await upsertCourse("Datubāzes");
  const networks = await upsertCourse("Datoru tīkli");

  // Which course is taught in which program and study year
  const programCourses = [
    [it, web, 3],
    [it, databases, 3],
    [it, algorithms, 2],
    [cs, networks, 3],
    [cs, algorithms, 2],
  ];
  for (const [program, course, studyYear] of programCourses) {
    await prisma.programCourse.upsert({
      where: {
        studyProgramId_courseId: {
          studyProgramId: program.id,
          courseId: course.id,
        },
      },
      update: {},
      create: { studyProgramId: program.id, courseId: course.id, studyYear },
    });
  }

  // Users
  await upsertUser("admin", "Sistēmas", "Administrators", "admin");

  const ilze = await upsertUser("ilze.kalnina", "Ilze", "Kalniņa", "teacher");
  const peteris = await upsertUser(
    "peteris.ozols",
    "Pēteris",
    "Ozols",
    "teacher",
  );

  const teacherCourses = [
    [ilze, web],
    [ilze, databases],
    [peteris, algorithms],
    [peteris, networks],
  ];
  for (const [teacher, course] of teacherCourses) {
    await prisma.teacherCourse.upsert({
      where: { userId_courseId: { userId: teacher.id, courseId: course.id } },
      update: {},
      create: { userId: teacher.id, courseId: course.id },
    });
  }

  // Students: nested create also inserts the row in the "students" table
  await upsertUser("janis.berzins", "Jānis", "Bērziņš", "student", {
    student: { create: { studyProgramId: it.id, studyYear: 3 } },
  });
  await upsertUser("anna.liepa", "Anna", "Liepa", "student", {
    student: { create: { studyProgramId: cs.id, studyYear: 2 } },
  });

  console.log("Seed completed");
}

await main().finally(() => prisma.$disconnect());
