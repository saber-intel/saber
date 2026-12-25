# Deploy Saber on Vercel

Saber uses two Vercel projects from this repository.

| Project | Root Directory | What it serves |
| --- | --- | --- |
| API | `.` (repository root) | Express API in `api/index.ts` |
| Recruiter site | `recruiter` | Vite app at [saber.sreecharandesu.in](https://saber.sreecharandesu.in) |

Production URLs:

- Recruiter site: [https://saber.sreecharandesu.in](https://saber.sreecharandesu.in)
- API: [https://saber-api-backend.vercel.app](https://saber-api-backend.vercel.app)

Preview URL for `cursor/vercel-ready-23d8` (Ready; requires Vercel Authentication):

- [https://saber-admin-dashboard-git-curs-dfe0bc-sreecharan-desus-projects.vercel.app](https://saber-admin-dashboard-git-curs-dfe0bc-sreecharan-desus-projects.vercel.app)

Do not point the homepage domain at the API project. The root `vercel.json` sends every path to the API. `https://saber-admin-dashboard.vercel.app` is not the public recruiter URL.

## API project

- Framework Preset: Other
- Root Directory: repository root
- Install Command: `npm ci`
- Build Command: `npx prisma generate`
- Output Directory: leave empty
- Node.js: 20 or later

`prisma generate` also runs on `postinstall`. After `DATABASE_URL` is set, apply schema with:

```bash
npx prisma migrate deploy
```

Use a pooled Postgres URL on Vercel (Neon pooler or equivalent). Prisma needs `DATABASE_URL` at runtime.

If required variables are missing, the API stays up. `GET /health` returns `configuration_required`, and data routes return HTTP 503 with the missing keys. The process does not exit.

### Required API environment variables

| Name | Purpose |
| --- | --- |
| `DATABASE_URL` | Postgres connection string |
| `ENCRYPTION_KEY` | 64-character hex key for field encryption |
| `JWT_SECRET` | Session token signing secret |
| `BASE_URL` | Public API origin: `https://saber-api-backend.vercel.app` |
| `FRONTEND_URL` | Allowed browser origins, comma-separated. Include `https://saber.sreecharandesu.in` and local `http://localhost:5173` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Google OAuth |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | GitHub OAuth |
| `LINKEDIN_CLIENT_ID` / `LINKEDIN_CLIENT_SECRET` | LinkedIn OAuth |

OAuth redirect URI registered with each provider:

```text
{BASE_URL}/auth/oauth/callback
```

### Optional API environment variables

| Name | Purpose |
| --- | --- |
| `REDIS_URL` | Cache. Matching still works without it |
| `AI_INTERNAL_API_KEY` | Cron and internal AI routes |
| `CANDIDATE_FRONTEND_URL` / `RECRUITER_FRONTEND_URL` | OAuth return URLs if they differ from `FRONTEND_URL` |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Company images |
| `EMAIL_USER` / `EMAIL_PASS` | Notification email |
| `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` | Payments |
| `SWIPE_LIMIT` | Daily right-swipe cap |

Never commit `.env` or paste secrets into the repository.

## Recruiter project

- Framework Preset: Vite
- Root Directory: `recruiter`
- Install Command: `npm ci`
- Build Command: `npm run build`
- Output Directory: `dist`
- Node.js: 20 or later

SPA routes rewrite to `index.html` through `recruiter/vercel.json`.

### Required recruiter environment variables

| Name | Purpose |
| --- | --- |
| `VITE_API_BASE_URL` | API origin, no trailing slash |
| `VITE_GOOGLE_CLIENT_ID` | Google OAuth client ID |
| `VITE_GITHUB_CLIENT_ID` | GitHub OAuth client ID |
| `VITE_LINKEDIN_CLIENT_ID` | LinkedIn OAuth client ID |

These `VITE_` values are public client IDs. Client secrets belong only on the API project.

Optional: `VITE_OAUTH_REDIRECT_URI`. Default is `{VITE_API_BASE_URL}/auth/oauth/callback`.

If `VITE_API_BASE_URL` is missing in production, or the API reports `configuration_required`, the site shows a configuration screen instead of a blank failure.

## Production checklist

1. Create the API project from the repository root and set the API variables.
2. Run `npx prisma migrate deploy` against the production database.
3. Confirm `GET /health` returns `"status":"ok"`.
4. Create the recruiter project with Root Directory `recruiter` and set the `VITE_` variables.
5. Set `FRONTEND_URL` on the API to the recruiter origin.
6. Register the OAuth callback on the API origin.
7. Attach `saber.sreecharandesu.in` to the recruiter project.
