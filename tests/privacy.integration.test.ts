/** Runs against a real, disposable Postgres. Set TEST_DATABASE_URL; `prisma db push` it first. */
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { AddressInfo } from "net";
import jwt from "jsonwebtoken";

const url = process.env.TEST_DATABASE_URL;
const sent: unknown[] = [];
vi.mock("../src/services/email.service", () => ({
  sendApplicationNotification: vi.fn(async (args) => void sent.push(args)),
  sendJobOfferEmail: vi.fn(async () => {}),
  sendStatusUpdateEmail: vi.fn(async () => {}),
}));

describe.skipIf(!url)("anonymity and mutual matching", () => {
  let prisma: any;
  let server: any;
  let base = "";
  let candidate: any;
  let recruiter: any;
  let job: any;

  const call = async (user: any, method: string, path: string, body?: object) => {
    const res = await fetch(base + path, {
      method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${jwt.sign({ id: user.id }, "test-secret")}`,
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    return { status: res.status, text, body: JSON.parse(text) };
  };

  beforeAll(async () => {
    Object.assign(process.env, {
      DATABASE_URL: url,
      JWT_SECRET: "test-secret",
      ENCRYPTION_KEY: "0".repeat(64),
      BASE_URL: "http://localhost",
      GOOGLE_CLIENT_ID: "x", GOOGLE_CLIENT_SECRET: "x",
      GITHUB_CLIENT_ID: "x", GITHUB_CLIENT_SECRET: "x",
      LINKEDIN_CLIENT_ID: "x", LINKEDIN_CLIENT_SECRET: "x",
    });
    const app = (await import("../src/app")).default;
    prisma = (await import("../src/config/prisma")).default;
    server = app.listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  });

  afterAll(async () => {
    server?.close();
    await prisma?.$disconnect();
  });

  beforeEach(async () => {
    await prisma.$executeRawUnsafe(
      'TRUNCATE "User", "Company", "Job", "Swipe", "Match", "Application" CASCADE',
    );
    sent.length = 0;
    candidate = await prisma.user.create({ data: { name: "Secret Candidate", email: "secret@example.test" } });
    recruiter = await prisma.user.create({ data: { name: "Recruiter", email: "recruiter@example.test", role: "recruiter" } });
    const company = await prisma.company.create({ data: { name: "Co", recruiter_id: recruiter.id, email: "inbox@example.test" } });
    job = await prisma.job.create({
      data: {
        company_id: company.id, problem_statement: "p", expectations: "e", non_negotiables: "n",
        deal_breakers: "d", skills_required: ["go"], constraints_json: {},
      },
    });
  });

  it("never tells the company who applied before a match", async () => {
    const applied = await call(candidate, "POST", "/candidates/applications", { job_id: job.id });
    expect(applied.status).toBe(200);
    expect(applied.text).not.toContain("inbox@example.test");
    expect(JSON.stringify(sent)).not.toMatch(/Secret Candidate|secret@example/);

    const id = applied.body.application.id;
    const updated = await call(recruiter, "PUT", `/candidates/applications/${id}/status`, { status: "reviewing" });
    const listed = await call(recruiter, "GET", `/candidates/jobs/${job.id}/applications`);
    for (const res of [updated, listed]) {
      expect(res.status).toBe(200);
      expect(res.text).not.toMatch(/Secret Candidate|secret@example/);
    }
  });

  it("creates exactly one match when both sides swipe at once", async () => {
    const [a, b] = await Promise.all([
      call(candidate, "POST", "/jobs/swipe", { job_id: job.id, direction: "right" }),
      call(recruiter, "POST", "/recruiters/swipe", { job_id: job.id, target_user_id: candidate.id, direction: "right" }),
    ]);
    expect([a.status, b.status]).toEqual([200, 200]);
    expect(await prisma.match.count()).toBe(1);
  });

  it("records one candidate swipe per job", async () => {
    const swipe = () => call(candidate, "POST", "/jobs/swipe", { job_id: job.id, direction: "right" });
    const results = await Promise.all([swipe(), swipe(), swipe()]);
    expect(results.map((r) => r.status).sort()).toEqual([200, 400, 400]);
    expect(await prisma.swipe.count()).toBe(1);
  });

  it("applying first does not break a later right swipe", async () => {
    await call(candidate, "POST", "/candidates/applications", { job_id: job.id });
    const res = await call(candidate, "POST", "/jobs/swipe", { job_id: job.id, direction: "right" });
    expect(res.status).toBe(200);
  });

  it("does not send provider tokens to the browser", async () => {
    await prisma.oAuthAccount.create({
      data: { user_id: candidate.id, provider: "github", provider_user_id: "1", access_token: "gho_secret", raw_data_json: {} },
    });
    const me = await call(candidate, "GET", "/auth/me");
    expect(me.status).toBe(200);
    expect(me.text).not.toContain("gho_secret");
  });
});
