# Changing the database schema

How to change `prisma/schema.prisma` safely, from development through to the live site. All commands run from the **repo root**.

There are two databases: **development** (your machine and Vercel previews) and **live** (production). For how they fit together, see [How it all works](../../documentation/HOW_IT_WORKS.md#4-databases).

## The golden rules

1. **`migrate dev` and `db:reset` only ever run against the development database.** They can wipe the database they point at.
2. **The live database only ever gets `migrate deploy`.** It applies committed migrations and never resets anything.
3. **The live database URL never goes in `backend/.env`.** You only use it for one command at a time (step 7).
4. **Never edit a migration that has been applied to the live database.** Fix it with a new migration instead.
5. **After every schema change, run `db:generate`.** In Prisma 7, `migrate dev` no longer does this for you.

## 0. Before you start: check you're pointing at the development database

`migrate dev` uses whatever `DATABASE_URL` is in `backend/.env`. Make sure it's the development one, not live:

```sh
grep DATABASE_URL backend/.env
```

Compare it with the development database's connection string in the Prisma Console.

## 1. Edit the schema

Add or change the field in `backend/prisma/schema.prisma`, e.g. `genres String[]`.

## 2. Create the migration

```sh
pnpm --filter backend exec prisma migrate dev --name add_genres
```

This compares the schema with the development database, writes a new SQL file to `prisma/migrations/<timestamp>_add_genres/migration.sql`, and applies it to the development database. Preview deployments see the change straight away, because they use the same database.

> If Prisma says it needs to **reset** the database, the development database has drifted from the migration history (for example, a migration from another branch was applied and later deleted). Resetting wipes all development data, which you can re-seed. If you ever see this prompt and aren't certain you're on the development database, answer **no** and go back to step 0.

### Renaming or reshaping data: use `--create-only`

Prisma can't tell a rename from "delete one field, add another". If you rename `title` to `name`, the SQL it generates **drops the column and its data**. To avoid that, create the migration without applying it, fix the SQL, then apply it:

```sh
pnpm --filter backend exec prisma migrate dev --create-only --name rename_title
# edit the new migration.sql, e.g. replace the DROP/ADD pair with:
#   ALTER TABLE "Film" RENAME COLUMN "title" TO "name";
pnpm --filter backend exec prisma migrate dev
```

Use the same approach whenever existing rows need data moving or backfilling.

## 3. Regenerate the Prisma client

```sh
pnpm --filter backend db:generate
```

This updates the typed client in `src/generated/prisma` so your code can see the new fields. Without it, TypeScript reports the new fields as missing. (It also runs automatically after `pnpm install`.)

## 4. Review the SQL

Open the new `migration.sql` and read it. The migration files are committed to git and are the source of truth: reviewers check the SQL, not just the schema. Look out for:

| In the SQL                                    | Why it matters                                                       |
| --------------------------------------------- | -------------------------------------------------------------------- |
| `DROP COLUMN` / `DROP TABLE`                  | Deletes data. Intended? If it's a rename, see `--create-only` above. |
| `NOT NULL` on an existing table, no `DEFAULT` | Fails on the live database if the table already has rows.            |
| Changing a column's type                      | Can fail or lose precision on existing data.                         |
| Changing or removing enum values              | Fails if rows still use the old value.                               |

The development database may have less data than live, so a migration that works there can still fail on live. Think about what the live rows look like.

## 5. Update the code, seed and tests

- `pnpm typecheck` shows everywhere the change breaks the code.
- Update `prisma/seed.ts` if the new data is required or the tests rely on it.
- `pnpm test`. When you push, CI also runs every migration from scratch on an empty database, which proves the full history still works.

## 6. Commit

Commit `schema.prisma` and the new `migrations/<timestamp>_…` folder together, in the same commit as the code that uses them.

## 7. Apply to the live database

When the change is ready to release, apply it to the live database. `migrate deploy` runs any migration files the live database hasn't applied yet.

Point it at the live database by setting `DATABASE_URL` for that one command only. A variable set in the shell overrides `backend/.env`, because dotenv never overwrites one that's already set. Copy the URL from the backend Vercel project's **Production** environment variables or the Prisma Console.

**PowerShell:**

```powershell
$env:DATABASE_URL = "<live database URL>"
pnpm --filter backend exec prisma migrate status   # what's pending?
pnpm --filter backend db:deploy                    # apply it
Remove-Item Env:DATABASE_URL                       # back to development
```

**Git Bash:**

```sh
DATABASE_URL="<live database URL>" pnpm --filter backend exec prisma migrate status
DATABASE_URL="<live database URL>" pnpm --filter backend db:deploy
```

### Order matters: migrate first, then deploy the code

Run `migrate deploy` on the live database **before** merging to `main`, and make each migration work with the **old** code too. For example, add a new column as optional (or with a default) so the currently deployed code, which doesn't know about it, keeps working.

For a breaking change (renaming or removing something the live code uses), split it across releases:

1. **Expand:** add the new column and deploy code that writes to both old and new.
2. **Migrate:** copy existing data across.
3. **Contract:** deploy code that only uses the new column, then drop the old one in a later migration.

## When something goes wrong

| Situation                                            | What to do                                                                                                                  |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Migration is wrong and **not yet applied to live**   | Delete its folder, fix the schema, run `pnpm --filter backend db:reset` (it re-seeds too), then create the migration again. |
| Migration is wrong and **already applied to live**   | Don't edit or delete it. Fix the schema and create a new migration on top.                                                  |
| `migrate deploy` failed partway on the live database | Run `migrate status` to see the failed migration, fix the cause, then see Prisma's guide on `prisma migrate resolve`.       |
| TypeScript doesn't see a new field                   | `pnpm --filter backend db:generate`                                                                                         |

## Command reference

| Command (from repo root)                                   | Database             | What it does                                  |
| ---------------------------------------------------------- | -------------------- | --------------------------------------------- |
| `pnpm --filter backend exec prisma migrate dev --name <x>` | **development only** | Creates and applies a migration               |
| `pnpm --filter backend db:generate`                        | none                 | Regenerates the typed client                  |
| `pnpm --filter backend db:seed`                            | development          | Loads sample data                             |
| `pnpm --filter backend db:reset`                           | **development only** | Wipes, rebuilds from all migrations, re-seeds |
| `pnpm --filter backend exec prisma migrate status`         | either               | Shows applied vs pending migrations           |
| `pnpm --filter backend db:deploy`                          | live                 | Applies pending migrations; never resets      |
