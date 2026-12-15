# YogaWithDevotion

Yoga and sound-healing platform: on-demand video courses, PDF programs and live sessions.
Next.js (App Router) + TypeScript + Tailwind + Prisma/PostgreSQL + Auth.js.

Read [`CLAUDE.md`](CLAUDE.md) before writing code. **Picking up the project? Start with [`PROJECT_STATUS.md`](PROJECT_STATUS.md)** — current status and next steps. Design docs: [PRD](docs/PRD.md) · [System design](docs/SYSTEM_DESIGN.md) · [Database](docs/DATABASE_DESIGN.md) · [API](docs/API_DESIGN.md). Phase checklist: [`docs/ROADMAP.md`](docs/ROADMAP.md).

## Run it locally

You need Node 20+ and Docker.

```bash
npm install                  # also generates the Prisma client
cp .env.example .env.local   # then set AUTH_SECRET: openssl rand -base64 32
npm run db:up                # starts Postgres from compose.yaml
npm run db:migrate           # creates the tables
npm run dev                  # http://localhost:3000
```

## Make yourself an admin

Create an account at `/create-account`, then:

```bash
docker exec yogawithdevotion_postgres psql -U yoga -d yogawithdevotion \
  -c "update users set role = 'ADMIN' where email = 'you@example.com'"
```

Role is read from the database on every request, so `/admin` opens straight away, with no need to sign in again.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build. Must pass before every commit |
| `npm run lint` / `npm run typecheck` | ESLint / TypeScript |
| `npm run db:up` | Start local Postgres (Docker) |
| `npm run db:migrate` | Apply schema changes and create a migration |
| `npm run db:studio` | Browse the database in Prisma Studio |
