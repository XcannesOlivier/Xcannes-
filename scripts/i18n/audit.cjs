const fs = require("node:fs");
const path = require("node:path");
const { createHash } = require("node:crypto");
const { parseExpression } = require("@babel/parser");
const { scanSource } = require("./source.cjs");
const { inspectArabicCatalogs, sharedArabicFile } = require("./arabicCatalogs.cjs");

const root = path.resolve(__dirname, "../..");
const config = require("../../next-i18next.config");
const empty = (value) => typeof value === "string" && !value.trim();
const kindOf = (value) => Array.isArray(value) ? "array" : value === null ? "null" : typeof value;
const sorted = (values) => [...values].sort();
const plural = /^(.*?)(_ordinal)?_(zero|one|two|few|many|other)$/;
const glossary = /_+(?:GLOSSARY|GLOSSAIRE)_?\d*_+|_{4,}/iu;
const integrityErrors = new Set([
  "invalid-catalog", "duplicate-key", "ambiguous-path", "namespace-unknown", "runtime-locale", "arabic-catalog-layout",
  "archived-active",
]);
const keyOf = (segments) => segments.join(".");
const sign = (value) => createHash("sha256").update(JSON.stringify(value)).digest("hex").slice(0, 24);
const identity = ({ code, locale, key, evidence }) => JSON.stringify([code, locale, key, sign(evidence)]);

function signatures(value) {
  const normalized = value.replace(/\{\{\s*(-?)\s*([\w.$-]+)\s*(?:,\s*([^{}]+?))?\s*\}\}/gu,
    (_, raw, name, format) => `{{${raw}${name}${format ? "," + format.trim() : ""}}}`);
  const tokens = [...normalized.matchAll(/\{\{[^{}]+\}\}|\$t\([^)]*\)|%\d*\$?[sd]|\{\d+\}/gu)].map(([token]) => token);
  const rest = normalized.replace(/\{\{[^{}]+\}\}/gu, "");
  return { tokens: sorted(tokens), broken: /\{\{|\}\}/u.test(rest) };
}

function flatten(value, segments = [], nodes = new Map()) {
  const type = kindOf(value);
  if (segments.length) {
    const key = keyOf(segments);
    const previous = nodes.get(key);
    if (previous) previous.collision = [previous.segments, segments];
    else nodes.set(key, { segments, type, value });
  }
  if (type === "object" || type === "array") {
    for (const [key, child] of Object.entries(value)) flatten(child, [...segments, key], nodes);
  }
  return nodes;
}

function duplicateKeys(ast, segments = [], result = []) {
  if (ast.type === "ArrayExpression") {
    ast.elements.forEach((item, index) => duplicateKeys(item, [...segments, String(index)], result));
  }
  if (ast.type === "ObjectExpression") {
    const seen = new Set();
    for (const property of ast.properties) {
      const name = property.key.value;
      const nested = [...segments, name];
      if (seen.has(name)) result.push({ key: keyOf(nested), line: property.loc.start.line });
      seen.add(name);
      duplicateKeys(property.value, nested, result);
    }
  }
  return result;
}

function loadCatalog(localesDir, locale) {
  const file = path.join(localesDir, locale, "common.json");
  const text = fs.readFileSync(file, "utf8");
  const data = JSON.parse(text);
  if (kindOf(data) !== "object") throw new Error("Le catalogue doit contenir un objet JSON.");
  const duplicates = duplicateKeys(parseExpression(text));
  const nodes = flatten(data);
  const entries = new Map([...nodes].filter(([, entry]) => !["object", "array"].includes(entry.type)));
  return { file, text, data, nodes, entries, duplicates };
}

function inferLanguage(value, locale, reference, english) {
  if (empty(value) || /^(?:XCANNES|XRPL|XRP|RLUSD|USD|EUR|QR|DEX)(?:[\s/–-]+(?:XCANNES|XRPL|XRP|RLUSD|USD|EUR|QR|DEX))*$/iu.test(value)) return null;
  if (value === reference && /^[\w.+-]+@[\w.-]+\.[a-z]{2,}$/iu.test(value)) return null;
  const scriptByLocale = {
    ar: /\p{Script=Arabic}/u, ur: /\p{Script=Arabic}/u, ru: /\p{Script=Cyrillic}/u,
    el: /\p{Script=Greek}/u, th: /\p{Script=Thai}/u, hi: /\p{Script=Devanagari}/u,
    bn: /\p{Script=Bengali}/u, zh: /\p{Script=Han}/u, wuu: /\p{Script=Han}/u,
    ja: /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u, ko: /\p{Script=Hangul}/u,
  };
  const text = value.replace(/\{\{[^{}]+\}\}|<[^>]+>|https?:\/\/\S+/gu, "").trim();
  const letters = (text.match(/\p{L}/gu) ?? []).length;
  if (letters < 5) return null;
  const localScript = scriptByLocale[locale.split("-")[0]];
  if (localScript && !localScript.test(text) && /\p{Script=Latin}/u.test(text)) {
    return "script attendu absent";
  }
  const sentence = letters >= 16 && (text.match(/\p{L}{2,}/gu) ?? []).length >= 4;
  if (sentence && locale !== "fr" && value === reference) {
    return "identique au français";
  }
  if (sentence && locale !== "en" && value === english) {
    return "identique à l’anglais";
  }
  return null;
}

function collectUsage(source, usage, catalog) {
  const active = new Map();
  const counts = new Map(Object.entries(usage.pluralFamilies));
  const unresolved = [];
  const unsupported = [];
  const references = new Map();
  const seenRules = new Set();
  const add = (key, use) => {
    if (!active.has(key)) active.set(key, []);
    active.get(key).push(use);
  };
  for (const [file, record] of source.records) {
    for (const reference of record.literals) {
      if (!catalog.nodes.has(reference.key)) continue;
      if (!references.has(reference.key)) references.set(reference.key, []);
      references.get(reference.key).push({ ...reference, reachable: source.reachable.has(file) });
    }
    if (!source.reachable.has(file)) continue;
    for (const { keys, count, ordinal, namespace, ...use } of [...record.calls, ...record.reads]) {
      const manualKeys = usage.dynamicRules[file]?.[use.expression];
      if (manualKeys) seenRules.add(JSON.stringify([file, use.expression]));
      if (namespace && namespace !== "common") {
        unsupported.push({ ...use, namespace });
        continue;
      }
      if (!keys && !manualKeys) {
        unresolved.push(use);
        continue;
      }
      for (const rawKey of new Set([...(keys ?? []), ...(manualKeys ?? [])])) {
        if (!rawKey || typeof rawKey !== "string") continue;
        const [prefix, ...rest] = rawKey.split(":");
        if (rest.length && prefix !== "common") {
          unsupported.push({ ...use, namespace: prefix, key: rawKey });
          continue;
        }
        const key = rest.length ? rest.join(":") : prefix;
        const entry = catalog.entries.get(key);
        if (count && !usage.invariantCountKeys.includes(key)
          && (ordinal || counts.has(key) || signatures(String(entry?.value ?? "")).tokens.includes("{{count}}")
          || catalog.entries.has(key + (ordinal ? "_ordinal_other" : "_other")))) {
          counts.set(key, { ordinal: !!ordinal, requiredBase: counts.get(key)?.requiredBase ?? !!entry, active: true });
        }
        const projection = use.kind === "lecture JSON" && usage.projections[key];
        if (projection) for (const leaf of projection) add(leaf, use);
        else add(key, { ...use, ...(count ? { count: true } : {}) });
      }
    }
  }
  for (const [key, definition] of counts) {
    if (!definition.requiredBase && !catalog.entries.has(key)
      && (active.get(key) ?? []).every((use) => use.count)) active.delete(key);
  }
  const staleRules = Object.entries(usage.dynamicRules).flatMap(([file, rules]) =>
    Object.keys(rules).filter((expression) => !seenRules.has(JSON.stringify([file, expression])))
      .map((expression) => ({ file, expression })));
  return { active, counts, unresolved, unsupported, references, staleRules };
}

function runAudit({
  localesDir = path.join(root, "public/locales"),
  usage = require("./usage.json"),
  exceptions = require("./exceptions.json"),
  debt = require("./known-issues.json"),
  locales = config.i18n.locales,
  source = scanSource(root, usage),
} = {}) {
  const issues = [];
  const catalogs = new Map();
  const report = { reference: { locale: "fr", keys: 0 }, locales: [], issues, usage: {}, exceptions };
  const issue = (code, locale, key, evidence, details = {}) => issues.push({ code, locale, key, evidence, ...details });
  const arabicCatalogs = inspectArabicCatalogs(localesDir, locales, exceptions.regionalVariants?.ar?.standalone,
    path.resolve(localesDir) === path.join(root, "public/locales"));
  if (arabicCatalogs) {
    report.arabicCatalogs = {
      source: `public/locales/${sharedArabicFile}`,
      shared: arabicCatalogs.shared,
      standalone: arabicCatalogs.standalone,
    };
    for (const { locale, key, evidence } of arabicCatalogs.issues) {
      issue("arabic-catalog-layout", locale, key, evidence);
    }
  }
  if (config.i18n.defaultLocale !== "en" || config.fallbackLng !== "en") {
    issue("runtime-locale", null, "configuration", [config.i18n.defaultLocale, config.fallbackLng]);
  }
  const dirs = fs.readdirSync(localesDir, { withFileTypes: true }).filter((item) => item.isDirectory());
  for (const dir of dirs) {
    if (!locales.includes(dir.name) && fs.existsSync(path.join(localesDir, dir.name, "common.json"))) {
      issue("locale-undeclared", dir.name, "common.json", null);
    }
  }
  for (const locale of locales) {
    if (arabicCatalogs?.blocked.has(locale)) {
      report.locales.push({ locale, valid: false, activeCoverage: 0 });
      continue;
    }
    try {
      const catalog = loadCatalog(localesDir, locale);
      catalogs.set(locale, catalog);
      for (const duplicate of catalog.duplicates) issue("duplicate-key", locale, duplicate.key, null, duplicate);
    } catch (error) {
      issue("invalid-catalog", locale, "common.json", error.code === "ENOENT" ? "fichier absent" : error.message);
      report.locales.push({ locale, valid: false, activeCoverage: 0 });
    }
  }

  for (const error of source.errors) issue("source-parse", null, error.file, error.message, error);
  const fr = catalogs.get("fr");
  if (!fr) return { report, catalogs };
  report.reference.keys = fr.entries.size;
  const editorial = { ...exceptions.editorialReview, ...exceptions.additionalEditorialReview };
  for (const [key, reason] of Object.entries(editorial)) {
    issue("editorial-review", "fr", key, [reason, fr.entries.get(key)?.value ?? null]);
  }
  const used = collectUsage(source, usage, fr);
  for (const item of used.unresolved) issue("dynamic-unresolved", null, item.file, item.expression, item);
  for (const item of used.unsupported) issue("namespace-unknown", null, item.file, [item.namespace, item.expression], item);
  for (const item of used.staleRules) issue("dynamic-stale-rule", null, item.file, item.expression, item);

  for (const file of source.reachable) {
    const occurrences = new Map();
    for (const item of source.records.get(file).hardcoded) {
      const signature = JSON.stringify([item.kind, item.text]);
      const occurrence = (occurrences.get(signature) ?? 0) + 1;
      occurrences.set(signature, occurrence);
      issue("hardcoded", null, file, [item.kind, item.text, occurrence], item);
    }
  }

  const requiredByLocale = new Map();
  const allPlural = new Set();
  for (const locale of locales) {
    const required = new Map();
    for (const [family, { ordinal }] of used.counts) {
      const prefix = family + (ordinal ? "_ordinal_" : "_");
      const familyForms = new Intl.PluralRules(locale, { type: ordinal ? "ordinal" : "cardinal" })
        .resolvedOptions().pluralCategories;
      // A base key may also have an explicit i18next zero override.
      if (!ordinal && fr.entries.has(prefix + "zero")) familyForms.push("zero");
      const omitted = exceptions.omittedPluralForms[locale] ?? [];
      for (const category of familyForms) {
        const key = prefix + category;
        if (!omitted.includes(key)) required.set(key, family);
      }
      for (const category of ["zero", "one", "two", "few", "many", "other"]) allPlural.add(prefix + category);
    }
    requiredByLocale.set(locale, required);
  }

  const activeForms = (forms) => [...forms].filter(([, family]) => used.counts.get(family).active).map(([key]) => key);
  const frActive = new Set([...used.active.keys(), ...activeForms(requiredByLocale.get("fr"))]);
  for (const key of Object.keys(exceptions.archivedEditorialReview ?? {})) {
    if (frActive.has(key)) issue("archived-active", "fr", key, used.active.get(key) ?? []);
  }
  const historical = new Set(exceptions.historicalKeys);
  const retired = new Set(exceptions.removedKeys);
  report.usage = {
    files: source.reachable.size,
    active: sorted(frActive).map((key) => ({ key, references: used.active.get(key)
      ?? used.active.get(requiredByLocale.get("fr").get(key)) ?? [] })),
    potentialObsolete: sorted([...fr.entries.keys()].filter((key) => !frActive.has(key) && !allPlural.has(key)))
      .map((key) => ({ key, historical: historical.has(key), references: (used.references.get(key) ?? []).slice(0, 12) })),
    unresolved: used.unresolved,
    pluralFamilies: Object.fromEntries(used.counts),
  };

  for (const [locale, catalog] of catalogs) {
    const pluralForms = requiredByLocale.get(locale);
    const active = new Set([...used.active.keys(), ...activeForms(pluralForms)]);
    const expected = new Set([...fr.entries.keys()].filter((key) => !allPlural.has(key)));
    for (const key of active) expected.add(key);
    for (const key of pluralForms.keys()) expected.add(key);
    const missing = [];
    const emptyKeys = [];
    let available = 0;
    const intentional = new Set(exceptions.intentionalEmpty[locale] ?? []);
    const regional = new Set(exceptions.regionalForms[locale] ?? []);
    for (const key of expected) {
      const target = catalog.entries.get(key);
      const family = pluralForms.get(key);
      const reference = fr.entries.get(key) ?? (family && fr.entries.get(family + (used.counts.get(family).ordinal ? "_ordinal_other" : "_other")))
        ?? (family && fr.entries.get(family));
      if (!target) {
        missing.push({ key, active: active.has(key), plural: Boolean(family) });
        issue(family ? "plural-missing" : active.has(key) ? "active-missing" : "reference-missing",
          locale, key, [reference?.value ?? null, family ?? null]);
        continue;
      }
      if (active.has(key) && target.type === "string" && (!empty(target.value) || intentional.has(key))) {
        available++;
      }
      if (reference && target.type !== reference.type) {
        issue("type", locale, key, [reference.type, target.type, target.value]);
      }
      if (reference && fr.entries.has(key) && JSON.stringify(reference.segments) !== JSON.stringify(target.segments)) {
        issue("path", locale, key, [reference.segments, target.segments]);
      }
      if (target.type !== "string" || empty(target.value) || reference?.type !== "string") continue;
      const from = signatures(reference.value);
      const to = signatures(target.value);
      if (!empty(reference.value) && JSON.stringify(from.tokens) !== JSON.stringify(to.tokens)) {
        issue("interpolation", locale, key, [from.tokens, to.tokens, target.value]);
      }
    }
    for (const [key, entry] of catalog.nodes) {
      const reference = fr.nodes.get(key);
      if (entry.collision) issue("ambiguous-path", locale, key, entry.collision);
      if (["object", "array"].includes(entry.type) && !Object.keys(entry.value).length) {
        issue("empty-container", locale, key, entry.type);
      }
      if (reference && ["object", "array"].includes(reference.type) && reference.type !== entry.type) {
        issue("structure", locale, key, [reference.type, entry.type]);
      }
      if (reference?.type === "array" && entry.type === "array" && reference.value.length !== entry.value.length) {
        issue("array-length", locale, key, [reference.value.length, entry.value.length]);
      }
    }
    for (const [key, entry] of catalog.entries) {
      if (entry.type !== "string") {
        if (!fr.entries.has(key) || locale === "fr") issue("non-text", locale, key, [entry.type, entry.value]);
        continue;
      }
      const value = entry.value;
      if (retired.has(key)) issue("obsolete-restored", locale, key, value);
      else if (locale !== "fr" && !expected.has(key) && !allPlural.has(key) && !regional.has(key)) {
        issue("locale-extra", locale, key, value);
      }
      if (empty(value)) {
        emptyKeys.push({ key, intentional: intentional.has(key) && value === "" });
        if (!intentional.has(key) || value !== "") issue("empty", locale, key, value);
        if (intentional.has(key) && value !== "") issue("intentional-empty-changed", locale, key, value);
        continue;
      }
      if (intentional.has(key)) issue("intentional-empty-changed", locale, key, value);
      if (signatures(value).broken) issue("interpolation-syntax", locale, key, value);
      if (glossary.test(value)) issue("glossary", locale, key, value);
      const warning = inferLanguage(value, locale, fr.entries.get(key)?.value, catalogs.get("en")?.entries.get(key)?.value);
      if (warning) issue("language-review", locale, key, [warning, value]);
      const form = key.match(plural);
      if (form && allPlural.has(key) && !pluralForms.has(key) && !regional.has(key) && form[3] !== "zero") {
        issue("plural-extra", locale, key, value);
      }
    }
    for (const key of intentional) {
      if (!catalog.entries.has(key)) issue("intentional-empty-missing", locale, key, null);
    }
    for (const [key, note] of Object.entries(exceptions.linguisticReview[locale] ?? {})) {
      const value = catalog.entries.get(key)?.value;
      if (value !== undefined && sign(value) === note.fingerprint) {
        issue("documented-language-review", locale, key, [note.reason, value]);
      }
    }
    report.locales.push({
      locale, valid: catalog.duplicates.length === 0, keys: catalog.entries.size, activeKeys: active.size,
      activeAvailable: available, activeCoverage: active.size ? available / active.size : 1, missing,
      structureCoverage: expected.size ? (expected.size - missing.length) / expected.size : 1,
      empty: emptyKeys,
      extra: sorted([...catalog.entries.keys()].filter((key) => !expected.has(key) && !allPlural.has(key))),
    });
  }

  const known = new Set(Object.entries(debt).flatMap(([code, entries]) =>
    entries.map(([locale, key, fingerprint]) => JSON.stringify([code, locale, key, fingerprint]))));
  const present = new Set();
  for (const item of issues) {
    const id = identity(item);
    present.add(id);
    item.known = !integrityErrors.has(item.code) && known.has(id);
    if (item.locale) item.catalog = `public/locales/${item.locale}/common.json`;
  }
  report.resolvedExceptions = [...known].filter((id) => !present.has(id)).map(JSON.parse);
  report.summary = {
    catalogs: catalogs.size,
    activeInFrench: frActive.size,
    dynamicOrIndirect: report.usage.active.filter(({ references }) =>
      references.some(({ kind }) => ["dynamique", "indirect", "lecture JSON"].includes(kind))).length,
    anomalies: issues.length,
    known: issues.filter((item) => item.known).length,
    new: issues.filter((item) => !item.known).length,
    resolvedExceptions: report.resolvedExceptions.length,
  };
  for (const locale of report.locales) {
    const findings = issues.filter((item) => item.locale === locale.locale);
    locale.anomalies = findings.length;
    locale.knownAnomalies = findings.filter((item) => item.known).length;
  }
  report.locales.sort((left, right) => locales.indexOf(left.locale) - locales.indexOf(right.locale));
  return { report, catalogs, requiredByLocale, arabicCatalogs };
}

module.exports = { root, runAudit, loadCatalog, signatures, inferLanguage, sign, identity };
