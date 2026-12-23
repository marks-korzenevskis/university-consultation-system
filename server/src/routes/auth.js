import { Router } from "express";
import bcrypt from "bcrypt";
import { prisma } from "../db.js";

export const authRouter = Router();

// Only these fields are sent to the browser (never passwordHash)
const toPublicUser = (user) => ({
  id: user.id,
  username: user.username,
  firstName: user.firstName,
  lastName: user.lastName,
  role: user.role,
});

authRouter.post("/login", async (req, res) => {
  const { username, password } = req.body ?? {};

  if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    !username ||
    !password
  ) {
    return res
      .status(400)
      .json({ message: "Ievadiet lietotājvārdu un paroli" });
  }

  const user = await prisma.user.findUnique({ where: { username } });
  const valid =
    user &&
    !user.isDeleted &&
    user.passwordHash &&
    (await bcrypt.compare(password, user.passwordHash));

  // Same message for every failure, so nobody can find out which usernames exist
  if (!valid) {
    return res.status(401).json({ message: "Neizdevās pieslēgties" });
  }

  // New session id after login (protects against session fixation)
  req.session.regenerate((error) => {
    if (error) {
      console.error(error);
      return res.status(500).json({ message: "Neizdevās pieslēgties" });
    }
    req.session.userId = user.id;
    req.session.role = user.role;
    res.json(toPublicUser(user));
  });
});

// Who am I? The client calls this after a page reload
authRouter.get("/me", async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Nepieciešams pieslēgties" });
  }

  const user = await prisma.user.findUnique({
    where: { id: req.session.userId },
  });
  if (!user || user.isDeleted) {
    return res.status(401).json({ message: "Nepieciešams pieslēgties" });
  }

  res.json(toPublicUser(user));
});

authRouter.post("/logout", (req, res) => {
  req.session.destroy((error) => {
    if (error) {
      console.error(error);
      return res.status(500).json({ message: "Neizdevās iziet" });
    }
    res.clearCookie("connect.sid"); // default cookie name of express-session
    res.json({ message: "Jūs esat izgājis no sistēmas" });
  });
});
