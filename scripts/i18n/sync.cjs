const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const { root, runAudit, signatures, inferLanguage } = require("./audit.cjs");
const { inspectArabicCatalogs, sharedArabicLocale } = require("./arabicCatalogs.cjs");

function planFromAudit(audit, requested) {
  const { report, catalogs, requiredByLocale, arabicCatalogs } = audit;
  if (!requiredByLocale || report.locales.some((catalog) => !catalog.valid)
    || report.issues.some((issue) => ["ambiguous-path", "locale-undeclared", "arabic-catalog-layout", "archived-active"].includes(issue.code))) {
    throw new Error("Corriger les catalogues invalides ou ambigus et vérifier les clés archivées avant la synchronisation.");
  }
  const fr = catalogs.get("fr");
  const { editorialReview, additionalEditorialReview, archivedEditorialReview = {} } = report.exceptions;
  const referenceNeeded = new Set();
  const newGaps = new Set(report.issues.filter((item) => !item.known).map((item) =>
    JSON.stringify([item.locale, item.key])));
  const shared = arabicCatalogs?.shared ?? [];
  const requestedLocales = new Set();
  for (const locale of requested ?? [...catalogs.keys()].filter((key) => key !== "fr")) {
    if (shared.length && (locale === sharedArabicLocale || shared.includes(locale))) {
      shared.forEach((member) => requestedLocales.add(member));
    } else {
      if (locale === "fr" || !catalogs.has(locale)) throw new Error(`Locale cible non valide : ${locale}`);
      requestedLocales.add(locale);
    }
  }

  const plans = report.locales.filter(({ locale }) => requestedLocales.has(locale)).map(({ locale, missing }) => {
    const forms = requiredByLocale.get(locale);
    const items = [];
    for (const gap of missing) {
      const { key, active, plural } = gap;
      if (Object.hasOwn(archivedEditorialReview, key)) continue;
      const family = forms.get(key);
      const other = family && key.replace(/_[^_]+$/, "_other");
      const reference = fr.entries.get(key) ?? (family && fr.entries.get(other));
      const reason = editorialReview[key] ?? additionalEditorialReview[key];
      if (!reference) referenceNeeded.add(key);
      let status = "à traduire";
      if (reason) status = "validation éditoriale";
      else if (reference?.value === "") status = "vide à confirmer";
      else if (!reference) status = "référence française à compléter";
      const segments = reference && plural ? [...reference.segments.slice(0, -1), key.split(".").at(-1)]
        : reference?.segments;
      items.push({
        key, path: segments, source: reference?.value, active, plural,
        newGap: newGaps.has(JSON.stringify([locale, key])),
        status, ...(reason ? { reason } : {}),
      });
    }
    return { locale, activeMissing: missing.filter((item) => item.active).length,
      items: items.sort((a, b) => Number(b.active) - Number(a.active) || a.key.localeCompare(b.key)) };
  });
  const regional = plans.filter(({ locale }) => shared.includes(locale));
  const [main] = regional;
  let locales = plans;
  if (main) {
    const signature = ({ items }) => JSON.stringify(items.map(({ newGap, ...item }) => item));
    const base = signature(main);
    if (regional.some((plan) => signature(plan) !== base)) {
      throw new Error("Les variantes arabes partagées exigent des traductions différentes dans le plan.");
    }
    const items = main.items.map((item, index) => ({
      ...item, newGap: regional.some((plan) => plan.items[index].newGap),
    }));
    const group = { ...main, locale: sharedArabicLocale, appliesTo: shared, items };
    locales = plans.flatMap((plan) => plan === main ? [group] : shared.includes(plan.locale) ? [] : [plan]);
  }
  return { mode: "simulation", reference: "fr", referenceNeeded: [...referenceNeeded].sort(), locales };
}

function makePlan(requested, options) {
  return planFromAudit(runAudit(options), requested);
}

function setMissingLeaf(target, reference, segments, value) {
  let branch = target;
  for (let index = 0; index < segments.length; index++) {
    const segment = segments[index];
    if (["__proto__", "constructor", "prototype"].includes(segment)) throw new Error("Chemin JSON réservé.");
    const leaf = index === segments.length - 1;
    if (Array.isArray(branch) && (!/^\d+$/.test(segment) || Number(segment) > branch.length)) {
      throw new Error(`Ajout créant un trou dans le tableau : ${segments.join(".")}`);
    }
    if (leaf) {
      if (Object.hasOwn(branch, segment)) throw new Error(`Entrée existante : ${segments.join(".")}`);
      branch[segment] = value;
    } else {
      const array = reference.nodes.get(segments.slice(0, index + 1).join("."))?.type === "array";
      if (!Object.hasOwn(branch, segment)) branch[segment] = array ? [] : {};
      const child = branch[segment];
      if (!child || typeof child !== "object" || Array.isArray(child) !== array) {
        throw new Error(`Structure incompatible : ${segments.slice(0, index + 1).join(".")}`);
      }
      branch = child;
    }
  }
}

function assertTemplate(source, value, key) {
  const from = signatures(source);
  const to = signatures(value);
  const layout = (text) => [
    (text.match(/\n/g) ?? []).length,
    (text.match(/<\/?[\w:-]+(?:[^<>]*)>/gu) ?? []).sort(),
  ];
  if (to.broken || JSON.stringify(from.tokens) !== JSON.stringify(to.tokens)
    || JSON.stringify(layout(source)) !== JSON.stringify(layout(value))) {
    throw new Error(`Paramètres, balises ou retours à la ligne différents de la référence : ${key}`);
  }
}

function applyTranslations(file, requested, options = {}) {
  const reviewed = JSON.parse(fs.readFileSync(file, "utf8"));
  if (!Array.isArray(reviewed.translations) || !reviewed.translations.length) {
    throw new Error("Fichier attendu : un objet avec un tableau translations non vide.");
  }
  const audit = runAudit(options);
  const plan = planFromAudit(audit, requested);
  const { catalogs, report, arabicCatalogs } = audit;
  const catalogFor = (locale) => catalogs.get(locale === sharedArabicLocale ? arabicCatalogs.shared[0] : locale);
  const english = catalogs.get("en");
  const allowed = new Map(plan.locales.map(({ locale, items }) => [locale, new Map(items.map((item) => [item.key, item]))]));
  const modifications = new Map();
  const added = [];
  const seen = new Set();
  const order = (left, right) => String(left.key).localeCompare(String(right.key), "en", { numeric: true });
  for (const row of [...reviewed.translations].sort(order)) {
    const { locale, key, source, value } = row;
    const id = JSON.stringify([locale, key]);
    if (!allowed.has(locale) || typeof key !== "string" || typeof source !== "string"
      || typeof value !== "string" || !value.trim() || seen.has(id)) {
      throw new Error(`Traduction invalide ou répétée : ${locale}/${key}`);
    }
    seen.add(id);
    const catalog = catalogFor(locale);
    const item = allowed.get(locale).get(key);
    if (!item) {
      if (catalog.entries.get(key)?.value === value) continue;
      throw new Error(`Clé déjà présente ou absente du plan : ${locale}/${key}`);
    }
    if (item.status !== "à traduire" || item.source !== source || report.exceptions.removedKeys.includes(key)) {
      throw new Error(`Plan périmé ou validation requise : ${locale}/${key}`);
    }
    const enValue = english?.entries.get(key)?.value;
    if (/\p{L}{2}[\s’'-]+\p{L}{2}/u.test(value) && (value === source || value === enValue)) {
      throw new Error(`Copie du texte de référence : ${locale}/${key}`);
    }
    if (inferLanguage(value, locale === sharedArabicLocale ? "ar" : locale, source, enValue)
      || /_+(?:GLOSSARY|GLOSSAIRE)_?\d*_+|_{4,}/iu.test(value)) {
      throw new Error(`Langue ou marqueur de glossaire à vérifier : ${locale}/${key}`);
    }
    assertTemplate(source, value, `${locale}/${key}`);
    if (!modifications.has(locale)) modifications.set(locale, structuredClone(catalog.data));
    setMissingLeaf(modifications.get(locale), catalogs.get("fr"), item.path, value);
    added.push({ locale, key });
  }

  if (modifications.size) {
    const localesDir = options.localesDir ?? path.join(root, "public/locales");
    const lock = path.join(localesDir, ".i18n-sync.lock");
    fs.mkdirSync(lock);
    const staged = [];
    try {
      if (arabicCatalogs) {
        const current = inspectArabicCatalogs(localesDir, [...catalogs.keys()], arabicCatalogs.standalone, true);
        if (current.issues.length) throw new Error("Structure des catalogues arabes modifiée depuis la lecture.");
      }
      for (const locale of ["fr", "en"]) {
        const reference = catalogs.get(locale);
        if (reference && fs.readFileSync(reference.file, "utf8") !== reference.text) {
          throw new Error(`Catalogue modifié depuis la lecture : ${locale}`);
        }
      }
      for (const [locale, content] of modifications) {
        const catalog = catalogFor(locale);
        const file = locale === sharedArabicLocale ? arabicCatalogs.source : catalog.file;
        const stats = fs.lstatSync(file);
        if (!stats.isFile() || fs.readFileSync(file, "utf8") !== catalog.text) {
          throw new Error(`Catalogue modifié depuis la lecture : ${locale}`);
        }
        const temp = path.join(path.dirname(file), `.common-${randomUUID()}.json.tmp`);
        staged.push({ temp, file });
        fs.writeFileSync(temp, JSON.stringify(content, null, 2) + "\n", {
          flag: "wx", mode: stats.mode & 0o777,
        });
      }
      for (const { temp, file: target } of staged) fs.renameSync(temp, target);
    } finally {
      for (const { temp } of staged) fs.rmSync(temp, { force: true });
      fs.rmdirSync(lock);
    }
  }
  return { mode: "application", added };
}

module.exports = { makePlan, applyTranslations };
