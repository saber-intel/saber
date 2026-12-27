/**
 * Pure matching / scoring helpers used by the candidate job feed.
 */

export type ConstraintMap = Record<string, unknown>;

export function isConstraintMatch(
  userValue: unknown,
  jobValue: unknown,
): boolean {
  if (jobValue === undefined) return true;
  if (userValue === jobValue) return true;
  if (Array.isArray(userValue) && Array.isArray(jobValue)) {
    if (userValue.length !== jobValue.length) return false;
    return userValue.every((v, i) => v === jobValue[i]);
  }
  return false;
}

export function matchesAllConstraints(
  userConstraints: ConstraintMap,
  jobConstraints: ConstraintMap,
): boolean {
  for (const key of Object.keys(userConstraints)) {
    if (!isConstraintMatch(userConstraints[key], jobConstraints[key])) {
      return false;
    }
  }
  return true;
}

export function scoreSkillOverlap(
  userSkills: Iterable<string>,
  requiredSkills: Iterable<string>,
): number {
  const userSkillNames = new Set(
    [...userSkills].map((s) => s.trim().toLowerCase()),
  );
  // Each required skill counts once, however often the job lists it.
  const required = new Set([...requiredSkills].map((s) => s.trim().toLowerCase()));
  let score = 0;
  for (const skill of required) {
    if (userSkillNames.has(skill)) score += 1;
  }
  return score;
}

export type ScoredJob<T> = { job: T; score: number };
export type RecommendationBasis = "skill_overlap" | "constraints_only";

/**
 * Split scored constraint-matching jobs into recommended vs remaining.
 * Recommended = positive skill overlap; if none, fall back to top `fallbackCount`.
 */
export function splitRecommended<T>(
  constraintMatches: ScoredJob<T>[],
  fallbackCount = 15,
): { recommended: ScoredJob<T>[]; remaining: T[]; basis: RecommendationBasis } {
  const sorted = [...constraintMatches].sort((a, b) => b.score - a.score);
  let splitIndex = sorted.filter((m) => m.score > 0).length;
  const basis: RecommendationBasis = splitIndex > 0 ? "skill_overlap" : "constraints_only";
  if (splitIndex === 0 && sorted.length > 0) {
    splitIndex = Math.min(sorted.length, fallbackCount);
  }
  return {
    recommended: sorted.slice(0, splitIndex),
    remaining: sorted.slice(splitIndex).map((m) => m.job),
    basis,
  };
}

export type FeedJob = {
  skills_required: string[];
  /** Raw JSON column value (Prisma JsonValue); validated at runtime by toConstraintMap. */
  constraints_json: unknown;
};

function toConstraintMap(value: unknown): ConstraintMap {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as ConstraintMap)
    : {};
}

/**
 * Rank a job pool for a candidate: constraint filter + skill score + recommend split.
 */
export function rankJobsForCandidate<T extends FeedJob>(
  jobs: T[],
  userSkills: Iterable<string>,
  userConstraints: ConstraintMap,
  fallbackCount = 15,
): { recommended: ScoredJob<T>[]; remaining: T[]; basis: RecommendationBasis } {
  const constraintMatches: ScoredJob<T>[] = [];
  const nonMatches: T[] = [];

  for (const job of jobs) {
    const jobConstraints = toConstraintMap(job.constraints_json);
    const score = scoreSkillOverlap(userSkills, job.skills_required);
    if (matchesAllConstraints(userConstraints, jobConstraints)) {
      constraintMatches.push({ job, score });
    } else {
      nonMatches.push(job);
    }
  }

  const { recommended, remaining, basis } = splitRecommended(
    constraintMatches,
    fallbackCount,
  );
  return {
    recommended,
    remaining: [...remaining, ...nonMatches],
    basis,
  };
}
