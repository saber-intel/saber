import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";
import passport from "passport";
import { randomUUID } from "crypto";
import cookieParser from "cookie-parser";
import { config, getConfigStatus, validateEnv } from "./config/env";
import { globalLimiter } from "./middleware/rateLimit.middleware";
import logger from "./utils/logger";
import routes from "./routes";

dotenv.config();
validateEnv();

const app = express();

const CONFIG_PAGE = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Saber is not configured</title>
</head>
<body>
  <main>
    <h1>Saber is not configured</h1>
    <p>This API cannot serve matching data until required environment variables are set.</p>
    <p>Set <code>DATABASE_URL</code> and the other required values in the Vercel project, then redeploy.</p>
    <p>See <code>docs/VERCEL.md</code> in the repository for the full list.</p>
  </main>
</body>
</html>`;

const wantsHtml = (req: Request) => {
  const accept = req.get("accept") || "";
  return accept.includes("text/html") && !accept.includes("application/json");
};

app.use(
  helmet({
    // The recruiter site and the API are separate Vercel origins.
    crossOriginResourcePolicy: { policy: "cross-origin" },
  }),
);
app.use(cookieParser());
app.use(
  cors({
    origin: config.allowedOrigins,
    credentials: true,
  }),
);

app.use((req: Request, res: Response, next: NextFunction) => {
  const origin = req.get("origin");
  const referer = req.get("referer");
  let potentialOrigin: string | null = origin || null;
  if (!potentialOrigin && referer) {
    try {
      potentialOrigin = new URL(referer).origin;
    } catch {
      potentialOrigin = null;
    }
  }

  if (potentialOrigin && config.allowedOrigins.includes(potentialOrigin)) {
    res.cookie("saber_origin", potentialOrigin, {
      maxAge: 3600000,
      httpOnly: true,
      secure: true,
      sameSite: "none",
    });
  }
  next();
});

app.use((req: Request, res: Response, next: NextFunction) => {
  req.headers["x-request-id"] = req.headers["x-request-id"] || randomUUID();
  next();
});

app.use(
  morgan("combined", {
    stream: { write: (message) => logger.info(message.trim()) },
  }),
);

app.use(globalLimiter);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(passport.initialize());

const sendStatus = (req: Request, res: Response) => {
  const status = getConfigStatus();
  const payload = {
    status: status.ready ? "ok" : "configuration_required",
    timestamp: new Date().toISOString(),
    missing: status.missing,
    warnings: status.warnings,
  };

  if (!status.ready && wantsHtml(req)) {
    return res.status(503).type("html").send(CONFIG_PAGE);
  }

  // Liveness stays 200 so the process can be probed. Readiness is in the body.
  return res.status(200).json(payload);
};

app.get("/", sendStatus);
app.get("/health", sendStatus);

app.use((req: Request, res: Response, next: NextFunction) => {
  const status = getConfigStatus();
  if (status.ready) {
    return next();
  }

  if (wantsHtml(req)) {
    return res.status(503).type("html").send(CONFIG_PAGE);
  }

  return res.status(503).json({
    error: {
      message:
        "Saber is not configured. Set DATABASE_URL and the other required environment variables, then redeploy.",
      status: 503,
      missing: status.missing,
    },
  });
});

app.use("/", routes);

app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  logger.error(err.stack || err.message, {
    requestId: req.headers["x-request-id"],
    url: req.url,
    method: req.method,
  });

  res.status(err.status || 500).json({
    error: {
      message: err.message || "Internal Server Error",
      status: err.status || 500,
    },
  });
});

export default app;
