import { Prisma } from "@prisma/client";

/**
 * Serialises everything that happens between one candidate and one job until the
 * transaction ends, so two simultaneous swipes cannot miss each other.
 */
export const lockPair = async (tx: any, scope: string, key: string) => {
  await tx.$executeRaw(Prisma.sql`SELECT pg_advisory_xact_lock(hashtext(${scope}), hashtext(${key}))`);
};

/** Creates the match for a mutual right swipe once. Call only while holding the pair lock. */
export const createMatchOnce = async (tx: any, candidateId: string, jobId: string) => {
  const include = {
    candidate: { select: { id: true, name: true, email: true, photo_url: true } },
    job: { include: { company: true } },
  };
  const existing = await tx.match.findFirst({ where: { candidate_id: candidateId, job_id: jobId }, include });
  if (existing) return existing;
  return tx.match.create({
    data: {
      candidate_id: candidateId,
      job_id: jobId,
      reveal_status: true,
      explainability_json: { reason: "Mutual interest in this role" } as any,
    },
    include,
  });
};
