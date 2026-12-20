const fs = require("node:fs");
const path = require("node:path");

const sharedArabicLocale = "ar-regional";
const sharedArabicFile = `${sharedArabicLocale}.json`;
const linkTarget = `../${sharedArabicFile}`;

function inspectArabicCatalogs(localesDir, locales, standalone = {}, required = false) {
  const regional = locales.filter((locale) => /^ar-[A-Z]{2}$/.test(locale));
  const source = path.join(localesDir, sharedArabicFile);
  const sourceStat = fs.lstatSync(source, { throwIfNoEntry: false });
  if (!regional.length || (!sourceStat && !required)) return null;

  const shared = regional.filter((locale) => !Object.hasOwn(standalone, locale));
  const issues = [];
  const blocked = new Set();
  if (!sourceStat?.isFile()) {
    issues.push({ locale: null, key: sharedArabicFile, evidence: "source commune absente ou non régulière" });
    shared.forEach((locale) => blocked.add(locale));
  }
  for (const [locale, reason] of Object.entries(standalone)) {
    if (!regional.includes(locale) || typeof reason !== "string" || !reason.trim()) {
      issues.push({ locale, key: "regionalVariants.ar.standalone", evidence: "locale ou motif non valide" });
    }
  }
  for (const locale of regional) {
    const file = path.join(localesDir, locale, "common.json");
    const stat = fs.lstatSync(file, { throwIfNoEntry: false });
    const independent = Object.hasOwn(standalone, locale);
    const valid = independent ? stat?.isFile() : stat?.isSymbolicLink() && fs.readlinkSync(file) === linkTarget;
    if (!valid) {
      blocked.add(locale);
      issues.push({ locale, key: "common.json", evidence: independent ? "fichier régional indépendant attendu" : linkTarget });
    }
  }
  return { source, shared, standalone, issues, blocked };
}

module.exports = { inspectArabicCatalogs, sharedArabicFile, sharedArabicLocale };
