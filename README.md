# Saber

Saber matches candidates and recruiters by intent. Names stay hidden until both sides match.

## Production

| Surface | URL |
| --- | --- |
| Recruiter site | [https://saber.sreecharandesu.in](https://saber.sreecharandesu.in) |
| API | [https://saber-api-backend.vercel.app](https://saber-api-backend.vercel.app) |
| API health | [https://saber-api-backend.vercel.app/health](https://saber-api-backend.vercel.app/health) |

The GitHub homepage is the recruiter site. `https://saber-admin-dashboard.vercel.app` is not the public URL; it currently redirects to a Vercel login page.

## Preview

The recruiter preview for `cursor/vercel-ready-23d8` is Ready:

[https://saber-admin-dashboard-git-curs-dfe0bc-sreecharan-desus-projects.vercel.app](https://saber-admin-dashboard-git-curs-dfe0bc-sreecharan-desus-projects.vercel.app)

Opening it requires Vercel Authentication. It is not the public recruiter URL.

## Run

Needs Node.js 20+, PostgreSQL, and optionally Redis.

```bash
cp .env.example .env
npm install
npx prisma db push
npm run dev
```

Fill `.env` with local values. The API listens on [http://localhost:3000](http://localhost:3000). Health check: `GET /health`.

If `DATABASE_URL` is missing, the API stays up and reports a configuration state instead of exiting.

Recruiter site:

```bash
cd recruiter
cp .env.example .env
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

## Deploy

Use two Vercel projects: API at the repository root, recruiter site with Root Directory `recruiter`. Settings and environment variables are in [docs/VERCEL.md](docs/VERCEL.md).

The API needs Postgres through `DATABASE_URL`. Set that value in the Vercel project. Do not commit it.

## Layout

```
src/         API
api/         Vercel serverless entry
recruiter/   recruiter site
prisma/      schema
tests/       unit tests
docs/        notes
```

## Test

```bash
npm test
```

## License

[MIT](LICENSE)
