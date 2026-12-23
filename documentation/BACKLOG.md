# Backlog

Follow-up work that was deliberately left out of a change, with why it matters. Tick items off, or delete them, as they are done.

## Item drawer

- [ ] **Store runtime and TMDB score on `Film`.** Neither is in the database, so the drawer can't show "1 hr 40 min" or the TMDB score from the design. Add `runtime` and `voteAverage` columns (migration), save them when a film is added, then show them next to the year.
- [ ] **Store director / author.** The drawer shows a `[Director]` / `[Author]` placeholder next to the release year. For films, TMDB's `/movie/{id}/credits` lists the crew (take `job: "Director"`). For manga, the MangaDex search already includes `author` relationships. Store it when an item is added.
- [ ] **Send `backdropPath` when adding a film.** The API accepts and stores it (TMDB's `backdrop_path`), but the add-film flow needs to pass it through; films added without one just show no backdrop.
- [ ] **"Add a review" button.** An entry with no review shows "No review yet". The design has a button there instead, but it needs an edit flow and admin login first.
- [ ] **Desktop layout for the drawer.** It slides up from the bottom at every screen size. On wide screens a side panel, or a capped width, may read better.

## Backend

- [ ] **Sort history newest first in the backend.** `GET /{type}/{id}?include=history` returns history in no fixed order. Add `orderBy: { finished: "desc" }` to the `mediaHistory` include in `backend/src/routes/factory.ts`, then remove the sort in `frontend/src/components/ItemDrawer.vue` (marked with a TODO).
- [ ] **Calculate `firstViewing` and `viewingCount` in the backend for each `/media` entry.** The frontend works out rewatches from every loaded record (`rewatchIds` in `frontend/src/store/pinia.ts`), which breaks once `/media` is paginated. Calculate both at request time: group the page's titles to get each one's earliest `finished` date and count. Don't store them, so they stay correct after edits and deletes. Then switch the grid's folded corner and the drawer's badge to these fields and remove `rewatchIds`.
- [ ] **Remove `Film.watchedCount`.** It's stored once and nothing updates it when a watch is edited or deleted, so it drifts. Replace it with `viewingCount` (above).
- [ ] **Allow short ids in `idParamSchema`.** `backend/src/schemas/factory.schema.ts` requires at least 3 characters, so films with short TMDB ids (e.g. Blade Runner, `78`) can't be fetched and the drawer shows "Couldn't load history".

## Deployment

- [ ] **Run migrations automatically on deploy.** Migrations are applied by hand with `db:deploy` (see `backend/documentation/SCHEMA_CHANGE.md`). Running `prisma migrate deploy` in the backend build would stop a Preview or Production deploy from reaching a database that's missing tables. Hold off until you're comfortable with migrations reaching the live database automatically on every production deploy.
