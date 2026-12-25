# Saber recruiter site

Web app for recruiters: company profile, roles, applications, and matches.

**Live:** [https://saber.sreecharandesu.in](https://saber.sreecharandesu.in)

**API:** [https://saber-api-backend.vercel.app](https://saber-api-backend.vercel.app)

**Preview** (`cursor/vercel-ready-23d8`, Ready): [https://saber-admin-dashboard-git-curs-dfe0bc-sreecharan-desus-projects.vercel.app](https://saber-admin-dashboard-git-curs-dfe0bc-sreecharan-desus-projects.vercel.app). Opening it requires Vercel Authentication. `https://saber-admin-dashboard.vercel.app` is not the public URL.

Names stay hidden until both sides match.

## Run locally

```bash
cp .env.example .env
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). Point `VITE_API_BASE_URL` at a running Saber API.

```bash
npm run build
npm run preview
```

## Deploy

Create a Vercel project with Root Directory `recruiter`. Set the `VITE_` variables listed in `../docs/VERCEL.md`.

## License

MIT
