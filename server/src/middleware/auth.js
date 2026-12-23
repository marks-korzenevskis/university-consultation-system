import { prisma } from "../db.js";

// Lets the request through only if the user is logged in and still active
export async function requireAuth(req, res, next) {
  const { userId } = req.session;
  const user = userId
    ? await prisma.user.findUnique({ where: { id: userId } })
    : null;

  if (!user || user.isDeleted) {
    return res.status(401).json({ message: "Nepieciešams pieslēgties" });
  }

  req.user = user; // the next handlers can use the current user
  next();
}

// Returns a middleware that allows only the listed roles
export function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res
        .status(403)
        .json({ message: "Jums nav piekļuves šai darbībai" });
    }
    next();
  };
}
