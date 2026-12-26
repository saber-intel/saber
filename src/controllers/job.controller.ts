import { Request, Response, NextFunction } from "express";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import prisma from "../config/prisma";
import {
  sendApplicationNotification,
  sendJobOfferEmail,
} from "../services/email.service";
import { getCache, setCache, deleteCache } from "../utils/cache";
import { rankJobsForCandidate } from "../utils/matching";
import { createMatchOnce, lockPair } from "../services/match.service";

const swipeSchema = z.object({
  job_id: z.string(),
  direction: z.enum(["left", "right"]),
});

export const getFeed = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = (req.user as any)?.id; // Candidate
    const cacheKey = `candidate_feed_${userId}`;

    // Check Cache
    const cached = await getCache(cacheKey);
    if (cached) return res.json(cached);

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { skills: true, recommendation_profile: true },
    });

    if (!user) return res.status(404).json({ error: "User not found" });

    // 1. Fetch potential jobs (not swiped by me)
    const jobsPool = await prisma.job.findMany({
      where: {
        active: true,
        swipes: {
          none: {
            user_id: userId,
          },
        },
      },
      include: {
        company: true,
      },
      take: 200, // Increased pool for better splitting
    });

    const userConstraints: Record<string, unknown> =
      user.constraints_json !== null &&
      typeof user.constraints_json === "object" &&
      !Array.isArray(user.constraints_json)
        ? (user.constraints_json as Record<string, unknown>)
        : {};
    const { recommended, remaining, basis } = rankJobsForCandidate(
      jobsPool,
      user.skills.map((s) => s.name),
      userConstraints,
    );

    const formatJob = (job: (typeof jobsPool)[number]) => ({
      id: job.id,
      problem_statement: job.problem_statement,
      expectations: job.expectations,
      non_negotiables: job.non_negotiables,
      deal_breakers: job.deal_breakers,
      skills_required: job.skills_required,
      constraints: job.constraints_json,
      active: job.active,
      created_at: job.created_at,
      updated_at: job.updated_at,
      company: {
        name: job.company.name,
        logo_url: job.company.logo_url,
        cover_image_url: job.company.cover_image_url,
      },
    });

    const response = {
      jobs: recommended.map((r) => formatJob(r.job)),
      all: remaining.map((job) => formatJob(job)),
      // "constraints_only" means no job shares a skill with the candidate.
      recommendation_basis: basis,
    };

    // Cache for 60 seconds
    await setCache(cacheKey, response, 60);

    res.json(response);
  } catch (err) {
    next(err);
  }
};

export const swipe = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { job_id, direction } = swipeSchema.parse(req.body);
    const userId = (req.user as any)?.id;

    const job = await prisma.job.findFirst({
      where: { id: job_id, active: true },
      select: { id: true },
    });
    if (!job) return res.status(404).json({ error: "Job not found" });

    // Transactional Logic
    const result = await prisma.$transaction(async (tx) => {
      // One swipe at a time per candidate, so the daily limit cannot be raced.
      await lockPair(tx, "candidate", userId);
      await lockPair(tx, job_id, userId);

      // A candidate swipe has no target_user_id, which the unique index does not cover.
      const already = await tx.swipe.findFirst({
        where: { user_id: userId, job_id, target_user_id: null },
        select: { id: true },
      });
      if (already) return { duplicate: true as const };

      if (direction === "right") {
        const user = await tx.user.findUnique({
          where: { id: userId },
          select: { subscription_tier: true },
        });
        const tier = user?.subscription_tier || "free_tier";
        const limit = tier === "pro" ? 100 : tier === "premium" ? 50 : 10;
        const startOfDay = new Date();
        startOfDay.setHours(0, 0, 0, 0);
        const todaySwipes = await tx.swipe.count({
          where: { user_id: userId, direction: "right", created_at: { gte: startOfDay } },
        });
        if (todaySwipes >= limit) return { limited: { tier, limit } };
      }

      // 1. Record Swipe
      await tx.swipe.create({
        data: {
          user_id: userId,
          job_id,
          direction,
        },
      });

      let applicationData = null;
      let matchData = null;

      if (direction === "right") {
        // 2. Apply on right swipe, unless an application already exists
        const applied = await tx.application.findUnique({
          where: { user_id_job_id: { user_id: userId, job_id } },
          select: { id: true },
        });
        if (!applied) {
          applicationData = await tx.application.create({
            data: {
              user_id: userId,
              job_id,
              status: "pending",
              cover_note: null,
            },
            include: {
              job: {
                include: {
                  company: {
                    include: { recruiter: true },
                  },
                },
              },
            },
          });
        }

        // 3. Check for Match (Did Recruiter swipe me?)
        const reciprocalSwipe = await tx.swipe.findFirst({
          where: {
            job_id,
            target_user_id: userId,
            direction: "right",
          },
        });

        if (reciprocalSwipe) {
          matchData = await createMatchOnce(tx, userId, job_id);
          await tx.application.updateMany({
            where: { user_id: userId, job_id, status: "pending" },
            data: { status: "reviewing" },
          });
        }
      }
      return { applicationData, matchData };
    });

    if ("duplicate" in result) {
      return res.status(400).json({ error: "Already swiped on this job" });
    }
    if ("limited" in result) {
      return res.status(429).json({
        error: "Daily right-swipe limit reached",
        code: "SWIPE_LIMIT_REACHED",
        current_tier: result.limited!.tier,
        limit: result.limited!.limit,
      });
    }

    // 4. Send Notifications (Outside transaction)
    if (result.applicationData) {
      const app = result.applicationData;
      const targetEmail =
        app.job.company.email || app.job.company.recruiter.email;
      if (targetEmail) {
        sendApplicationNotification({
          companyEmail: targetEmail,
          companyName: app.job.company.name,
          jobTitle: app.job.problem_statement,
          coverNote: app.cover_note ?? undefined,
          applicationId: app.id,
        }).catch((err) => console.error("Application email failed", err));
      }
    }

    if (result.matchData) {
      const match = result.matchData;
      sendJobOfferEmail({
        candidateEmail: match.candidate.email,
        candidateName: match.candidate.name,
        companyName: match.job.company.name,
        problemStatement: match.job.problem_statement,
        jobId: match.job_id,
      }).catch((err) => console.error("Match email failed", err));
    }

    // Invalidate Feed Cache for this user so they don't see the swiped job
    await deleteCache(`candidate_feed_${userId}`);

    res.json({ success: true, message: "Swipe recorded" });
  } catch (err) {
    // Only catch if not already handled
    // Prisma Unique Constraint violation -> 400
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return res.status(400).json({ error: "Already swiped on this job" });
    }
    next(err);
  }
};
