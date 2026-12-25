import { Router } from "express";
import { prisma } from "../db.js";

export const coursesRouter = Router();

// Choices for the teacher form (PPA 5.9)
coursesRouter.get("/", async (req, res) => {
  const courses = await prisma.course.findMany({
    orderBy: { name: "asc" },
  });
  res.json(courses);
});
