# Contributing

## Setup

Needs Node.js 20+ and PostgreSQL. See the [README](README.md) for running the API and the recruiter site.

## Checks

Before opening a pull request, run:

```bash
npm ci
npm run build   # prisma generate + tsc
npm test        # set TEST_DATABASE_URL to a disposable database to include DB tests
```

For changes under `recruiter/`:

```bash
cd recruiter
npm ci
npm run build
```

## Pull requests

- Keep changes focused and add tests for bug fixes.
- Never commit `.env` files or real credentials.
