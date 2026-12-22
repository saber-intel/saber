# Saber

A job matching app built on intent. Candidates and recruiters swipe, and nobody's name or photo is shown until both sides say yes.

Try it: [saber.sreecharandesu.in](https://saber.sreecharandesu.in) · API health: [saber-api-backend.vercel.app/health](https://saber-api-backend.vercel.app/health)

| Repo | What's in it |
|---|---|
| [saber-infra](https://github.com/saber-intel/saber-infra) | Express + TypeScript API: matching, swipes, OAuth sign-in, payments, scheduled jobs that refresh recommendations |
| [saber-recruiter](https://github.com/saber-intel/saber-recruiter) | React admin dashboard for managing recruiters and viewing analytics |

**Stack:** TypeScript, Express, Prisma, PostgreSQL (Neon), Redis, Passport (Google, GitHub, LinkedIn), Razorpay, Cloudinary, React + Vite, GitHub Actions cron.

**Status:** Live on Vercel and under active work.
