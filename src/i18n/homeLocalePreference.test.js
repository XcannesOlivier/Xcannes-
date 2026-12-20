import { describe, expect, it } from "vitest";
import { getHomeLocalePreference } from "./homeLocalePreference";

describe("homepage language preference", () => {
  it("prioritizes an explicit selection, including English", () => {
    expect(getHomeLocalePreference({ cookie: "es", acceptLanguage: "fr-FR", country: "FR" })).toBe("es");
    expect(getHomeLocalePreference({ cookie: "en", acceptLanguage: "fr-FR", country: "FR" })).toBe("en");
  });

  it("follows the browser's supported languages and their weights", () => {
    expect(getHomeLocalePreference({ acceptLanguage: "it-IT;q=0.4,fr-CA;q=0.9", country: "CA" })).toBe("fr");
    expect(getHomeLocalePreference({ acceptLanguage: "nb-NO,en;q=0.7" })).toBe("no-NO");
    expect(getHomeLocalePreference({ acceptLanguage: "ar-EG,ar;q=0.8", country: "MA" })).toBe("ar-EG");
    expect(getHomeLocalePreference({ acceptLanguage: "ar", country: "MA" })).toBe("ar-MA");
  });

  it("uses the country as a fallback and keeps English when no match is available", () => {
    expect(getHomeLocalePreference({ acceptLanguage: "cs-CZ,cs;q=0.9", country: "mX" })).toBe("es");
    expect(getHomeLocalePreference({ country: "AE" })).toBe("ar-AE");
    expect(getHomeLocalePreference({ country: "CH" })).toBe("de");
    expect(getHomeLocalePreference({ cookie: "unsupported", country: "ZZ" })).toBe("en");
    expect(getHomeLocalePreference({ acceptLanguage: "fr;q=0", country: "FR" })).toBe("en");
  });
});
