import config from "../../next-i18next.config";
import { languages } from "./languages";

const { defaultLocale, locales } = config.i18n;
const configuredLocales = new Map(locales.map((locale) => [locale.toLowerCase(), locale]));
const browserAliases = { nb: "no", nn: "no" };

// Countries not already represented by the language selector's region metadata.
const countryLocales = {
  AR: "es", BO: "es", CL: "es", CO: "es", CR: "es", CU: "es", DO: "es", EC: "es",
  GT: "es", HN: "es", MX: "es", NI: "es", PA: "es", PE: "es", PR: "es", PY: "es",
  SV: "es", UY: "es", VE: "es",
  AT: "de", AU: "en", BE: "nl", BR: "pt", CA: "en", CH: "de", CY: "el",
  HK: "zh", IE: "en", MC: "fr", MO: "zh", NZ: "en", TW: "zh", TZ: "sw-KE", US: "en",
};

function getCountryLocale(country) {
  if (typeof country !== "string" || !/^[a-z]{2}$/i.test(country)) return undefined;
  const region = country.toUpperCase();
  const locale = countryLocales[region] ?? languages.find((language) => language.region === region)?.code;
  return locale && configuredLocales.get(locale.toLowerCase());
}

function getBrowserPreferences(header) {
  if (typeof header !== "string") return [];
  return header.split(",").map((entry) => {
    const [language, ...parameters] = entry.trim().toLowerCase().split(";");
    const weight = parameters.map((parameter) => parameter.trim()).find((parameter) => parameter.startsWith("q="));
    return { tag: language.trim(), quality: weight === undefined ? 1 : Number(weight.slice(2)) };
  }).filter(({ tag, quality }) => /^[a-z]{2,8}(?:-[a-z0-9]{1,8})*$/.test(tag)
    && quality >= 0 && quality <= 1).sort((a, b) => b.quality - a.quality);
}

export function getLocalePreference({ cookie, acceptLanguage, country }) {
  const saved = typeof cookie === "string" && configuredLocales.get(cookie.toLowerCase());
  if (saved) return saved;

  const countryLocale = getCountryLocale(country);
  const preferences = getBrowserPreferences(acceptLanguage);
  const excluded = new Set(preferences.filter(({ quality }) => quality === 0).map(({ tag }) => tag));

  for (const { tag, quality } of preferences) {
    if (quality === 0) break;
    const [language] = tag.split("-");
    const base = browserAliases[language] ?? language;
    const regional = tag === language && countryLocale?.startsWith(`${base}-`) ? countryLocale : undefined;
    const options = [
      regional,
      configuredLocales.get(tag),
      configuredLocales.get(base),
      locales.find((locale) => locale.startsWith(`${base}-`)),
    ];
    const locale = options.find((candidate) => candidate && !excluded.has(candidate.toLowerCase()));
    if (locale) return locale;
  }

  return countryLocale && !excluded.has(countryLocale.toLowerCase())
    && !excluded.has(countryLocale.split("-")[0]) ? countryLocale : defaultLocale;
}

export function getLocaleRedirect(context, pathname) {
  const { locale, defaultLocale: siteDefault = defaultLocale, req, res, resolvedUrl } = context;
  if (locale && locale !== siteDefault) return null;

  const preferredLocale = getLocalePreference({
    cookie: req.cookies?.NEXT_LOCALE,
    acceptLanguage: req.headers["accept-language"],
    country: req.headers["x-vercel-ip-country"],
  });
  if (preferredLocale === siteDefault) return null;

  const queryIndex = resolvedUrl.indexOf("?");
  const search = queryIndex < 0 ? "" : resolvedUrl.slice(queryIndex);
  const path = pathname === "/" ? "" : pathname;
  res.setHeader("Cache-Control", "private, no-store");
  return { redirect: { destination: `/${preferredLocale}${path}${search}`, permanent: false } };
}
