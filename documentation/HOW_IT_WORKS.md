# How it all works

This explains how the repo is put together: what each tool does, how the pieces connect, and what happens between saving a file and it going live. For the quick command list, see the [root README](../README.md).

## The big picture

```
potential-carnival/
├── package.json            ← root: shared tools (ESLint, Prettier) and commands for both projects
├── pnpm-workspace.yaml     ← tells pnpm "backend and frontend are one workspace"
├── pnpm-lock.yaml          ← the ONE lockfile for everything
├── tsconfig.base.json      ← shared TypeScript strictness rules
├── eslint.config.js        ← the ONE lint config (TS + Vue)
├── .prettierrc.json        ← the ONE formatting config
├── .github/workflows/ci.yml← checks every push and pull request
├── backend/                ← Hono API + Prisma (deployed as Vercel functions)
└── frontend/               ← Vue + Vite (deployed as static files on Vercel)
```

The frontend calls the backend over HTTP (`VITE_API_BACKEND_URL`). The backend talks to Postgres through Prisma. They are deployed separately but live in one repo and share one set of tools.

## 1. The pnpm workspace

A **workspace** is one repo that contains several packages. pnpm treats `backend` and `frontend` as members of the same project:

- **One install.** `pnpm install` at the root installs both projects' dependencies. Packages are stored once in the root `node_modules/.pnpm` and linked into each project, so nothing is downloaded twice.
- **One lockfile.** `pnpm-lock.yaml` at the root pins exact versions for both projects, so everyone (you, CI, Vercel) installs the same thing.
- **One pnpm version.** `"packageManager": "pnpm@10.34.5"` in the root `package.json` pins it. `corepack enable` makes your machine use that version automatically.

Each project still has its own `package.json` listing **its own** dependencies. The frontend never gets Hono, and the backend never gets Vue, in its build output.

### How root commands fan out

Root scripts call into the projects:

| You run          | What actually happens                                                  |
| ---------------- | ---------------------------------------------------------------------- |
| `pnpm dev`       | Runs `dev` in backend **and** frontend at the same time (`--parallel`) |
| `pnpm typecheck` | Runs each project's `typecheck` script (`pnpm -r` = "recursive")       |
| `pnpm test`      | Runs `test` in every project that has one (currently just the backend) |
| `pnpm lint`      | Runs ESLint **once** from the root over the whole repo                 |
| `pnpm format`    | Runs Prettier **once** from the root over the whole repo               |

To target one project, use `--filter`:

```sh
pnpm --filter backend db:seed
pnpm --filter frontend build
pnpm --filter backend add zod        # add a dependency to the backend only
pnpm add -D -w some-tool             # add a shared tool to the root (-w = workspace root)
```

## 2. Who checks what

Three tools look at your code. Each has one job, and they don't overlap:

| Tool           | Job                                          | Example it catches                          | Config                                      |
| -------------- | -------------------------------------------- | ------------------------------------------- | ------------------------------------------- |
| **Prettier**   | How code _looks_ (spacing, quotes, wrapping) | Inconsistent indentation                    | [.prettierrc.json](../.prettierrc.json)     |
| **ESLint**     | Code _quality_ patterns and likely bugs      | Missing `:key` on `v-for`, unused variables | [eslint.config.js](../eslint.config.js)     |
| **TypeScript** | Whether the _types_ line up                  | Calling `client.films` when it's `film`     | [tsconfig.base.json](../tsconfig.base.json) |

`eslint-config-prettier` (last in the ESLint config) switches off every ESLint rule about style, so ESLint and Prettier never argue.

### Why there are two type checkers

This was the confusing part before. There is still `tsc` for the backend and `vue-tsc` for the frontend, but now **only because of file types**:

- `tsc` is the standard TypeScript compiler. It can't read `.vue` files.
- `vue-tsc` is `tsc` with Vue support added. It's needed because the frontend has `.vue` files.

Both read the same rules from `tsconfig.base.json`, so the same mistake is an error in both projects. Each project's tsconfig only adds what's specific to it:

| File                                                          | Adds                                              |
| ------------------------------------------------------------- | ------------------------------------------------- |
| [backend/tsconfig.json](../backend/tsconfig.json)             | Node modules (`NodeNext`), Node types             |
| [frontend/tsconfig.app.json](../frontend/tsconfig.app.json)   | Browser (DOM) types, Vue defaults, Vite types     |
| [frontend/tsconfig.node.json](../frontend/tsconfig.node.json) | Settings for `vite.config.ts`, which runs in Node |

You don't need to remember any of this: `pnpm typecheck` runs the right one in each project.

### In VS Code

[.vscode/settings.json](../.vscode/settings.json) makes the editor do the work as you go:

- **On save**: Prettier formats the file and ESLint auto-fixes what it can.
- **As you type**: ESLint and TypeScript errors are underlined.

Install the recommended extensions when VS Code prompts (Vue, ESLint, Prettier, EditorConfig, Prisma).

### Line endings

Windows uses CRLF line endings, Linux and macOS use LF. [.gitattributes](../.gitattributes) forces LF for every file, so your machine, CI (Linux) and Vercel (Linux) all see identical files and Prettier doesn't flag every file on Windows.

## 3. Configuration and secrets

The backend reads settings from environment variables:

1. `dotenv` loads `backend/.env` into `process.env` (locally only; this file is gitignored).
2. [backend/src/lib/env.ts](../backend/src/lib/env.ts) validates them with ArkType when the app starts. If `DATABASE_URL` or `TMDB_TOKEN` is missing, the app stops immediately with a clear message instead of failing later.
3. On Vercel there's no `.env` file. Variables come from the project's settings, and dotenv never overrides a variable that's already set.

[backend/.env.example](../backend/.env.example) is the template: copy it to `backend/.env`.

The frontend only sees variables starting with `VITE_`, and Vite bakes them into the built files at build time. Never put secrets in a `VITE_` variable, because anyone can read them in the browser.

## 4. Databases

There are two hosted Prisma Postgres databases. They never share data:

| Database        | Used by                                                       | `DATABASE_URL` set in                            |
| --------------- | ------------------------------------------------------------- | ------------------------------------------------ |
| **Development** | Your machine while developing, and Vercel preview deployments | `backend/.env`, and Vercel's **Preview** env var |
| **Live**        | The production site only                                      | Vercel's **Production** env var only             |

Which one the backend uses depends only on `DATABASE_URL`. There's nothing to start or run on your machine: as long as `backend/.env` holds the development URL, `pnpm dev` and `pnpm test` talk to the development database over the internet.

Because your machine and preview deployments share the development database, anything you do to it (seeding, resetting, a new migration) shows up in previews too. That's usually what you want: a branch with a new migration gets a preview that already has the new tables.

CI uses neither. GitHub Actions starts its own temporary Postgres for each run, applies the migrations and seed, runs the tests, and throws it away. There's nothing to manage, and tests can never change real data.

### How schema changes flow

```
schema.prisma ──migrate dev──▶ migrations/<timestamp>_name/migration.sql ──git──▶ migrate deploy ──▶ live
   (you edit)   (development DB)        (committed, reviewed)                    (never resets data)
```

- **`migrate dev`** compares your schema with the development database, writes a new SQL migration file, and applies it there. Development only.
- **The migration files** are the source of truth. They're committed and reviewed like code.
- **`migrate deploy`** applies any migration files the target database hasn't run yet. It's the only command that should ever touch the live database.

`pnpm --filter backend db:reset` wipes the development database, rebuilds it from the migrations and re-seeds it. It deletes all development data (previews included). Prisma 7's `migrate reset` no longer seeds on its own, so the script runs `db seed` straight after.

Full steps: [backend/documentation/SCHEMA_CHANGE.md](../backend/documentation/SCHEMA_CHANGE.md).

### The generated Prisma client

Prisma writes a typed client to `backend/src/generated/prisma` (gitignored). It's regenerated:

- automatically after every `pnpm install` (the backend's `postinstall` script)
- manually with `pnpm --filter backend db:generate`, which you need after changing `schema.prisma` (Prisma 7's `migrate dev` no longer does it for you)

If TypeScript says a field doesn't exist that you know is in the schema, the client is out of date: run `db:generate`.

## 5. Tests

Backend tests use Vitest, and there are two kinds:

- **Unit tests** (`lib.test.ts`) test plain functions. They need nothing else.
- **Integration tests** (`films.test.ts`) call the real Hono app with `testClient`, which hits a real database. They expect the seed data to be there (for example The Matrix, `film-603`).

On your machine, `pnpm test` runs against the development database, so it needs the seed data there (`pnpm --filter backend db:seed` if it's missing). In CI they run against the temporary database instead. `pnpm --filter backend dev:test` runs Vitest in watch mode.

## 6. CI (GitHub Actions)

[.github/workflows/ci.yml](../.github/workflows/ci.yml) runs on every push to `main` or `develop` and on every pull request:

1. Install with `--frozen-lockfile` (fails if `package.json` and the lockfile disagree)
2. `pnpm format:check`: is everything formatted?
3. `pnpm lint`: any ESLint errors?
4. `pnpm typecheck`: any type errors in either project?
5. Start a temporary Postgres, run `migrate deploy` and the seed (this also proves the migrations work on an empty database)
6. `pnpm test`
7. Build the frontend

If any step fails, the pull request shows a red cross. It's the same as running `pnpm check && pnpm test` locally, so run that before pushing to avoid surprises.

## 7. Deploying on Vercel

Two Vercel projects are connected to this one repo:

| Vercel project | Root Directory | Builds                      | Serves                          |
| -------------- | -------------- | --------------------------- | ------------------------------- |
| Frontend       | `frontend`     | `vue-tsc -b && vite build`  | Static HTML/CSS/JS from `dist/` |
| Backend        | `backend`      | `tsc --noEmit` (type check) | Hono as serverless functions    |

What happens when you push:

1. GitHub tells Vercel about the new commit.
2. Each project checks whether anything in its folder (or its dependencies) changed, and skips the deployment if not.
3. Vercel sees `pnpm-workspace.yaml` above the Root Directory, so it installs from the repo root using the shared lockfile.
4. It runs that project's `build` script. A type error now fails the deployment, so broken code can't go live.
5. It deploys only what the project needs. For the backend, Vercel traces imports from `src/index.ts` and bundles just those files, so frontend packages never end up in the functions.

Pushes to `main` go to production and use the live database. Every other branch gets a preview URL, which uses the Preview environment variables and so the development database.

**Migrations aren't run automatically on deploy yet.** The development database already has them (`migrate dev` applied them). When a release includes a new migration, run `migrate deploy` against the live database before the new code goes live. See step 7 of [SCHEMA_CHANGE.md](../backend/documentation/SCHEMA_CHANGE.md#7-apply-to-the-live-database).

## 8. A typical change, start to finish

```sh
git switch -c feature/add-books     # 1. branch
pnpm dev                            # 2. backend + frontend dev servers (development DB)
# … edit code; VS Code formats and lint-fixes on save …
pnpm check                          # 3. format check + lint + typecheck
pnpm test                           # 4. tests against the development DB
git commit -am "Add books"          # 5. commit
git push                            # 6. CI runs; Vercel builds a preview
# open a pull request → CI green → merge to main → production deploy
```

## Troubleshooting

| Symptom                                         | Likely cause and fix                                                                |
| ----------------------------------------------- | ----------------------------------------------------------------------------------- |
| `Invalid enviornment: DATABASE_URL must be…`    | `backend/.env` missing or empty: copy `.env.example`                                |
| Tests fail with connection errors               | `DATABASE_URL` in `backend/.env` is wrong, or you're offline                        |
| Tests fail with 404 or missing records          | Database not seeded: `pnpm --filter backend db:seed`                                |
| TypeScript says a Prisma field doesn't exist    | Client out of date: `pnpm --filter backend db:generate`                             |
| Prettier flags every file                       | CRLF line endings; check `.gitattributes` is present, then re-checkout the files    |
| CI fails at install with "lockfile out of date" | You edited a `package.json` by hand: run `pnpm install` and commit `pnpm-lock.yaml` |
| Lint passes locally but fails in CI             | Unsaved or unformatted files: run `pnpm check` before pushing                       |
