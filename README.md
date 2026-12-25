# Saber

Saber matches candidates and recruiters by intent. Names stay hidden until both sides match.

App: [saber.sreecharandesu.in](https://saber.sreecharandesu.in)

## Run

Needs Node.js 18+, PostgreSQL, and Redis.

```bash
cp .env.example .env
npm install
npx prisma db push
npm run dev
```

Fill `.env` with local values. The API listens on [http://localhost:3000](http://localhost:3000). Health check: `GET /health`.

Recruiter dashboard:

```bash
cd recruiter && npm install && npm run dev
```

## Layout

```
src/         API
recruiter/   recruiter dashboard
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
