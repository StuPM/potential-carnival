import prisma from "../src/lib/prisma.js";
import { films, manga, type HistorySeed } from "./seed-data.js";

/**
 * Inserts the development seed data from `seed-data.ts`.
 *
 * Safe to re-run: each record is upserted by id and left alone if it already
 * exists, so nothing is duplicated or overwritten. Use `db:reset` to apply changes to existing records.
 */

const toHistory = (history: HistorySeed[]) => history.map((h) => ({ ...h, finished: new Date(h.finished) }));

async function main() {
  for (const f of films) {
    const id = `film-${f.externalId}`;
    await prisma.media.upsert({
      where: { id },
      update: {},
      create: {
        id,
        type: "film",
        created: new Date(f.created),
        film: {
          create: {
            externalId: f.externalId,
            title: f.title,
            originalTitle: f.originalTitle ?? f.title,
            originalLanguage: f.originalLanguage,
            overview: f.overview,
            posterPath: f.posterPath,
            backdropPath: f.backdropPath ?? null,
            releaseDate: new Date(f.releaseDate),
            watchedCount: f.history.length,
            genres: f.genres,
          },
        },
        mediaHistory: { create: toHistory(f.history) },
      },
    });
  }

  for (const m of manga) {
    const id = `manga-${m.externalId}`;
    await prisma.media.upsert({
      where: { id },
      update: {},
      create: {
        id,
        type: "manga",
        created: new Date(m.created),
        manga: {
          create: {
            externalId: m.externalId,
            title: m.title,
            originalTitle: m.originalTitle,
            originalLanguage: m.originalLanguage,
            overview: m.overview,
            posterPath: m.posterPath,
            releaseDate: new Date(m.releaseYear, 0, 1), // MangaDex only stores the year
            genres: m.genres,
          },
        },
        mediaHistory: { create: toHistory(m.history) },
      },
    });
  }

  console.log(`Seeded ${films.length} films and ${manga.length} manga.`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
