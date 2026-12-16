/**
 * Origins every environment accepts: local Vite dev server and the live frontend.
 * Extra origins (e.g. Vercel preview frontends) come from the CORS_ALLOWED_ORIGINS env var.
 */
export const DEFAULT_ALLOWED_ORIGINS = [
  "http://localhost:5173",
  "https://trackmyfilms.spmcgee.dev",
];

/** Splits a comma-separated env var value into trimmed, non-empty origin patterns. */
export const parseOriginList = (value: string | undefined): string[] =>
  (value ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

/**
 * Turns origin patterns into a matcher. A `*` matches any run of letters, digits
 * and hyphens, but never a dot, so it can't cross into another domain.
 *
 *   "https://trackmyfilms-*-myteam.vercel.app"
 *     matches  https://trackmyfilms-abc123-myteam.vercel.app
 *     matches  https://trackmyfilms-git-develop-myteam.vercel.app
 *     rejects  https://evil.com
 */
export const createOriginMatcher = (patterns: string[]) => {
  const regexes = patterns.map((pattern) => {
    const escaped = pattern
      .replace(/[.+?^${}()|[\]\\]/g, "\\$&")
      .replace(/\*/g, "[a-z0-9-]+");
    return new RegExp(`^${escaped}$`, "i");
  });

  return (origin: string): boolean =>
    regexes.some((regex) => regex.test(origin));
};
