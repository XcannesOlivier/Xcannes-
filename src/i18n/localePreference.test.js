import { describe, expect, it, vi } from "vitest";
import { getLocalePreference, getLocaleRedirect } from "./localePreference";

describe("website language preference", () => {
  it("prioritizes an explicit selection, including English", () => {
    expect(getLocalePreference({ cookie: "es", acceptLanguage: "fr-FR", country: "FR" })).toBe("es");
    expect(getLocalePreference({ cookie: "en", acceptLanguage: "fr-FR", country: "FR" })).toBe("en");
  });

  it("follows the browser's supported languages and their weights", () => {
    expect(getLocalePreference({ acceptLanguage: "it-IT;q=0.4,fr-CA;q=0.9", country: "CA" })).toBe("fr");
    expect(getLocalePreference({ acceptLanguage: "nb-NO,en;q=0.7" })).toBe("no-NO");
    expect(getLocalePreference({ acceptLanguage: "ar-EG,ar;q=0.8", country: "MA" })).toBe("ar-EG");
    expect(getLocalePreference({ acceptLanguage: "ar", country: "MA" })).toBe("ar-MA");
  });

  it("uses the country as a fallback and keeps English when no match is available", () => {
    expect(getLocalePreference({ acceptLanguage: "cs-CZ,cs;q=0.9", country: "mX" })).toBe("es");
    expect(getLocalePreference({ country: "AE" })).toBe("ar-AE");
    expect(getLocalePreference({ country: "CH" })).toBe("de");
    expect(getLocalePreference({ cookie: "unsupported", country: "ZZ" })).toBe("en");
    expect(getLocalePreference({ acceptLanguage: "fr;q=0", country: "FR" })).toBe("en");
  });

  it("preserves the wallet path and query and keeps explicit locale links", () => {
    const context = {
      locale: "en",
      req: { cookies: { NEXT_LOCALE: "es" }, headers: { "accept-language": "fr" } },
      res: { setHeader: vi.fn() },
      resolvedUrl: "/wallet?embedded=pwa&example=1",
    };
    expect(getLocaleRedirect(context, "/wallet")).toEqual({
      redirect: { destination: "/es/wallet?embedded=pwa&example=1", permanent: false },
    });
    expect(context.res.setHeader).toHaveBeenCalledWith("Cache-Control", "private, no-store");
    expect(getLocaleRedirect({ ...context, locale: "fr" }, "/wallet")).toBeNull();
    expect(getLocaleRedirect({ ...context, resolvedUrl: "/" }, "/")?.redirect.destination).toBe("/es");
  });
});
