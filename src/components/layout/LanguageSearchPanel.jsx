import { useEffect, useMemo, useRef, useState } from "react";
import { CheckIcon, MagnifyingGlassIcon } from "@heroicons/react/24/outline";
import { useTranslation } from "next-i18next";
import styles from "./LanguageSearchPanel.module.css";

function normalize(value) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
}

function indexLanguages(languages, locale) {
  const languageNames = [locale, "en"].map((tag) => new Intl.DisplayNames(tag, { type: "language" }));
  const regionNames = [locale, "en"].map((tag) => new Intl.DisplayNames(tag, { type: "region" }));
  const counts = new Map();
  for (const { baseCode } of languages) counts.set(baseCode, (counts.get(baseCode) ?? 0) + 1);

  return languages.map((language) => {
    const { code, baseCode, label, region } = language;
    const translatedNames = languageNames.flatMap((names) => [names.of(baseCode), names.of(code)]);
    const regions = region ? regionNames.map((names) => names.of(region)) : [];
    return {
      ...language,
      regionLabel: counts.get(baseCode) > 1 ? regions[0] : undefined,
      terms: [...new Set([code, label, ...translatedNames, ...regions].filter(Boolean).map(normalize))],
    };
  });
}

function filterLanguages(index, query, locale) {
  const term = normalize(query);
  if (!term) return index;

  const words = term.split(" ");
  const matches = index.flatMap((language) => {
    const { terms } = language;
    if (!words.every((word) => terms.some((name) => name.includes(word)))) return [];
    const score = terms.includes(term) ? 0
      : terms.some((name) => name.startsWith(term)) ? 1
      : terms.some((name) => name.includes(term)) ? 2 : 3;
    return [{ language, score }];
  });

  const collator = new Intl.Collator(locale);
  return matches.sort((a, b) => a.score - b.score ||
    collator.compare(a.language.label, b.language.label)).map(({ language }) => language);
}

function moveFocus(event) {
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;

  const { currentTarget, target, key } = event;
  const input = currentTarget.querySelector("input");
  if (target === input && (key === "Home" || key === "End")) return;
  const options = [...currentTarget.querySelectorAll("li button")];
  if (!options.length) return;

  const index = options.indexOf(target);
  const next = key === "Home" ? options[0]
    : key === "End" ? options.at(-1)
    : key === "ArrowDown" ? options[Math.min(index + 1, options.length - 1)]
    : index === -1 ? options.at(-1) : options[index - 1] ?? input;
  event.preventDefault();
  next.focus();
}

export default function LanguageSearchPanel({ id, languages, locale, currentCode, onSelect }) {
  const { t } = useTranslation("common");
  const [query, setQuery] = useState("");
  const inputRef = useRef(null);
  const resultsRef = useRef(null);
  const index = useMemo(() => indexLanguages(languages, locale), [languages, locale]);
  const results = useMemo(() => filterLanguages(index, query, locale), [index, query, locale]);
  const label = t("langswitcher_search", "Search for a language…");

  useEffect(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div id={id} className={styles.panel} onKeyDown={moveFocus}>
      <label className={styles.field}>
        <MagnifyingGlassIcon aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          aria-label={label}
          placeholder={label}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            if (resultsRef.current) resultsRef.current.scrollTop = 0;
          }}
        />
      </label>
      {results.length ? (
        <ul ref={resultsRef} className={styles.results}>
          {results.map(({ code, label: nativeLabel, regionLabel }) => (
            <li key={code}>
              <button
                className={styles.result}
                type="button"
                onClick={() => onSelect(code)}
                aria-current={code === currentCode ? "true" : undefined}
              >
                <span className={styles.name} lang={code} dir="auto">{nativeLabel}</span>
                {regionLabel && <span className={styles.region}>{regionLabel}</span>}
                {code === currentCode && <CheckIcon className={styles.check} aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      ) : <p className={styles.noResults} role="status">{t("langswitcher_no_results", "No results")}</p>}
    </div>
  );
}
