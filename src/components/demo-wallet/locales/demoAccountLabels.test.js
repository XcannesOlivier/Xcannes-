import { expect, it } from "vitest";
import config from "../../../../next-i18next.config";
import { buildDefaultDemoState, getDemoCounterpartyLabel, migrateDemoState } from "../DemoWalletModel";
import { getDemoAccountLabels, getDemoWalletDisplayLabel } from "./demoAccountLabels";

import { DEMO_PRIMARY_RECIPIENT_ADDRESS, getDemoRecipientName } from "./demoRecipientNames";

it("uses the same fictional recipient in the explanations and wallet history", () => {
  const state = buildDefaultDemoState();
  const names = config.i18n.locales.map((locale) => {
    const name = getDemoRecipientName(locale);
    expect(name, locale).toBeTruthy();
    expect(name, locale).not.toBe(getDemoAccountLabels(locale).A);
    expect(getDemoCounterpartyLabel(state, undefined, DEMO_PRIMARY_RECIPIENT_ADDRESS, locale)).toBe(name);
    return name;
  });
  expect(new Set(names).size).toBe(47);
  expect(getDemoRecipientName("es")).toBe("Sofía García");
  expect(getDemoRecipientName("ar-MA")).toMatch(/\p{Script=Arabic}/u);
  expect(getDemoRecipientName("ja")).toMatch(/\p{Script=Han}/u);
});

it("adapts the fictional holder and subaccount labels in the 47 locales", () => {
  const { wallets } = buildDefaultDemoState();
  expect(config.i18n.locales).toHaveLength(47);
  for (const locale of config.i18n.locales) {
    const names = Object.values(wallets).map((wallet) => getDemoWalletDisplayLabel(wallet, locale));
    expect(names.every(Boolean), locale).toBe(true);
    expect(new Set(names).size, locale).toBe(5);
    expect(getDemoAccountLabels(locale).switchAccount, locale).toBeTruthy();
    if (locale !== "en") expect(names[0], locale).not.toBe("Alex Morgan");
  }
  expect(Object.values(wallets).map((wallet) => getDemoWalletDisplayLabel(wallet, "es"))).toEqual([
    "Marco López", "Mis viajes", "Mis ahorros", "Mi negocio", "Mis proyectos",
  ]);
  expect(getDemoWalletDisplayLabel(wallets.A, "en")).toBe("Alex Morgan");
  expect(getDemoWalletDisplayLabel(wallets.A, "ar-MA")).not.toBe(getDemoWalletDisplayLabel(wallets.A, "ar-EG"));
  expect(getDemoWalletDisplayLabel(wallets.B, "ar-MA")).toBe(getDemoWalletDisplayLabel(wallets.B, "ar-EG"));
});

it("localizes migrated default labels without changing stored data or custom labels", () => {
  const state = buildDefaultDemoState();
  state.wallets.A.label = "Compte démo";
  state.wallets.C.label = "Budget 2027";
  const { wallets } = migrateDemoState(state);
  expect(getDemoWalletDisplayLabel(wallets.A, "es")).toBe("Marco López");
  expect(getDemoWalletDisplayLabel(wallets.C, "es")).toBe("Budget 2027");
  expect(wallets.A.label).toBe("Alex Morgan");
  expect(wallets.C.label).toBe("Budget 2027");
  expect(state.wallets.A.label).toBe("Compte démo");
});
