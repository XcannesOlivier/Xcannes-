const fs = require("node:fs");
const path = require("node:path");
const { parse } = require("@babel/parser");
const traverse = require("@babel/traverse").default;

const sourceExtension = /\.[cm]?[jt]sx?$/;
const testFile = /\.(?:test|spec)\.|\/(?:__tests__|tests)\//;
const translationNames = /^(?:t|translate|tr|tt|safeT|i18nT|localT|tCommon|localizedT|translateKey|tx|tForLocale)$/;
const visibleAttributes = new Set([
  "title", "label", "description", "subtitle", "heading", "placeholder",
  "aria-label", "aria-description", "alt", "message", "emptyLabel",
  "helperText", "hint", "tooltip", "buttonLabel", "error",
]);

function listFiles(root, relative = "") {
  return fs.readdirSync(path.join(root, relative), { withFileTypes: true })
    .flatMap((entry) => {
      const file = path.posix.join(relative, entry.name);
      if (entry.isDirectory()) return listFiles(root, file);
      return entry.isFile() && sourceExtension.test(file) ? [file] : [];
    }).sort();
}

function combine(left, right) {
  if (!left || !right || left.length * right.length > 250) return null;
  return left.flatMap((first) => right.map((second) => first + second));
}

function resolveStrings(expression, depth = 0) {
  if (!expression?.node || depth > 12) return null;
  const resolve = (child) => resolveStrings(child, depth + 1);
  const collect = (children) => {
    const values = children.map(resolve);
    return values.some((item) => item === null) ? null : values.flat();
  };
  if (expression.isStringLiteral()) return [expression.node.value];
  if (expression.isSpreadElement()) return resolve(expression.get("argument"));
  if (expression.isArrayExpression()) return collect(expression.get("elements"));
  if (expression.isConditionalExpression()) {
    return collect([expression.get("consequent"), expression.get("alternate")]);
  }
  if (expression.isLogicalExpression()) {
    return collect([expression.get("left"), expression.get("right")]);
  }
  if (expression.isBinaryExpression({ operator: "+" })) {
    return combine(resolve(expression.get("left")), resolve(expression.get("right")));
  }
  if (expression.isTemplateLiteral()) {
    const values = expression.get("expressions");
    return expression.get("quasis").reduce((prefix, quasi, index) => {
      const head = combine(prefix, [quasi.node.value.cooked]);
      return index < values.length ? combine(head, resolve(values[index])) : head;
    }, [""]);
  }
  if (expression.isIdentifier()) {
    const binding = expression.scope.getBinding(expression.node.name);
    if (binding?.constant && binding.path.isVariableDeclarator()) {
      return resolve(binding.path.get("init"));
    }
  }
  if (expression.isMemberExpression() || expression.isOptionalMemberExpression()) {
    const object = expression.get("object");
    const binding = object.isIdentifier() && object.scope.getBinding(object.node.name);
    const value = binding?.constant && binding.path.isVariableDeclarator()
      ? binding.path.get("init") : object;
    if (!value.isObjectExpression()) return null;
    const property = expression.get("property");
    const names = expression.node.computed ? resolve(property) : [property.node.name];
    if (!names) return null;
    const matches = value.get("properties").filter((item) => item.isObjectProperty()
      && !item.node.computed && names.includes(item.node.key.name ?? item.node.key.value));
    return matches.length === names.length ? collect(matches.map((item) => item.get("value"))) : null;
  }
  return null;
}

function modulePath(from, specifier, files) {
  const base = specifier.startsWith("@/") ? "src/" + specifier.slice(2)
    : specifier.startsWith(".") ? path.posix.join(path.posix.dirname(from), specifier) : null;
  if (!base) return null;
  if (files.has(base)) return base;
  for (const name of [base, base + "/index"]) {
    for (const suffix of [".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs"]) {
      if (files.has(name + suffix)) return name + suffix;
    }
  }
  return null;
}

function scanSource(root, usage) {
  const appFiles = listFiles(root, "src");
  const scriptFiles = listFiles(root, "scripts").filter((file) => !file.startsWith("scripts/i18n/"));
  const files = new Set(appFiles);
  const records = new Map();
  const errors = [];
  for (const file of [...appFiles, ...scriptFiles]) {
    const text = fs.readFileSync(path.join(root, file), "utf8");
    const record = { imports: new Set(), calls: [], literals: [], hardcoded: [], reads: [] };
    records.set(file, record);
    let ast;
    try {
      ast = parse(text, {
        sourceType: "unambiguous",
        plugins: ["jsx", ...(/\.tsx?$/.test(file) ? ["typescript"] : [])],
      });
    } catch (error) {
      errors.push({ file, line: error.loc?.line, message: error.message });
      continue;
    }
    const location = (node) => ({ file, line: node.loc.start.line });
    const spelling = (node) => text.slice(node.start, node.end).replace(/\s+/g, " ");
    const addImport = (value) => {
      if (typeof value !== "string") return;
      const resolved = modulePath(file, value, files);
      if (resolved) record.imports.add(resolved);
    };
    const hardcoded = (node, kind, value) => {
      const normalized = value?.replace(/\s+/g, " ").trim();
      if (normalized && /\p{L}{2}/u.test(normalized) && !/^(?:\/|https?:|#)/.test(normalized)) {
        record.hardcoded.push({ ...location(node), kind, text: normalized });
      }
    };
    const literalText = (expression, kind) => {
      if (expression.isStringLiteral()) hardcoded(expression.node, kind, expression.node.value);
      if (expression.isTemplateLiteral()) {
        hardcoded(expression.node, kind, expression.node.quasis.map((part) => part.value.cooked).join("${…}"));
      }
      if (expression.isConditionalExpression() || expression.isLogicalExpression()) {
        const branches = expression.isConditionalExpression() ? ["consequent", "alternate"] : ["left", "right"];
        branches.forEach((branch) => literalText(expression.get(branch), kind));
      }
    };
    const call = (cursor) => {
      const callee = cursor.get("callee");
      const args = cursor.get("arguments");
      if ((callee.isImport() || callee.isIdentifier({ name: "require" })) && args[0]?.isStringLiteral()) {
        addImport(args[0].node.value);
      }
      if (callee.isIdentifier({ name: "useTranslation" }) && args[0]) {
        const namespaces = resolveStrings(args[0]);
        if (namespaces) {
          for (const namespace of namespaces.filter((value) => value !== "common")) {
            record.calls.push({ ...location(cursor.node), expression: spelling(args[0].node),
              kind: "namespace", keys: [], namespace });
          }
        } else {
          record.calls.push({ ...location(cursor.node), expression: spelling(args[0].node),
            kind: "namespace dynamique", keys: null });
        }
      }
      if (!args.length) return;
      const member = (callee.isMemberExpression() || callee.isOptionalMemberExpression()) && callee.node;
      const method = member && (member.property.name ?? member.property.value);
      const instance = member && /i18n/i.test(spelling(member.object));
      if (!((callee.isIdentifier() && translationNames.test(callee.node.name))
        || (instance && ["t", "exists", "getResource"].includes(method)))) return;
      const key = method === "getResource" ? args[2] : args[0];
      if (!key?.node) return;
      const options = args.find((argument, index) => index > 0 && argument.isObjectExpression());
      const properties = options?.get("properties").filter((prop) => prop.isObjectProperty()) ?? [];
      const propertiesByName = new Map(properties.map((prop) => [prop.node.key.name ?? prop.node.key.value, prop.get("value")]));
      const binding = callee.isIdentifier() ? cursor.scope.getBinding(callee.node.name) : null;
      record.calls.push({
        ...location(cursor.node),
        expression: spelling(key.node),
        kind: key.isStringLiteral() ? binding?.kind === "param" ? "indirect" : "appel" : "dynamique",
        keys: resolveStrings(key),
        count: propertiesByName.has("count"),
        ordinal: propertiesByName.get("ordinal")?.isBooleanLiteral({ value: true }) ?? false,
        namespace: method === "getResource" && args[1]?.isStringLiteral() ? args[1].node.value
          : propertiesByName.get("ns")?.node.value,
      });
    };
    const catalogRead = (cursor) => {
      const { object, property, computed } = cursor.node;
      const roots = usage.catalogReads[file] ?? [];
      if (object.type !== "Identifier" || !roots.includes(object.name)) return;
      const key = computed ? resolveStrings(cursor.get("property")) : [property.name];
      record.reads.push({ ...location(cursor.node), expression: spelling(cursor.node), kind: "lecture JSON", keys: key });
    };
    traverse(ast, {
      ImportDeclaration(cursor) { addImport(cursor.node.source.value); },
      ExportNamedDeclaration(cursor) { addImport(cursor.node.source?.value); },
      ExportAllDeclaration(cursor) { addImport(cursor.node.source.value); },
      CallExpression: call,
      OptionalCallExpression: call,
      MemberExpression: catalogRead,
      OptionalMemberExpression: catalogRead,
      StringLiteral(cursor) { record.literals.push({ ...location(cursor.node), key: cursor.node.value }); },
      JSXText(cursor) { hardcoded(cursor.node, "texte JSX", cursor.node.value); },
      JSXExpressionContainer(cursor) {
        if (cursor.parentPath.isJSXElement() || cursor.parentPath.isJSXFragment()) {
          literalText(cursor.get("expression"), "expression JSX");
        }
      },
      JSXAttribute(cursor) {
        const name = cursor.node.name.name;
        const value = cursor.get("value");
        if (!value.node) return;
        const expression = value.isJSXExpressionContainer() ? value.get("expression") : value;
        if (visibleAttributes.has(name)) literalText(expression, name);
        if (name === "i18nKey" || name === "tKey") {
          record.calls.push({ ...location(cursor.node), expression: spelling(expression.node),
            kind: name, keys: resolveStrings(expression) });
        }
      },
    });
  }

  const reachable = new Set();
  const pending = appFiles.filter((file) => file.startsWith("src/pages/")
    && !file.startsWith("src/pages/api/") && !testFile.test(file));
  while (pending.length) {
    const file = pending.pop();
    if (reachable.has(file) || testFile.test(file)) continue;
    reachable.add(file);
    pending.push(...records.get(file).imports);
  }
  for (const file of usage.staticCatalogMarkup ?? []) {
    const markupFile = path.join(root, file);
    if (!fs.existsSync(markupFile)) {
      errors.push({ file, message: "Fichier HTML déclaré pour i18n introuvable." });
      continue;
    }
    const calls = fs.readFileSync(markupFile, "utf8").split("\n").flatMap((line, index) =>
      Array.from(line.matchAll(/\b(data-i18n(?:-label)?)="([^"]+)"/g), ([, kind, key]) => ({
        file, line: index + 1, expression: key, kind, keys: [key],
      })));
    records.set(file, { calls, reads: [], literals: [], hardcoded: [], imports: new Set() });
    reachable.add(file);
  }
  return { records, reachable, errors };
}

module.exports = { scanSource };
