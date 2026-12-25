import express from "express";
import { sessionMiddleware } from "./session.js";
import { authRouter } from "./routes/auth.js";
import { requireAuth, requireRole } from "./middleware/auth.js";
import { usersRouter } from "./routes/users.js";
import { studyProgramsRouter } from "./routes/studyPrograms.js";
import { coursesRouter } from "./routes/courses.js";

const app = express();
const PORT = 3000;

// Parse JSON request bodies into req.body
app.use(express.json());

// Read the session cookie and fill req.session
app.use(sessionMiddleware);

// Routes from auth.js get the /api/auth prefix
app.use("/api/auth", authRouter);

app.use("/api/users", requireAuth, requireRole("admin"), usersRouter);
app.use(
  "/api/study-programs",
  requireAuth,
  requireRole("admin"),
  studyProgramsRouter,
);
app.use("/api/courses", requireAuth, requireRole("admin"), coursesRouter);

// Health check: confirms the server is running
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Error handler: unexpected errors are logged, the user gets a short message
app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({ message: "Servera kļūda" });
});

// Unknown API address
app.use("/api", (req, res) => {
  res.status(404).json({ message: "Adrese nav atrasta" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
