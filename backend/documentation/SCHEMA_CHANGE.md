# Changing the database schema

How to change `prisma/schema.prisma` safely, from your machine through to production. All commands run from the **repo root**.

For how the databases fit together, see [How it all works](../../documentation/HOW_IT_WORKS.md#4-databases).

## The golden rules

1. **`migrate dev` only ever runs against your local database.** It can reset (wipe) the database it points at.
2. **Preview and production only ever get `migrate deploy`.** It applies committed migrations and never resets anything.
3. **Never edit a migration that has been deployed anywhere.** Fix it with a new migration instead.
4. **After every schema change, run `db:generate`.** In Prisma 7, `migrate dev` no longer does this for you.

## 0. Before you start: check you're pointing at the local database

`migrate dev` uses whatever `DATABASE_URL` is in `backend/.env`. Make sure it's the local one:

```sh
# should print localhost:51214, never a hosted URL
grep DATABASE_URL backend/.env
```

Then start the local database in its own terminal and leave it running:

```sh
pnpm db:dev
```

## 1. Edit the schema

Add or change the field in `backend/prisma/schema.prisma`, e.g. `genres String[]`.

## 2. Create the migration

```sh
pnpm --filter backend exec prisma migrate dev --name add_genres
```

This compares the schema with your local database, writes a new SQL file to `prisma/migrations/<timestamp>_add_genres/migration.sql`, and applies it locally.

> If Prisma says it needs to **reset** the database, that's because your local database has drifted from the migration history. Resetting is fine locally (you lose only local data, and can re-seed). If you ever see this prompt and you aren't sure which database you're connected to, answer **no** and go back to step 0.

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
| `NOT NULL` on an existing table, no `DEFAULT` | Fails on deploy if the table already has rows.                       |
| Changing a column's type                      | Can fail or lose precision on existing data.                         |
| Changing or removing enum values              | Fails if rows still use the old value.                               |

## 5. Update the code, seed and tests

- `pnpm typecheck` shows everywhere the change breaks the code.
- Update `prisma/seed.ts` if the new data is required or the tests rely on it.
- `pnpm --filter backend db:reset` rebuilds the local database from all migrations. Run `pnpm --filter backend db:seed` afterwards if the seed data is missing. This proves the migrations work from scratch, which is exactly what CI does.
- `pnpm test`

## 6. Commit

Commit `schema.prisma` and the new `migrations/<timestamp>_…` folder together, in the same commit as the code that uses them.

## 7. Apply to preview, then production

`migrate deploy` runs any migration files the target database hasn't applied yet. Point it at the hosted database by setting `DATABASE_URL` for that one command. A variable set in the shell overrides `backend/.env`, because dotenv never overwrites one that's already set.

Copy the URL from the Vercel project's environment variables (Preview or Production) or the Prisma Console.

**PowerShell:**

```powershell
$env:DATABASE_URL = "<preview or production URL>"
pnpm --filter backend exec prisma migrate status   # what's pending?
pnpm --filter backend db:deploy                    # apply it
Remove-Item Env:DATABASE_URL                       # back to local
```

**Git Bash:**

```sh
DATABASE_URL="<preview or production URL>" pnpm --filter backend exec prisma migrate status
DATABASE_URL="<preview or production URL>" pnpm --filter backend db:deploy
```

Do preview first, check the preview deployment works, then production.

### Order matters: migrate first, then deploy the code

Run `migrate deploy` on production **before** the new code goes live, and make each migration work with the **old** code too. For example, add a new column as optional (or with a default) so the currently deployed code, which doesn't know about it, keeps working.

For a breaking change (renaming or removing something the live code uses), split it across releases:

1. **Expand:** add the new column and deploy code that writes to both old and new.
2. **Migrate:** copy existing data across.
3. **Contract:** deploy code that only uses the new column, then drop the old one in a later migration.

## When something goes wrong

| Situation                                            | What to do                                                                                                            |
| ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Migration is wrong and **not deployed anywhere** yet | Delete its folder, fix the schema, run `pnpm --filter backend db:reset`, then create the migration again.             |
| Migration is wrong and **already deployed**          | Don't edit or delete it. Fix the schema and create a new migration on top.                                            |
| `migrate deploy` failed partway on a hosted database | Run `migrate status` to see the failed migration, fix the cause, then see Prisma's guide on `prisma migrate resolve`. |
| TypeScript doesn't see a new field                   | `pnpm --filter backend db:generate`                                                                                   |

## Command reference

| Command (from repo root)                                   | Database                           | What it does                             |
| ---------------------------------------------------------- | ---------------------------------- | ---------------------------------------- |
| `pnpm db:dev`                                              | local                              | Starts the local Prisma Postgres         |
| `pnpm --filter backend exec prisma migrate dev --name <x>` | **local only**                     | Creates and applies a migration          |
| `pnpm --filter backend db:generate`                        | none                               | Regenerates the typed client             |
| `pnpm --filter backend db:seed`                            | whichever `DATABASE_URL` points at | Loads sample data                        |
| `pnpm --filter backend db:reset`                           | **local only**                     | Wipes and rebuilds from all migrations   |
| `pnpm --filter backend exec prisma migrate status`         | any                                | Shows applied vs pending migrations      |
| `pnpm --filter backend db:deploy`                          | preview, production                | Applies pending migrations; never resets |
