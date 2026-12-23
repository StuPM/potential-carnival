/** One watch / read of a title (a MediaHistory row) */
export type historyEntry = {
  created: string;
  finished: string;
  id: string;
  location: string | null; // e.g. cinema, home, kindle, paperback
  mediaId: string;
  rating: number; // 0-10, shown as 0-5 stars
  review: string | null;
};

/** A history entry with its title's details, as returned by GET /media */
export type mediaRecord = historyEntry & {
  media: innerMediaRecord;
};

/** GET /{type}/{externalId}?include=history */
export type mediaWithHistory = {
  id: string;
  type: MediaType;
  created: string;
  mediaHistory: historyEntry[];
};

export type innerMediaRecord = {
  id: string; // e.g. film-603
  externalId: number | string; // TMDB id for films, MangaDex id for manga
  type: MediaType;
  title: string;
  originalLanguage: string;
  originalTitle: string;
  overview: string;
  posterPath: string;
  backdropPath?: string | null; // films only, wide 16:9 still
  releaseDate: string;
  genres: string[];
  // director: string; // TODO
};

export type MediaType = "film" | "manga" | "book";

export type filterTag = "All" | "film" | "book";

/** Raw response from GET /stats. Dates are ISO strings, missing when there are no entries. */
export type statsResponse = {
  firstCreated?: string;
  lastCreated?: string;
  totalEntries: number;
};

export type apiStats = {
  firstCreated: number;
  lastCreated: string;
  totalEntries: number;
  prefix: string;
  daysAgo: number;
  suffix: string;
};
