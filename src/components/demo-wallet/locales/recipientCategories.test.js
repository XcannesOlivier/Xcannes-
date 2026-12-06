import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { expect, test } from 'vitest';
import recipientCategoryLabels from './recipientCategories.json';

const require = createRequire(import.meta.url);
const { i18n: { locales } } = require('../../../../next-i18next.config.js');

test('recipient labels match the common catalog for every supported locale', () => {
  expect(Object.keys(recipientCategoryLabels).sort()).toEqual([...locales].sort());

  for (const locale of locales) {
    const catalog = new URL(`../../../../public/locales/${locale}/common.json`, import.meta.url);
    const messages = JSON.parse(readFileSync(catalog, 'utf8'));
    expect(recipientCategoryLabels[locale]).toEqual({
      own: messages.demo_recipient_own_accounts,
      external: messages.demo_recipient_external_accounts,
    });
  }
});
