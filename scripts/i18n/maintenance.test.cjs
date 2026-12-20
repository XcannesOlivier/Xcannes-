const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { test } = require("node:test");
const { identity, runAudit } = require("./audit.cjs");
const { scanSource } = require("./source.cjs");
const { makePlan, applyTranslations } = require("./sync.cjs");

function fixture(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "xcannes-i18n-test-"));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const localesDir = path.join(root, "locales");
  fs.mkdirSync(path.join(root, "src/pages"), { recursive: true });
  fs.mkdirSync(path.join(root, "scripts"));
  fs.writeFileSync(path.join(root, "src/pages/index.jsx"), `
    const base = "demo";
    const key = true ? "receipt.ready" : "receipt.draft";
    export default function Page({ kind }) {
      return <main>
        {t(key)}
        {t(base + ".welcome", { name: "Alice" })}
        {t(\`state.\${kind}\`)}
        {t("counter", { count: 2 })}
        {t("empty")}
      </main>;
    }
  `);
  const usage = { catalogReads: {}, projections: {}, invariantCountKeys: [],
    dynamicRules: { "src/pages/index.jsx": { "`state.${kind}`": ["state.ready", "state.waiting"] } },
    pluralFamilies: { counter: { active: true, requiredBase: false, ordinal: false } } };
  const fr = {
    demo: { welcome: "Bienvenue, {{name}}" },
    receipt: { ready: "Relevé prêt", draft: "Brouillon du relevé" },
    state: { ready: "Prêt", waiting: "En attente" },
    counter_one: "{{count}} mouvement", counter_many: "{{count}} mouvements", counter_other: "{{count}} mouvements",
    empty: "",
    frOnly: "Relevé mensuel",
    pendingReview: "Vérifier le prestataire",
  };
  const en = {
    demo: { welcome: "Welcome, {{name}}" },
    receipt: { ready: "Statement ready", draft: "Draft statement" },
    state: { ready: "Ready", waiting: "Waiting" },
    counter_one: "{{count}} movement", counter_other: "{{count}} movements",
    empty: "",
  };
  const ar = {
    demo: { welcome: "مرحبًا، {{name}}" },
    receipt: { ready: "الكشف جاهز", draft: "مسودة الكشف" },
    state: { ready: "جاهز", waiting: "قيد الانتظار" },
    empty: "",
    frOnly: "كشف شهري",
    pendingReview: "التحقق من المزوّد",
  };
  for (const form of ["zero", "one", "two", "few", "many", "other"]) ar["counter_" + form] = "{{count}} حركة";
  const files = {};
  const write = (locale, content) => fs.writeFileSync(files[locale], JSON.stringify(content));
  for (const [locale, content] of Object.entries({ fr, en, ar })) {
    fs.mkdirSync(path.join(localesDir, locale), { recursive: true });
    files[locale] = path.join(localesDir, locale, "common.json");
    write(locale, content);
  }
  const exceptions = {
    intentionalEmpty: { fr: ["empty"], en: ["empty"], ar: ["empty"] },
    historicalKeys: ["pendingReview"],
    removedKeys: ["retired"],
    omittedPluralForms: {},
    regionalForms: {},
    linguisticReview: {},
    editorialReview: { pendingReview: "Validation produit requise." },
    additionalEditorialReview: {},
  };
  return { root, fr, en, ar, files, write, usage,
    options: { localesDir, locales: ["fr", "en", "ar"], source: scanSource(root, usage), usage, exceptions, debt: {} } };
}

test("inventorie les appels littéraux, dynamiques et les pluriels propres à la locale", (t) => {
  const { options } = fixture(t);
  const { report } = runAudit(options);
  assert.deepEqual(report.issues.map((issue) => issue.code), ["editorial-review", "reference-missing", "reference-missing"]);
  const active = report.usage.active.map(({ key }) => key);
  assert.ok(active.includes("demo.welcome"));
  assert.ok(active.includes("receipt.draft"));
  assert.ok(active.includes("state.waiting"));
  assert.ok(active.includes("counter_many"));
  assert.equal(report.locales.find(({ locale }) => locale === "ar").activeCoverage, 1);
});

test("conserve les valeurs archivées hors synchronisation et détecte leur réutilisation", (t) => {
  const { root, fr, usage, options } = fixture(t);
  delete options.exceptions.editorialReview.pendingReview;
  options.exceptions.archivedEditorialReview = { pendingReview: "Archivée après revue éditoriale." };
  const firstAudit = runAudit(options);
  assert.equal(firstAudit.catalogs.get("fr").entries.get("pendingReview").value, fr.pendingReview);
  assert.ok(firstAudit.report.locales.find(({ locale }) => locale === "en").missing
    .some(({ key }) => key === "pendingReview"));
  assert.deepEqual(makePlan(["en"], options).locales[0].items.map(({ key }) => key), ["frOnly"]);

  fs.appendFileSync(path.join(root, "src/pages/index.jsx"), '\nt("pendingReview");\n');
  options.source = scanSource(root, usage);
  const { report } = runAudit(options);
  assert.ok(report.issues.some(({ code, key, known }) => code === "archived-active" && key === "pendingReview" && !known));
  assert.throws(() => makePlan(["en"], options), /clés archivées/);
});

test("repère régressions de clé dynamique, structure, pluriel, interpolation, vide et glossaire", (t) => {
  const { options, en, ar, write } = fixture(t);
  delete ar.counter_few;
  delete en.state.waiting;
  en.demo.welcome = "Welcome, {{wrong}} __GLOSSARY_5__";
  en.receipt = ["Statement ready", "Draft statement"];
  en.empty = " ";
  en.retired = "Retired";
  write("ar", ar);
  write("en", en);
  const { report } = runAudit(options);
  for (const [code, locale, key] of [
    ["plural-missing", "ar", "counter_few"],
    ["active-missing", "en", "state.waiting"],
    ["interpolation", "en", "demo.welcome"],
    ["glossary", "en", "demo.welcome"],
    ["structure", "en", "receipt"],
    ["intentional-empty-changed", "en", "empty"],
    ["obsolete-restored", "en", "retired"],
  ]) {
    assert.ok(report.issues.some((issue) => issue.code === code && issue.locale === locale && issue.key === key), key);
  }
});

test("accepte une adresse e-mail de référence et signale une adresse différente", (t) => {
  const { options, fr, en, ar, write } = fixture(t);
  fr.contact = en.contact = ar.contact = "support@xcannes.com";
  write("fr", fr);
  write("en", en);
  write("ar", ar);
  const languageWarning = ({ code, locale, key }) =>
    code === "language-review" && locale === "ar" && key === "contact";
  assert.ok(!runAudit(options).report.issues.some(languageWarning));

  ar.contact = "contact@example.org";
  write("ar", ar);
  assert.ok(runAudit(options).report.issues.some(languageWarning));
});

test("valide le JSON et détecte les doublons avant écrasement par JSON.parse", (t) => {
  const { options, files } = fixture(t);
  fs.writeFileSync(files.en, '{"row":{"title":"one","title":"two"}}');
  fs.writeFileSync(files.ar, '{"broken":}');
  const { report } = runAudit(options);
  assert.ok(report.issues.some((x) => x.code === "duplicate-key" && x.key === "row.title"));
  assert.ok(report.issues.some((x) => x.code === "invalid-catalog" && x.locale === "ar"));
});

test("une exception exacte ne masque ni une nouvelle valeur erronée ni la correction d’un écart", (t) => {
  const { options, en, write } = fixture(t);
  en.demo.welcome = "Welcome, {{who}}";
  write("en", en);
  const first = runAudit(options).report.issues.find((issue) => issue.code === "interpolation");
  const [, locale, key, fingerprint] = JSON.parse(identity(first));
  options.debt.interpolation = [[locale, key, fingerprint]];
  assert.ok(runAudit(options).report.issues.find((issue) => issue.code === "interpolation").known);
  en.demo.welcome = "Welcome, {{person}}";
  write("en", en);
  const next = runAudit(options).report;
  assert.equal(next.issues.find((issue) => issue.code === "interpolation").known, false);
  assert.equal(next.resolvedExceptions.length, 1);
});

test("signale une expression dynamique nouvelle et un texte JSX en dur", (t) => {
  const { root, options, usage } = fixture(t);
  fs.writeFileSync(path.join(root, "src/pages/other.jsx"),
    'export default function Other({ state }) { return <p>Nouvelle interface {t(state)}</p>; }');
  options.source = scanSource(root, usage);
  const { report } = runAudit(options);
  assert.ok(report.issues.some((issue) => issue.code === "dynamic-unresolved" && issue.expression === "state"));
  assert.ok(report.issues.some((issue) => issue.code === "hardcoded" && issue.text === "Nouvelle interface"));
});

test("la simulation ne modifie rien, l’application exige des traductions revues et ajoute seulement les clés prévues", (t) => {
  const { root, options, en, files } = fixture(t);
  const before = fs.readFileSync(files.en, "utf8");
  const plan = makePlan(["en"], options);
  assert.equal(plan.mode, "simulation");
  assert.equal(plan.locales[0].items.find((item) => item.key === "pendingReview").status, "validation éditoriale");
  assert.equal(fs.readFileSync(files.en, "utf8"), before);

  const reviewed = path.join(root, "reviewed.json");
  const write = (...translations) => fs.writeFileSync(reviewed, JSON.stringify({ translations }));
  const valid = { locale: "en", key: "frOnly", source: "Relevé mensuel", value: "Monthly statement" };
  write(valid, { locale: "en", key: "pendingReview", source: "Vérifier le prestataire", value: "Check the provider" });
  assert.throws(() => applyTranslations(reviewed, ["en"], options), /validation requise/);
  assert.equal(fs.readFileSync(files.en, "utf8"), before);
  write({ ...valid, value: valid.source });
  assert.throws(() => applyTranslations(reviewed, ["en"], options), /Copie/);
  write(valid);
  assert.deepEqual(applyTranslations(reviewed, ["en"], options).added, [{ locale: "en", key: "frOnly" }]);
  assert.deepEqual(JSON.parse(fs.readFileSync(files.en, "utf8")), { ...en, frOnly: valid.value });
  assert.deepEqual(applyTranslations(reviewed, ["en"], options).added, []);
  write({ ...valid, value: "Another statement" });
  assert.throws(() => applyTranslations(reviewed, ["en"], options), /déjà présente/);
});

function sharedArabicFixture(t) {
  const result = fixture(t);
  const { options, ar, files } = result;
  const source = path.join(options.localesDir, "ar-regional.json");
  const common = structuredClone(ar);
  delete common.state.waiting;
  fs.writeFileSync(source, JSON.stringify(common));
  options.exceptions.regionalVariants = { ar: { standalone: {} } };
  for (const locale of ["ar-AE", "ar-LB"]) {
    const folder = path.join(options.localesDir, locale);
    fs.mkdirSync(folder);
    files[locale] = path.join(folder, "common.json");
    fs.symlinkSync("../ar-regional.json", files[locale]);
    options.locales.push(locale);
  }
  return { ...result, source };
}

test("planifie une traduction arabe commune et actualise tous les liens en une écriture", (t) => {
  const { root, files, source, options } = sharedArabicFixture(t);
  const before = fs.readFileSync(source, "utf8");
  const generic = fs.readFileSync(files.ar, "utf8");
  const plan = makePlan(["ar-LB", "ar-AE"], options);
  assert.equal(plan.locales.length, 1);
  const [common] = plan.locales;
  assert.equal(common.locale, "ar-regional");
  assert.deepEqual(common.appliesTo, ["ar-AE", "ar-LB"]);
  assert.deepEqual(makePlan(["ar-regional"], options), plan);
  assert.equal(fs.readFileSync(source, "utf8"), before);

  const reviewed = path.join(root, "reviewed-arabic.json");
  const row = { locale: "ar-regional", key: "state.waiting", source: "En attente", value: "بانتظار المعالجة" };
  const write = (locale) => fs.writeFileSync(reviewed, JSON.stringify({ translations: [{ ...row, locale }] }));
  write("ar-LB");
  assert.throws(() => applyTranslations(reviewed, ["ar-LB"], options), /Traduction invalide/);
  write(row.locale);
  assert.deepEqual(applyTranslations(reviewed, ["ar-LB"], options).added, [{ locale: row.locale, key: row.key }]);
  assert.deepEqual(applyTranslations(reviewed, [row.locale], options).added, []);
  for (const locale of common.appliesTo) {
    assert.equal(fs.readlinkSync(files[locale]), "../ar-regional.json");
    assert.equal(JSON.parse(fs.readFileSync(files[locale])).state.waiting, row.value);
  }
  assert.equal(fs.readFileSync(files.ar, "utf8"), generic);
});

test("exige une déclaration pour une variante indépendante et signale les liens incorrects", (t) => {
  const { files, source, options } = sharedArabicFixture(t);
  fs.unlinkSync(files["ar-LB"]);
  fs.copyFileSync(source, files["ar-LB"]);
  assert.ok(runAudit(options).report.issues.some((issue) =>
    issue.code === "arabic-catalog-layout" && issue.locale === "ar-LB" && !issue.known));
  assert.throws(() => makePlan(["ar-AE"], options), /catalogues invalides/);

  options.exceptions.regionalVariants.ar.standalone["ar-LB"] = "Variante locale relue.";
  assert.deepEqual(makePlan(["ar-LB"], options).locales.map(({ locale }) => locale), ["ar-LB"]);
  const [shared] = makePlan(["ar-regional"], options).locales;
  assert.deepEqual(shared.appliesTo, ["ar-AE"]);

  fs.unlinkSync(files["ar-AE"]);
  fs.symlinkSync("../ar/common.json", files["ar-AE"]);
  assert.ok(runAudit(options).report.issues.some((issue) =>
    issue.code === "arabic-catalog-layout" && issue.locale === "ar-AE"));
});
