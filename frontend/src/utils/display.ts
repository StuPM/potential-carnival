import type { innerMediaRecord, MediaType } from "./types";

/** 0-10 rating as stars, e.g. 7 → ★★★½ */
export const stars = (rating: number) => "★".repeat(Math.floor(rating / 2)) + (rating % 2 ? "½" : "");

/** Poster image for a title, or undefined when there isn't one */
export const posterUrl = (media: innerMediaRecord) => {
  if (!media.posterPath) return undefined;
  if (media.type === "film") return "https://image.tmdb.org/t/p/w342" + media.posterPath;
  if (media.type === "manga")
    return `https://uploads.mangadex.org/covers/${media.externalId}/${media.posterPath}.256.jpg`;
  return undefined;
};

/** Wide backdrop image for a film, or undefined when there isn't one */
export const backdropUrl = (media: innerMediaRecord) =>
  media.type === "film" && media.backdropPath ? "https://image.tmdb.org/t/p/w780" + media.backdropPath : undefined;

/** Muted colour picked from the title, so posterless tiles keep the same colour between visits */
export const fallbackColour = (title: string) => {
  let hash = 0;
  for (const char of title) hash = (hash * 31 + char.charCodeAt(0)) % 360;
  return `hsl(${hash} 30% 32%)`;
};

export const capitalise = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export const typeDisplay: Record<MediaType, { label: string; icon: string; first: string; creator: string }> = {
  film: { label: "Film", icon: "i-lucide-film", first: "First viewing", creator: "Director" },
  manga: { label: "Manga", icon: "i-lucide-book-open", first: "First read", creator: "Author" },
  book: { label: "Book", icon: "i-lucide-book", first: "First read", creator: "Author" },
};
