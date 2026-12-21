import MongoStore from "connect-mongo";
import cors from "cors";
import "dotenv/config";
import express, { Request, Response } from "express";
import rateLimit from "express-rate-limit";
import session from "express-session";
import helmet from "helmet";
import { connectDB } from "./config/db.js";
import { env, generationEnabled, googleEnabled } from "./config/env.js";
import AuthRouter from "./routes/Auth.routes.js";
import googleRouter from "./routes/GoogleOAuth.routes.js";
import ThumbnailRouter from "./routes/Thumbnail.routes.js";
import UserRouter from "./routes/User.routes.js";

declare module "express-session" {
  interface SessionData {
    isLoggedIn: boolean;
    userId: string;
    state?: string;
  }
}
export async function createApp() {
  const db = await connectDB();
  const app = express();
  const production = env.NODE_ENV === "production";
  app.get("/health", async (_req, res) => {
    try {
      if (db.readyState !== 1 || !db.db) throw new Error();
      await db.db.command({ ping: 1 });
      res.json({ ok: true, database: "connected" });
    } catch {
      res.status(503).json({ ok: false });
    }
  });

  // Security middleware
  app.use(helmet());

  // Rate limiting
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { message: "Too many requests, please try again later" },
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    skipSuccessfulRequests: true,
    message: { message: "Too many login attempts, please try again later" },
  });

  app.use(limiter);

  app.use((req, res, next) => {
    res.set("Cache-Control", "private, no-store");
    if (req.headers.origin && req.headers.origin !== env.CLIENT_URL)
      return res.status(403).json({ message: "Origin denied" });
    next();
  });
  app.use(cors({ origin: env.CLIENT_URL, credentials: true }));
  if (production) app.set("trust proxy", 1);

  app.locals.sessionStore = MongoStore.create({
    client: db.getClient(),
    dbName: db.name,
    collectionName: "session",
    touchAfter: 24 * 3600,
    crypto: {
      secret: env.SESSION_SECRET,
    },
  });
  app.use(
    session({
      name: "frameforge.sid",
      secret: env.SESSION_SECRET,
      resave: false,
      saveUninitialized: false,

      cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 7,
        httpOnly: true,
        secure: production,
        sameSite: "lax", // Proxy makes it same-domain
        path: "/",
      },

      store: app.locals.sessionStore,
    }),
  );

  app.use(express.json({ limit: "10kb" }));

  app.get("/", (req: Request, res: Response) => {
    res.json({
      message: "Server is working!!!",
    });
  });
  app.use("/api/v1/auth/login", authLimiter);
  app.use("/api/v1/auth/register", authLimiter);

  app.use("/api/v1/auth", AuthRouter);
  app.use("/api/v1/thumbnail", ThumbnailRouter);
  app.use("/api/v1/user", UserRouter);
  if (googleEnabled) app.use("/api/v1/googleOAuth", googleRouter);
  app.get("/api/v1/session", async (req, res) => {
    const { default: User } = await import("./models/User.models.js");
    const user = req.session.userId
      ? await User.findById(req.session.userId).select("name email credits")
      : null;
    res.json({ user, accountsEnabled: true, generationEnabled, googleEnabled });
  });
  app.use(
    (err: any, _req: Request, res: Response, _next: express.NextFunction) => {
      res
        .status(err.status === 400 ? 400 : 500)
        .json({ message: "Request failed" });
    },
  );

  return app;
}
