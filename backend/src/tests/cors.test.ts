import { describe, expect, it } from "vitest";
import {
  DEFAULT_ALLOWED_ORIGINS,
  createOriginMatcher,
  parseOriginList,
} from "../lib/cors.js";

describe("CORS origins", () => {
  it("allows the default origins", () => {
    const isAllowed = createOriginMatcher(DEFAULT_ALLOWED_ORIGINS);

    expect(isAllowed("http://localhost:5173")).toBe(true);
    expect(isAllowed("https://trackmyfilms.spmcgee.dev")).toBe(true);
    expect(isAllowed("https://evil.com")).toBe(false);
  });

  it("matches Vercel preview URLs with a wildcard", () => {
    const isAllowed = createOriginMatcher([
      "https://trackmyfilms-*-myteam.vercel.app",
    ]);

    expect(isAllowed("https://trackmyfilms-abc123-myteam.vercel.app")).toBe(
      true,
    );
    expect(
      isAllowed("https://trackmyfilms-git-develop-myteam.vercel.app"),
    ).toBe(true);
    expect(isAllowed("https://trackmyfilms-myteam.vercel.app")).toBe(false);
  });

  it("never lets a wildcard cross a dot into another domain", () => {
    const isAllowed = createOriginMatcher(["https://*.spmcgee.dev"]);

    expect(isAllowed("https://dev.spmcgee.dev")).toBe(true);
    expect(isAllowed("https://evil.com/.spmcgee.dev")).toBe(false);
    expect(isAllowed("https://spmcgee.dev.evil.com")).toBe(false);
  });

  it("treats dots in patterns literally", () => {
    const isAllowed = createOriginMatcher(["https://trackmyfilms.spmcgee.dev"]);

    expect(isAllowed("https://trackmyfilmsXspmcgee.dev")).toBe(false);
  });

  it("parses a comma-separated env value", () => {
    expect(parseOriginList(" https://a.dev , ,https://b.dev ")).toEqual([
      "https://a.dev",
      "https://b.dev",
    ]);
    expect(parseOriginList(undefined)).toEqual([]);
  });
});
