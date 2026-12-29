import dotenv from "dotenv";
dotenv.config();

export const DATABASE_ENV = "DATABASE_URL";

const requiredForAuth = [
  "JWT_SECRET",
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "GITHUB_CLIENT_ID",
  "GITHUB_CLIENT_SECRET",
  "LINKEDIN_CLIENT_ID",
  "LINKEDIN_CLIENT_SECRET",
  "BASE_URL",
  "ENCRYPTION_KEY",
] as const;

export type ConfigStatus = {
  ready: boolean;
  missing: string[];
  warnings: string[];
};

export const getConfigStatus = (): ConfigStatus => {
  const missing: string[] = [];
  const warnings: string[] = [];

  if (!process.env.DATABASE_URL) {
    missing.push("DATABASE_URL");
  }

  for (const key of requiredForAuth) {
    if (!process.env[key]) {
      missing.push(key);
    }
  }

  if (!process.env.REDIS_URL) {
    warnings.push("REDIS_URL");
  }
  if (!process.env.FRONTEND_URL) {
    warnings.push("FRONTEND_URL");
  }
  if (!process.env.AI_INTERNAL_API_KEY) {
    warnings.push("AI_INTERNAL_API_KEY");
  }

  return {
    ready: missing.length === 0,
    missing,
    warnings,
  };
};

export const isDatabaseConfigured = () => Boolean(process.env.DATABASE_URL);

/** Log missing configuration. Never exits: serverless must stay up. */
export const validateEnv = () => {
  const status = getConfigStatus();
  if (status.missing.length > 0) {
    console.error(
      "Saber is missing required environment variables:",
      status.missing.join(", "),
    );
  }
  if (status.warnings.length > 0) {
    console.warn(
      "Saber is missing optional environment variables:",
      status.warnings.join(", "),
    );
  }
  return status;
};

// Production recruiter frontend. Always trusted so a missing or stale
// FRONTEND_URL on the API deployment cannot lock it out.
export const TRUSTED_FRONTEND_ORIGINS = ["https://saber.sreecharandesu.in"];

export function getAllowedOrigins(
  frontendUrl: string | undefined = process.env.FRONTEND_URL,
): string[] {
  const configured = frontendUrl
    ? frontendUrl
        .split(",")
        .map((origin) => origin.trim().replace(/\/+$/, ""))
        .filter(Boolean)
    : ["http://localhost:5173", "http://127.0.0.1:5173"];
  return [...new Set([...TRUSTED_FRONTEND_ORIGINS, ...configured])];
}

export const config = {
  port: process.env.PORT || 3000,
  baseUrl: process.env.BASE_URL || "http://localhost:3000",
  allowedOrigins: getAllowedOrigins(),
  candidateFrontendUrl:
    process.env.CANDIDATE_FRONTEND_URL ||
    process.env.FRONTEND_URL?.split(",")[0]?.trim() ||
    "http://localhost:5173",
  recruiterFrontendUrl:
    process.env.RECRUITER_FRONTEND_URL ||
    process.env.FRONTEND_URL?.split(",")[0]?.trim() ||
    "http://localhost:5173",
  jwtSecret: process.env.JWT_SECRET as string,
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID as string,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
  },
  github: {
    clientId: process.env.GITHUB_CLIENT_ID as string,
    clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
  },
  linkedin: {
    clientId: process.env.LINKEDIN_CLIENT_ID as string,
    clientSecret: process.env.LINKEDIN_CLIENT_SECRET as string,
  },
};
