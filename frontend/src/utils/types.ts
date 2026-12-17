export type mediaRecord = {
  created: string;
  finished: string;
  id: string;
  location: string | null; // e.g. cinema, home, kindle, paperback
  media: innerMediaRecord;
  mediaId: string;
  rating: number; // 0-10, shown as 0-5 stars
  review: string | null;
};

type innerMediaRecord = {
  type: MediaType;
  title: string;
  originalLanguage: string;
  originalTitle: string;
  overview: string;
  posterPath: string;
  releaseDate: string;
  genres: string[];
  // director: string; // TODO
};

type MediaType = "film" | "manga" | "book";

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
