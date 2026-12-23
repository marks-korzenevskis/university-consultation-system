// Session setup: the cookie holds only the session id, the data stays in PostgreSQL
import "dotenv/config";
import session from "express-session";
import connectPgSimple from "connect-pg-simple";

const PgStore = connectPgSimple(session);

if (!process.env.SESSION_SECRET)
  throw new Error("SESSION_SECRET is missing in .env");

export const sessionMiddleware = session({
  store: new PgStore({ conString: process.env.DATABASE_URL }),
  secret: process.env.SESSION_SECRET,
  resave: false, // do not rewrite an unchanged session
  saveUninitialized: false, // no session until the user logs in
  cookie: {
    httpOnly: true, // JavaScript in the browser cannot read the cookie
    sameSite: "lax", // not sent with POST requests from other sites
    secure: process.env.NODE_ENV === "production", // HTTPS only in production
    maxAge: 8 * 60 * 60 * 1000, // 8 hours in milliseconds
  },
});
