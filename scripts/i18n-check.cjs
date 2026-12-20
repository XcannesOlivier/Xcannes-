#!/usr/bin/env node
const { parseArgs } = require("node:util");
const { runAudit } = require("./i18n/audit.cjs");

try {
  const { values } = parseArgs({ options: {
    strict: { type: "boolean" },
    json: { type: "boolean" },
    "locales-dir": { type: "string" },
  } });
  const { report } = runAudit({ localesDir: values["locales-dir"] });
  const failures = report.issues.filter((issue) => values.strict || !issue.known);
  const resolved = report.resolvedExceptions ?? [];
  if (values.json) {
    console.log(JSON.stringify({ ...report.summary, failures, resolvedExceptions: resolved }, null, 2));
  } else {
    const active = report.summary?.activeInFrench ?? 0;
    console.log(`${report.locales.length} locales contrôlées, ${active} clés actives en français`);
    console.log(`${failures.length} anomalie(s) signalée(s), ${report.summary?.known ?? 0} écart(s) documenté(s)`);
    console.log(`${resolved.length} exception(s) à retirer après correction`);
    for (const issue of failures.slice(0, 35)) {
      const where = issue.file && issue.line ? ` (${issue.file}:${issue.line})` : "";
      console.log(`${issue.code} | ${issue.locale ?? "code"} | ${issue.key}${where}`);
    }
    if (failures.length > 35 || resolved.length) console.log("Détails : npm run i18n:check -- --json [--strict]");
  }
  if (failures.length || resolved.length) process.exitCode = 1;
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
