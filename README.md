# Saber

Saber matches candidates and recruiters by intent. Names stay hidden until both sides match.

## Production

| Surface | URL |
| --- | --- |
| Recruiter site | [https://saber.sreecharandesu.in](https://saber.sreecharandesu.in) |
| API | [https://saber-api-backend.vercel.app](https://saber-api-backend.vercel.app) |
| API health | [https://saber-api-backend.vercel.app/health](https://saber-api-backend.vercel.app/health) |

## Run

Needs Node.js 20+, PostgreSQL, and optionally Redis.

```bash
cp .env.example .env
npm install
npx prisma db push
npm run dev
```

Fill `.env` with local values. The API listens on [http://localhost:3000](http://localhost:3000). Health check: `GET /health`.

`npm test` runs the unit tests. Set `TEST_DATABASE_URL` to a disposable database (after `npx prisma db push` against it) to also run the anonymity and mutual-match tests, which truncate its tables. Set `ADMIN_EMAILS` to choose who becomes an admin.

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
