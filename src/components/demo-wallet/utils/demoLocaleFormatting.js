// CLDR 46 display conventions for the demo's three locales that can be absent
// from browser ICU. Keep Intl in charge of decimal rounding and grouping.
const regionalFormats = {
  lb: {
    group: ".", decimal: ",",
    months: ["Jan.", "Feb.", "Mäe.", "Abr.", "Mee", "Juni", "Juli", "Aug.", "Sep.", "Okt.", "Nov.", "Dez."],
    currencySymbols: { TWD: "NT$" },
  },
  "rm-CH": {
    group: "’", decimal: ".", minusSign: "−",
  },
  "is-IS": {
    group: ".", decimal: ",",
    months: ["jan.", "feb.", "mar.", "apr.", "maí", "jún.", "júl.", "ágú.", "sep.", "okt.", "nóv.", "des."],
    currencySymbols: { DKK: "kr.", ISK: "kr.", NOK: "kr.", SEK: "kr.", TWD: "NT$" },
  },
};

function regionalFormat(locale) {
  return Object.hasOwn(regionalFormats, locale) ? regionalFormats[locale] : undefined;
}

// Wu can be absent from ICU. Use the same Chinese formatting locale in both runtimes.
function formattingLocale(locale) {
  return locale?.toLowerCase() === "wuu" ? "zh-CN" : locale || "en";
}

export function formatDemoNumber(locale, value, options) {
  const regional = regionalFormat(locale);
  const formatter = new Intl.NumberFormat(regional ? "en-US" : formattingLocale(locale), options);
  if (!regional) return formatter.format(value);
  return formatter.formatToParts(value).map(({ type, value }) => regional[type] ?? value).join("");
}

export function formatDemoCurrencySymbol(locale, currency) {
  const regional = regionalFormat(locale);
  return regional?.currencySymbols?.[currency] ??
    new Intl.NumberFormat(regional ? "en-US" : formattingLocale(locale), {
      style: "currency",
      currency,
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).formatToParts(0).find(({ type }) => type === "currency")?.value;
}

export function formatDemoActivityDateTime(locale, when, useLocalTime) {
  const regional = regionalFormat(locale);
  if (regional) {
    const day = useLocalTime ? when.getDate() : when.getUTCDate();
    const month = useLocalTime ? when.getMonth() : when.getUTCMonth();
    const hour = useLocalTime ? when.getHours() : when.getUTCHours();
    const minute = useLocalTime ? when.getMinutes() : when.getUTCMinutes();
    return {
      date: regional.months ? `${day}. ${regional.months[month]}` : `${twoDigits(day)}-${twoDigits(month + 1)}`,
      time: `${twoDigits(hour)}:${twoDigits(minute)}`,
    };
  }

  const timeZone = useLocalTime ? undefined : "UTC";
  const resolvedLocale = formattingLocale(locale);
  const dateLocale = resolvedLocale.toLowerCase().startsWith("fr") ? "fr-FR" : resolvedLocale;
  return {
    date: new Intl.DateTimeFormat(dateLocale, { day: "numeric", month: "short", timeZone }).format(when),
    time: new Intl.DateTimeFormat(dateLocale, { hour: "2-digit", minute: "2-digit", hour12: false, timeZone }).format(when),
  };
}

function twoDigits(value) {
  return String(value).padStart(2, "0");
}
