import { Router } from "express";
import { prisma } from "../db.js";

export const usersRouter = Router();

// List of student and teacher accounts (admins are not shown, PPA 5.9.1)
usersRouter.get("/", async (req, res) => {
  const users = await prisma.user.findMany({
    where: { role: { in: ["student", "teacher"] } },
    select: {
      id: true,
      username: true,
      firstName: true,
      lastName: true,
      role: true,
      isDeleted: true,
    },
    orderBy: { id: "asc" },
  });
  res.json(users);
});
