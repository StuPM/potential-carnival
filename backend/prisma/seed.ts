import prisma from "../src/lib/prisma.js";

/**
 * Development seed data.
 *
 * Safe to re-run: each record is upserted by id and left alone if it already
 * exists, so nothing is duplicated or overwritten.
 */

type HistorySeed = {
  finished: string;
  rating: number;
  location?: string;
  review?: string;
};

type FilmSeed = {
  externalId: number;
  created: string;
  title: string;
  originalTitle?: string;
  originalLanguage: string;
  overview: string;
  posterPath: string;
  releaseDate: string;
  genres: string[];
  history: HistorySeed[];
};

type MangaSeed = {
  externalId: string;
  created: string;
  title: string;
  originalTitle: string;
  originalLanguage: string;
  overview: string;
  posterPath: string;
  releaseYear: number;
  genres: string[];
  history: HistorySeed[];
};

const films: FilmSeed[] = [
  {
    externalId: 603,
    created: "2026-02-12T16:25:47Z",
    title: "The Matrix",
    originalLanguage: "en",
    overview:
      "Set in the 22nd century, The Matrix tells the story of a computer hacker who joins a group of underground insurgents fighting the vast and powerful computers who now rule the earth.",
    posterPath: "/p96dm7sCMn4VYAStA6siNz30G1r.jpg",
    releaseDate: "1999-03-31",
    genres: ["action", "science fiction"],
    history: [{ finished: "2025-05-05", rating: 10, location: "cinema" }],
  },
  {
    externalId: 218,
    created: "2026-02-20T16:32:16Z",
    title: "The Terminator",
    originalLanguage: "en",
    overview:
      'In the post-apocalyptic future, reigning tyrannical supercomputers teleport a cyborg assassin known as the "Terminator" back to 1984 to kill Sarah Connor, whose unborn son is destined to lead insurgents against 21st century mechanical hegemony. Meanwhile, the human-resistance movement dispatches a lone warrior to safeguard Sarah. Can he stop the virtually indestructible killing machine?',
    posterPath: "/qvktm0BHcnmDpul4Hz01GIazWPr.jpg",
    releaseDate: "1984-10-26",
    genres: ["action", "thriller", "science fiction"],
    history: [{ finished: "2026-05-05", rating: 10, location: "cinema" }],
  },
  {
    externalId: 157336,
    created: "2026-03-01T20:10:00Z",
    title: "Interstellar",
    originalLanguage: "en",
    overview:
      "The adventures of a group of explorers who make use of a newly discovered wormhole to surpass the limitations on human space travel and conquer the vast distances involved in an interstellar voyage.",
    posterPath: "/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg",
    releaseDate: "2014-11-05",
    genres: ["adventure", "drama", "science fiction"],
    history: [
      { finished: "2024-11-09", rating: 9, location: "cinema" },
      {
        finished: "2026-03-01",
        rating: 10,
        location: "home",
        review: "Even better the second time. The docking scene still gets me.",
      },
    ],
  },
  {
    externalId: 27205,
    created: "2026-03-08T21:45:00Z",
    title: "Inception",
    originalLanguage: "en",
    overview:
      "Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets, is offered a chance to regain his old life as payment for a task considered to be impossible: inception.",
    posterPath: "/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg",
    releaseDate: "2010-07-15",
    genres: ["action", "science fiction", "adventure"],
    history: [{ finished: "2026-02-08", rating: 8, location: "home" }],
  },
  {
    externalId: 129,
    created: "2026-03-22T14:00:00Z",
    title: "Spirited Away",
    originalTitle: "åƒã¨åƒå°‹ã®ç¥žéš ã—",
    originalLanguage: "ja",
    overview:
      "A young girl, Chihiro, becomes trapped in a strange new world of spirits. When her parents undergo a mysterious transformation, she must call upon the courage she never knew she had to free her family.",
    posterPath: "/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg",
    releaseDate: "2001-07-20",
    genres: ["animation", "family", "fantasy"],
    history: [
      {
        finished: "2026-01-22",
        rating: 9,
        location: "home",
        review: "Beautiful from start to finish.",
      },
    ],
  },
  {
    externalId: 155,
    created: "2026-04-04T22:30:00Z",
    title: "The Dark Knight",
    originalLanguage: "en",
    overview:
      "Batman raises the stakes in his war on crime. With the help of Lt. Jim Gordon and District Attorney Harvey Dent, Batman sets out to dismantle the remaining criminal organizations that plague the streets. The partnership proves to be effective, but they soon find themselves prey to a reign of chaos unleashed by a rising criminal mastermind known to the terrified citizens of Gotham as the Joker.",
    posterPath: "/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    releaseDate: "2008-07-16",
    genres: ["drama", "action", "crime", "thriller"],
    history: [{ finished: "2026-04-04", rating: 9 }],
  },
  {
    externalId: 680,
    created: "2026-04-19T23:05:00Z",
    title: "Pulp Fiction",
    originalLanguage: "en",
    overview:
      "A burger-loving hit man, his philosophical partner, a drug-addled gangster's moll and a washed-up boxer converge in this sprawling, comedic crime caper. Their adventures unfurl in three stories that ingeniously trip back and forth in time.",
    posterPath: "/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg",
    releaseDate: "1994-09-10",
    genres: ["thriller", "crime"],
    history: [
      {
        finished: "2026-06-18",
        rating: 7,
        location: "home",
        review: "Great dialogue, a bit long in places.",
      },
    ],
  },
  {
    externalId: 78,
    created: "2026-05-10T19:20:00Z",
    title: "Blade Runner",
    originalLanguage: "en",
    overview:
      "In the smog-choked dystopian Los Angeles of 2019, blade runner Rick Deckard is called out of retirement to terminate a quartet of replicants who have escaped to Earth seeking their creator for a way to extend their short life spans.",
    posterPath: "/63N9uy8nd9j7Eog2axPQ8lbr3Wj.jpg",
    releaseDate: "1982-06-25",
    genres: ["science fiction", "drama", "thriller"],
    history: [{ finished: "2026-07-22", rating: 8, location: "cinema" }],
  },
  {
    externalId: 238,
    created: "2026-06-02T20:00:00Z",
    title: "The Godfather",
    originalLanguage: "en",
    overview:
      "Spanning the years 1945 to 1955, a chronicle of the fictional Italian-American Corleone crime family. When organized crime family patriarch, Vito Corleone barely survives an attempt on his life, his youngest son, Michael steps in to take care of the would-be killers, launching a campaign of bloody revenge.",
    posterPath: "/3bhkrj58Vtu7enYsRolD1fZdja1.jpg",
    releaseDate: "1972-03-14",
    genres: ["drama", "crime"],
    history: [{ finished: "2026-07-14", rating: 10, location: "home" }],
  },
  {
    externalId: 550,
    created: "2026-06-28T21:15:00Z",
    title: "Fight Club",
    originalLanguage: "en",
    overview:
      'A ticking-time-bomb insomniac and a slippery soap salesman channel primal male aggression into a shocking new form of therapy. Their concept catches on, with underground "fight clubs" forming in every town, until an eccentric gets in the way and ignites an out-of-control spiral toward oblivion.',
    posterPath: "/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg",
    releaseDate: "1999-10-15",
    genres: ["drama"],
    history: [
      { finished: "2023-02-14", rating: 8, location: "home" },
      { finished: "2026-07-09", rating: 7, location: "home" },
    ],
  },
];

// MangaDex ids. Cover filenames are placeholders; swap in real ones if the
// frontend needs to load the images.
const manga: MangaSeed[] = [
  {
    externalId: "a77742b1-befd-49a4-bff5-1ad4e6b0ef7b",
    created: "2026-04-12T10:00:00Z",
    title: "Chainsaw Man",
    originalTitle: "ãƒã‚§ãƒ³ã‚½ãƒ¼ãƒžãƒ³",
    originalLanguage: "ja",
    overview:
      "Denji has a simple dream: to live a happy and peaceful life, spending time with a girl he likes. This is a far cry from reality, however, as Denji is forced by the yakuza into killing devils in order to pay off his crushing debts.",
    posterPath: "chainsaw-man-cover.jpg",
    releaseYear: 2018,
    genres: ["action", "comedy", "horror"],
    history: [{ finished: "2025-12-12", rating: 9, location: "kindle" }],
  },
  {
    externalId: "801513ba-a712-498c-8f57-cae55b38cc92",
    created: "2026-05-20T09:30:00Z",
    title: "Berserk",
    originalTitle: "ãƒ™ãƒ«ã‚»ãƒ«ã‚¯",
    originalLanguage: "ja",
    overview:
      "Guts, a former mercenary now known as the Black Swordsman, is out for revenge. After a tumultuous childhood, he finally finds someone he respects and believes he can trust, only to have everything fall apart.",
    posterPath: "berserk-cover.jpg",
    releaseYear: 1989,
    genres: ["action", "drama", "fantasy", "horror"],
    history: [
      {
        finished: "2026-06-05",
        rating: 10,
        location: "paperback",
        review: "The Golden Age arc is incredible.",
      },
    ],
  },
  {
    externalId: "a1c7c817-4e59-43b7-9365-09675a149a6f",
    created: "2026-07-01T12:00:00Z",
    title: "One Piece",
    originalTitle: "ãƒ¯ãƒ³ãƒ”ãƒ¼ã‚¹",
    originalLanguage: "ja",
    overview:
      "Gol D. Roger, a man referred to as the Pirate King, was set to be executed by the World Government. Before his death, he revealed that he had hidden his treasure, the One Piece. Years later, Monkey D. Luffy sets out to find it and become the next Pirate King.",
    posterPath: "one-piece-cover.jpg",
    releaseYear: 1997,
    genres: ["action", "adventure", "comedy"],
    history: [{ finished: "2026-07-01", rating: 8 }],
  },
];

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
