const choice = document.getElementById('screen-choice');
const fields = [...choice.querySelectorAll('[data-i18n], [data-i18n-label]')];
const catalogs = new Map();
let requestedLocale;
let revision = 0;

function normaliseLocale(value) {
  return typeof value === 'string' && /^[a-z]{2,3}(?:-[A-Z]{2})?$/.test(value) ? value : null;
}

function getChoiceLocale() {
  const fromUrl = new URLSearchParams(location.search).get('locale');
  const saved = document.cookie.match(/(?:^|;\s*)NEXT_LOCALE=([^;]*)/)?.[1];
  const preference = normaliseLocale(fromUrl) || normaliseLocale(saved);
  if (preference) return preference;
  try {
    const path = document.getElementById('wallet-iframe')?.contentWindow?.location.pathname;
    const embeddedLocale = path?.match(/^\/([^/]+)\/wallet\/?$/)?.[1];
    return normaliseLocale(embeddedLocale) || 'en';
  } catch {
    return 'en';
  }
}

async function readCatalog(locale) {
  if (catalogs.has(locale)) return catalogs.get(locale);
  try {
    const response = await fetch(`/locales/${locale}/common.json`);
    if (!response.ok) return null;
    const catalog = await response.json();
    catalogs.set(locale, catalog);
    return catalog;
  } catch {
    return null;
  }
}

function getText(catalog, key) {
  const text = key.split('.').reduce((value, segment) => value?.[segment], catalog);
  return typeof text === 'string' && text.trim() ? text : null;
}

async function localiseChoice() {
  if (choice.classList.contains('hidden')) return;
  const locale = getChoiceLocale();
  if (locale === requestedLocale) return;
  requestedLocale = locale;
  const currentRevision = ++revision;

  const catalog = await readCatalog(locale);
  const keys = fields.map(({ dataset }) => dataset.i18n || dataset.i18nLabel);
  const needsFallback = keys.some((key) => !getText(catalog, key));
  const fallback = needsFallback && locale !== 'en' ? await readCatalog('en') : null;
  if (currentRevision !== revision) return;
  if (!catalog && !fallback) {
    requestedLocale = undefined;
    return;
  }

  const appliedLocale = catalog ? locale : 'en';
  choice.lang = appliedLocale;
  choice.dir = /^(ar|ur)(-|$)/.test(appliedLocale) ? 'rtl' : 'ltr';
  fields.forEach((element, index) => {
    const key = keys[index];
    const text = getText(catalog, key) ?? getText(fallback, key);
    if (!text) return;
    if (element.dataset.i18nLabel) element.setAttribute('aria-label', text);
    else element.textContent = text;
  });
}

new MutationObserver(localiseChoice).observe(choice, { attributes: true, attributeFilter: ['class'] });
window.addEventListener('focus', localiseChoice);
window.addEventListener('storage', ({ key }) => {
  if (key === 'NEXT_LOCALE') localiseChoice();
});
localiseChoice();
