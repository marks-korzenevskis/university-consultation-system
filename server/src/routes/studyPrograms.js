import { Router } from "express";
import { prisma } from "../db.js";

export const studyProgramsRouter = Router();

// Choices for the student form (PPA 5.9)
studyProgramsRouter.get("/", async (req, res) => {
  const programs = await prisma.studyProgram.findMany({
    orderBy: { name: "asc" },
  });
  res.json(programs);
});
