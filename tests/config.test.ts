import { afterEach, describe, expect, it } from "vitest";
import { getAllowedOrigins, getConfigStatus } from "../src/config/env";

const KEYS = [
  "DATABASE_URL",
  "JWT_SECRET",
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "GITHUB_CLIENT_ID",
  "GITHUB_CLIENT_SECRET",
  "LINKEDIN_CLIENT_ID",
  "LINKEDIN_CLIENT_SECRET",
  "BASE_URL",
  "ENCRYPTION_KEY",
  "REDIS_URL",
  "FRONTEND_URL",
  "AI_INTERNAL_API_KEY",
] as const;

const snapshot = Object.fromEntries(KEYS.map((key) => [key, process.env[key]]));

afterEach(() => {
  for (const key of KEYS) {
    const value = snapshot[key];
    if (value === undefined) {
      delete process.env[key];
    } else {
      process.env[key] = value;
    }
  }
});

describe("getConfigStatus", () => {
  it("reports DATABASE_URL when it is missing", () => {
    for (const key of KEYS) {
      delete process.env[key];
    }

    const status = getConfigStatus();
    expect(status.ready).toBe(false);
    expect(status.missing).toContain("DATABASE_URL");
  });

  it("is ready when required values are present", () => {
    process.env.DATABASE_URL = "postgresql://localhost:5432/saber";
    process.env.JWT_SECRET = "test-secret-value-with-enough-length";
    process.env.GOOGLE_CLIENT_ID = "google-id";
    process.env.GOOGLE_CLIENT_SECRET = "google-secret";
    process.env.GITHUB_CLIENT_ID = "github-id";
    process.env.GITHUB_CLIENT_SECRET = "github-secret";
    process.env.LINKEDIN_CLIENT_ID = "linkedin-id";
    process.env.LINKEDIN_CLIENT_SECRET = "linkedin-secret";
    process.env.BASE_URL = "http://localhost:3000";
    process.env.ENCRYPTION_KEY = "a".repeat(64);

    const status = getConfigStatus();
    expect(status.ready).toBe(true);
    expect(status.missing).toEqual([]);
  });
});

describe("getAllowedOrigins", () => {
  it("always includes the production frontend", () => {
    expect(getAllowedOrigins("https://other.example.com/")).toEqual([
      "https://saber.sreecharandesu.in",
      "https://other.example.com",
    ]);
    expect(getAllowedOrigins(undefined)).toContain(
      "https://saber.sreecharandesu.in",
    );
  });

  it("does not allow arbitrary origins", () => {
    expect(getAllowedOrigins("")).not.toContain("https://evil.example.com");
  });
});
