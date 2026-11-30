# Saber Recruiter

[![CI](https://github.com/saber-intel/saber-recruiter/actions/workflows/ci.yml/badge.svg)](https://github.com/saber-intel/saber-recruiter/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

React admin dashboard for the Saber recruitment platform: jobs, applications, company profile, and recruiter analytics.

**Live:** [https://saber-admin-dashboard.vercel.app](https://saber-admin-dashboard.vercel.app)

![Saber recruiter landing page](docs/screenshot.png)

## Run locally

```bash
cp .env.example .env
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Point `VITE_API_BASE_URL` at a running Saber API (defaults to `http://localhost:3000`).

```bash
npm run build
npm run preview
```

## Stack

React 19, TypeScript, Vite, Tailwind CSS, React Router, TanStack Query, Recharts, Framer Motion / GSAP.

## Tests

No automated test suite yet. Smoke-check with `npm run build` and `npm run preview`.

## License

MIT
