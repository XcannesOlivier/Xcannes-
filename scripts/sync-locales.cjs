#!/usr/bin/env node
const { parseArgs } = require("node:util");
const { makePlan, applyTranslations } = require("./i18n/sync.cjs");

try {
  const { values } = parseArgs({ options: {
    locale: { type: "string", multiple: true },
    "dry-run": { type: "boolean" },
    apply: { type: "string" },
  } });
  if (values.apply && values["dry-run"]) throw new Error("Choisir --dry-run ou --apply.");
  const result = values.apply ? applyTranslations(values.apply, values.locale) : makePlan(values.locale);
  console.log(JSON.stringify(result, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
