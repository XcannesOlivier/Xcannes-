#!/usr/bin/env node
const { runAudit } = require("./i18n/audit.cjs");

try {
  if (process.argv.length > 2) throw new Error("Usage : npm run i18n:audit");
  const { report } = runAudit();
  console.log(JSON.stringify(report, null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
