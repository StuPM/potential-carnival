# Potential Carnival

Media tracking site: a Vue frontend and a Hono + Prisma backend, managed as one pnpm workspace.

| Folder                   | What it is                        | Docs                                     |
| ------------------------ | --------------------------------- | ---------------------------------------- |
| [`backend/`](backend/)   | Hono API, Prisma Postgres, Vitest | [backend/README.md](backend/README.md)   |
| [`frontend/`](frontend/) | Vue 3, Vite, Nuxt UI, Pinia       | [frontend/README.md](frontend/README.md) |

New to the repo, or wondering why something is set up the way it is? Read [How it all works](documentation/HOW_IT_WORKS.md).

## Getting started

Requires Node 24 (see `.nvmrc`) and pnpm (the version is pinned in `package.json`; `corepack enable` picks it up).

```sh
pnpm install                       # installs both projects from the root
cp backend/.env.example backend/.env
pnpm db:dev                        # starts a local Prisma Postgres (leave running)
pnpm --filter backend db:deploy    # apply migrations to the local database
pnpm --filter backend db:seed      # load sample data
pnpm dev                           # runs backend and frontend together
```

## Everyday commands

Run everything from the repo root. Each command covers both projects, so you never need to remember which folder uses which tool.

| Command          | What it does                                                   |
| ---------------- | -------------------------------------------------------------- |
| `pnpm dev`       | Backend and frontend dev servers together                      |
| `pnpm lint`      | ESLint across the whole repo (`pnpm lint:fix` to auto-fix)     |
| `pnpm format`    | Prettier across the whole repo (`pnpm format:check` to verify) |
| `pnpm typecheck` | `tsc` for the backend, `vue-tsc` for the frontend              |
| `pnpm test`      | Backend tests (needs the local database running and seeded)    |
| `pnpm check`     | Format check, lint and typecheck: what CI runs before tests    |
| `pnpm build`     | Builds both projects                                           |

To run something in one project only: `pnpm --filter backend <script>` or `pnpm --filter frontend <script>`.

### How the tooling fits together

- **One ESLint config** ([eslint.config.js](eslint.config.js)) covers TypeScript and Vue files in both projects.
- **One Prettier config** ([.prettierrc.json](.prettierrc.json)) handles all formatting; ESLint does not check style.
- **One shared TypeScript base** ([tsconfig.base.json](tsconfig.base.json)) sets the strictness rules. Each project extends it and only adds its environment (Node or browser). The frontend uses `vue-tsc` only because plain `tsc` can't read `.vue` files.
- **VS Code** formats on save and applies ESLint fixes ([.vscode/settings.json](.vscode/settings.json)). Install the recommended extensions when prompted.
- **CI** ([.github/workflows/ci.yml](.github/workflows/ci.yml)) runs format check, lint, typecheck, tests (against a throwaway Postgres) and the frontend build on every push and pull request.

## Databases

| Environment | Database                              | Where `DATABASE_URL` is set              |
| ----------- | ------------------------------------- | ---------------------------------------- |
| Local       | `pnpm db:dev` (local Prisma Postgres) | `backend/.env` (gitignored)              |
| Preview     | Separate Prisma Postgres database     | Vercel env var, scoped to **Preview**    |
| Production  | Production Prisma Postgres database   | Vercel env var, scoped to **Production** |

Rules:

- `prisma migrate dev` (`pnpm --filter backend db:migrate`) only ever runs against the **local** database.
- Production and preview only get `prisma migrate deploy` (`pnpm --filter backend db:deploy`), which applies committed migrations and never resets data.
- `pnpm --filter backend db:reset` wipes and re-seeds the local database.

See [backend/documentation/SCHEMA_CHANGE.md](backend/documentation/SCHEMA_CHANGE.md) for the schema change workflow.

## Deploying on Vercel

Two Vercel projects point at this one repo. Each uses a different **Root Directory**:

| Vercel project | Root Directory | Output                                    |
| -------------- | -------------- | ----------------------------------------- |
| Frontend       | `frontend`     | Static files from `vite build`            |
| Backend        | `backend`      | Hono serverless functions (auto-detected) |

Vercel sees `pnpm-workspace.yaml` above the Root Directory, installs from the repo root using the single `pnpm-lock.yaml`, then builds only that project. Only the code a project imports ends up in its deployment.

Recommended settings in each Vercel project:

- **Settings → Build and Deployment → Root Directory**: enable _Include files outside the root directory in the Build Step_ (on by default for new projects).
- **Skip deployments when there are no changes to the root directory or its dependencies**: on, so a frontend-only commit doesn't redeploy the backend and vice versa.
- **Install Command** (optional, saves build time): `pnpm install --filter backend...` or `pnpm install --filter frontend...`.
- **Environment variables**: `DATABASE_URL` and `TMDB_TOKEN` on the backend, `VITE_API_BACKEND_URL` on the frontend, each with separate Production and Preview values.
