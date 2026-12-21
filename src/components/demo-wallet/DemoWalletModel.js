import { DEMO_PRIMARY_RECIPIENT_ADDRESS, getDemoRecipientName } from "./locales/demoRecipientNames";

// Fixed, fictional rates expressed as USD per unit.
export const DEMO_RATES_USD_PER_UNIT = Object.freeze({
  USD: 1,
  RLUSD: 1,
  EUR: 1.08,
  CAD: 0.74,
  CHF: 1.1,
  JPY: 0.0067,
  GBP: 1.26,
  MXN: 0.058,
  ARS: 0.0012,
  BRL: 0.2,
  AED: 0.272,
  NGN: 0.001,
  INR: 0.012,
  PHP: 0.018,
  XAF: 0.0017,
  AUD: 0.65,
  NZD: 0.61,
  CNY: 0.14,
  HKD: 0.13,
  SGD: 0.74,
  KRW: 0.00075,
  COP: 0.00024,
  CLP: 0.0011,
  PEN: 0.27,
  NOK: 0.093,
  SEK: 0.096,
  DKK: 0.145,
  PLN: 0.25,
  CZK: 0.044,
  HUF: 0.0027,
  RON: 0.22,
  TRY: 0.031,
  ZAR: 0.055,
  MAD: 0.1,
  EGP: 0.021,
  SAR: 0.267,
  THB: 0.028,
  MYR: 0.22,
  IDR: 0.000063,
  VND: 0.00004,
});

const DEMO_ALLOCATIONS_MODE = "usd_v2";

// All allocation values are in USD. RLUSD = total wallet balance.
// Sum of non-RLUSD allocations ≤ RLUSD − 250 (unallocated reserve).
const DEFAULT_DEMO_WALLETS = {
  A: {
    id: "A",
    label: "Alex Morgan",
    labelLocked: false,
    address: "GtxxxxXcannes123xxxxxxxxxxx",
    allocations: {
      RLUSD: 1000,
      EUR: 80,
      CAD: 50,
      CHF: 50,
      JPY: 65,
      GBP: 50,
      MXN: 65,
      ARS: 10,
      BRL: 35,
      AED: 0,
      NGN: 15,
      INR: 260,
      PHP: 10,
      XAF: 60,
    },
  },
  B: {
    id: "B",
    label: "Mes voyages",
    labelLocked: false,
    address: "GtxxxxXcannes456xxxxxxxxxxx",
    allocations: {
      RLUSD: 2500,
      EUR: 120,
      GBP: 80,
      CHF: 60,
      JPY: 90,
      MXN: 110,
      INR: 320,
      XAF: 140,
    },
  },
  C: {
    id: "C",
    label: "Mes économies",
    labelLocked: false,
    address: "rDEMO_SAVINGS_000000000003",
    allocations: { RLUSD: 0 },
  },
  D: {
    id: "D",
    label: "Mon activité pro",
    labelLocked: false,
    address: "rDEMO_BUSINESS_000000000004",
    allocations: { RLUSD: 0 },
  },
  E: {
    id: "E",
    label: "Mes projets",
    labelLocked: false,
    address: "rDEMO_PROJECTS_000000000005",
    allocations: { RLUSD: 0 },
  },
};

const LEGACY_DEFAULT_LABELS = {
  A: new Set(["Mr et Mme Dupont", "Wallet A", "Compte démo", "Compte demo"]),
  B: new Set(["Compte secondaire"]),
};

export function getDefaultDemoWalletLabel(walletId) {
  return DEFAULT_DEMO_WALLETS[walletId]?.label;
}

const DEMO_EVENT_SPREAD_BPS = 100;
const DEMO_EVENTS_MONTHS = 12;
export const DEMO_COUNTERPARTIES = [
  {
    label: "Merchant",
    address: "rDe_Receverpresentation_xxxxxxxxxxxxxxxxxxxxxx",
  },
  { label: "Payroll", address: "rDEMO_PAYROLL_xxxxxxxxxxxxxxxxxxxxxxx" },
  { label: "Friend", address: "rDEMO_FRIEND_xxxxxxxxxxxxxxxxxxxxxxxx" },
];

export const DEMO_EXTERNAL_RECIPIENTS = [
  { label: "Sofia García", address: DEMO_PRIMARY_RECIPIENT_ADDRESS },
  { label: "James Wilson", address: "rDEMO_EXTERNAL_000000000002" },
  { label: "Carlos Mendoza", address: "rDEMO_EXTERNAL_000000000003" },
  { label: "Emma Laurent", address: "rDEMO_EXTERNAL_000000000004" },
  { label: "Oliver Smith", address: "rDEMO_EXTERNAL_000000000005" },
  { label: "Marco Rossi", address: "rDEMO_EXTERNAL_000000000006" },
  { label: "Yuki Tanaka", address: "rDEMO_EXTERNAL_000000000007" },
  { label: "Lucas Silva", address: "rDEMO_EXTERNAL_000000000008" },
];

function safeNumber(value) {
  const num = Number(value);
  return Number.isFinite(num) ? num : null;
}



function clone(value) {
  if (typeof structuredClone === "function") return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

function newId() {
  if (globalThis?.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `demo_${Date.now()}_${Math.random().toString(16).slice(2)}`;
}

function createSeededRandom(seed) {
  let t = Number(seed) || 0;
  return () => {
    t += 0x6d2b79f5;
    let x = Math.imul(t ^ (t >>> 15), 1 | t);
    x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

function clampNumber(value, min, max) {
  if (!Number.isFinite(value)) return min;
  if (max != null && value > max) return max;
  if (min != null && value < min) return min;
  return value;
}

function formatUnits(value) {
  return Number(Number(value).toFixed(6));
}

// Convert a USD allocation back to display units (e.g. 80 USD → ~74 EUR).
function resolveDemoUnitsFromAllocation(currency, allocationUsd, ratesUsdPerUnit) {
  const upper = String(currency || "").toUpperCase();
  const usd = safeNumber(allocationUsd) ?? 0;
  if (!usd) return 0;
  const rate = Number(ratesUsdPerUnit?.[upper]);
  if (!Number.isFinite(rate) || rate <= 0) return 0;
  return formatUnits(usd / rate);
}

function buildDemoTimestamp(nextIndex, rand, now) {
  const monthsAgo = nextIndex % DEMO_EVENTS_MONTHS;
  const date = new Date(now.getTime());
  date.setUTCMonth(now.getUTCMonth() - monthsAgo);
  const maxDay = monthsAgo === 0 ? now.getUTCDate() : 26;
  const safeMax = Math.max(1, maxDay);
  date.setUTCDate(1 + Math.floor(rand() * safeMax));
  date.setUTCHours(
    9 + Math.floor(rand() * 9),
    Math.floor(rand() * 60),
    Math.floor(rand() * 60),
    0,
  );
  return date.getTime();
}

function buildSendEvent({
  fromWalletId,
  toWalletId,
  fromAddress,
  toAddress,
  fromLabel,
  toLabel,
  currency,
  amount,
  ratesUsdPerUnit,
  memo,
  ts,
}) {
  const usdPerUnit = ratesUsdPerUnit?.[currency] ?? 0;
  const evt = {
    id: newId(),
    ts,
    kind: "send",
    currency,
    amount: formatUnits(amount),
    usdValue: formatUnits(amount * usdPerUnit),
    memo: memo ? String(memo).slice(0, 80) : "",
  };
  if (fromWalletId) evt.from = fromWalletId;
  if (toWalletId) evt.to = toWalletId;
  if (fromAddress) evt.fromAddress = String(fromAddress);
  if (toAddress) evt.toAddress = String(toAddress);
  if (fromLabel) evt.fromLabel = String(fromLabel).slice(0, 60);
  if (toLabel) evt.toLabel = String(toLabel).slice(0, 60);
  return evt;
}

function buildConvertEvent({
  walletId,
  fromCurrency,
  toCurrency,
  amount,
  ratesUsdPerUnit,
  spreadBps = DEMO_EVENT_SPREAD_BPS,
  ts,
}) {
  const fromUsdPerUnit = ratesUsdPerUnit?.[fromCurrency] ?? null;
  const toUsdPerUnit = ratesUsdPerUnit?.[toCurrency] ?? null;
  if (!fromUsdPerUnit || !toUsdPerUnit) return null;
  const { usdGross, feeUsd, usdNet, toAmount } = getDemoConversionQuote(
    amount, fromUsdPerUnit, toUsdPerUnit, spreadBps,
  );
  return {
    id: newId(),
    ts,
    kind: "convert",
    wallet: walletId,
    fromCurrency,
    toCurrency,
    fromAmount: formatUnits(amount),
    toAmount: formatUnits(toAmount),
    usdGross: formatUnits(usdGross),
    feeUsd: formatUnits(feeUsd),
    usdNet: formatUnits(usdNet),
    spreadBps,
  };
}

function buildCashEvent({
  walletId,
  side,
  currency,
  amount,
  ratesUsdPerUnit,
  memo,
  ts,
}) {
  const usdPerUnit = ratesUsdPerUnit?.[currency] ?? 0;
  return {
    id: newId(),
    ts,
    kind: side === "sell" ? "sell" : "buy",
    wallet: walletId,
    currency,
    amount: formatUnits(amount),
    usdValue: formatUnits(amount * usdPerUnit),
    memo: memo ? String(memo).slice(0, 80) : "",
  };
}

function resolveWalletAllocation(wallet, currency) {
  const allocation = safeNumber(wallet?.allocations?.[currency]);
  return allocation && allocation > 0 ? allocation : 0;
}

function pickDemoAmount(
  allocation,
  { factor, min, maxFraction = 0.25, maxAbsolute = 5000 },
) {
  if (!Number.isFinite(allocation) || allocation <= 0) return 0;
  const base = allocation * factor;
  const maxByFraction = allocation * maxFraction;
  const capped = clampNumber(base, min, Math.min(maxByFraction, maxAbsolute));
  return formatUnits(capped);
}

function buildDemoEvents(wallets, ratesUsdPerUnit, now) {
  if (!wallets?.A) return [];
  const rand = createSeededRandom(0xcafebabe);
  let index = 0;
  const nextTs = () => {
    const ts = buildDemoTimestamp(index, rand, now);
    index += 1;
    return ts;
  };

  const events = [];
  const walletA = wallets.A;
  const allocations = walletA?.allocations || {};
  const currencyCodes = Object.keys(allocations)
    .map((code) => String(code).toUpperCase())
    .filter((code) => code);

  const uniqueCurrencies = Array.from(new Set(currencyCodes));
  const counterpartyForIndex = (i) =>
    DEMO_COUNTERPARTIES[i % DEMO_COUNTERPARTIES.length];

  uniqueCurrencies.forEach((currency, idx) => {
    const allocation = resolveWalletAllocation(walletA, currency);
    if (!allocation) return;
    const displayUnits = resolveDemoUnitsFromAllocation(
      currency,
      allocation,
      ratesUsdPerUnit,
    );

    // Outgoing payments.
    const counterparty = counterpartyForIndex(idx);
    const debitAmount = pickDemoAmount(displayUnits, {
      factor: 0.012,
      min: 0.2,
    });
    if (debitAmount) {
      events.push(
        buildSendEvent({
          fromWalletId: "A",
          toWalletId: null,
          toAddress: counterparty.address,
          toLabel: counterparty.label,
          currency,
          amount: debitAmount,
          ratesUsdPerUnit,
          memo: "Payment (demo)",
          ts: nextTs(),
        }),
      );
    }

    // Incoming settlements (credit) for realism.
    const creditAmount = pickDemoAmount(displayUnits, {
      factor: 0.006,
      min: 0.2,
    });
    if (creditAmount && idx % 3 === 0) {
      const fromParty = counterpartyForIndex(idx + 1);
      events.push(
        buildSendEvent({
          fromWalletId: null,
          toWalletId: "A",
          fromAddress: fromParty.address,
          fromLabel: fromParty.label,
          currency,
          amount: creditAmount,
          ratesUsdPerUnit,
          memo: "Settlement (demo)",
          ts: nextTs(),
        }),
      );
    }

    // Conversions (exclude RLUSD->RLUSD).
    if (currency !== "RLUSD") {
      const convertAmount = pickDemoAmount(displayUnits, {
        factor: 0.004,
        min: 0.1,
      });
      const event = buildConvertEvent({
        walletId: "A",
        fromCurrency: currency,
        toCurrency: "RLUSD",
        amount: convertAmount,
        ratesUsdPerUnit,
        spreadBps: DEMO_EVENT_SPREAD_BPS,
        ts: nextTs(),
      });
      if (event) events.push(event);
    }
  });

  // A few buys / sells to enrich statements.
  const rlusdAllocation = resolveWalletAllocation(walletA, "RLUSD");
  if (rlusdAllocation) {
    const amount = pickDemoAmount(rlusdAllocation, {
      factor: 0.08,
      min: 25,
      maxAbsolute: 180,
    });
    events.push(
      buildCashEvent({
        walletId: "A",
        side: "buy",
        currency: "RLUSD",
        amount,
        ratesUsdPerUnit,
        memo: "MoonPay (demo)",
        ts: nextTs(),
      }),
    );
  }
  ["EUR", "MXN", "INR", "XAF"].forEach((code) => {
    const currency = String(code).toUpperCase();
    const allocation = resolveWalletAllocation(walletA, currency);
    if (!allocation) return;
    const displayUnits = resolveDemoUnitsFromAllocation(
      currency,
      allocation,
      ratesUsdPerUnit,
    );
    const amount = pickDemoAmount(displayUnits, { factor: 0.007, min: 0.2 });
    events.push(
      buildCashEvent({
        walletId: "A",
        side: "sell",
        currency,
        amount,
        ratesUsdPerUnit,
        memo: "MoonPay (demo)",
        ts: nextTs(),
      }),
    );
  });

  return events.sort((a, b) => b.ts - a.ts);
}

export function getDemoCounterpartyLabel(state, walletId, address, locale) {
  return state.wallets?.[walletId]?.label ||
    (locale && address === DEMO_PRIMARY_RECIPIENT_ADDRESS ? getDemoRecipientName(locale) : "") ||
    DEMO_EXTERNAL_RECIPIENTS.find((party) => party.address === address)?.label ||
    DEMO_COUNTERPARTIES.find((party) => party.address === address)?.label ||
    "";
}

export function buildDefaultDemoState(referenceTime = Date.now()) {
  const wallets = clone(DEFAULT_DEMO_WALLETS);
  return {
    wallets,
    events: buildDemoEvents(wallets, DEMO_RATES_USD_PER_UNIT, new Date(referenceTime)),
    meta: { allocationsMode: DEMO_ALLOCATIONS_MODE },
  };
}

export function migrateDemoState(state) {
  if (!state || typeof state !== "object") return state;
  const base = buildDefaultDemoState();
  const previousMode = state?.meta?.allocationsMode || null;
  const wallets = state.wallets || {};
  const allowedWalletIds = new Set(Object.keys(base.wallets || {}));

  Object.entries(wallets).forEach(([walletId, wallet]) => {
    if (!wallet || typeof wallet !== "object") return;
    if (!allowedWalletIds.has(walletId)) return;
    const target = base.wallets[walletId] || {};
    const { allocations, ...rest } = wallet;
    Object.assign(target, rest);

    // If stored state uses an older allocation format, reset to defaults.
    if (previousMode !== DEMO_ALLOCATIONS_MODE) {
      // Keep default allocations from base — skip merge.
    } else {
      if (!target.allocations || typeof target.allocations !== "object") {
        target.allocations = {};
      }
      Object.entries(allocations || {}).forEach(([code, value]) => {
        const upper = String(code || "").toUpperCase();
        target.allocations[upper] = value;
      });
    }

    const defaultLabel = DEFAULT_DEMO_WALLETS[walletId].label;
    const normalizedLabel = String(target.label || "").trim();
    if (!normalizedLabel || LEGACY_DEFAULT_LABELS[walletId]?.has(normalizedLabel)) {
      target.label = defaultLabel;
      target.labelLocked = false;
    } else if (walletId === "A" && normalizedLabel === defaultLabel) {
      target.labelLocked = false;
    } else if (typeof target.labelLocked !== "boolean") {
      target.labelLocked = walletId === "A";
    }

    if (walletId === "A") {
      const normalizedAddress = String(target?.address || "").trim();
      if (
        !normalizedAddress ||
        normalizedAddress === "rDEMO_WALLET_A_xxxxxxxxxxxxxxxxxxxxxxxx" ||
        normalizedAddress.startsWith("rGt_Comptedepresentation_")
      ) {
        target.address = DEFAULT_DEMO_WALLETS.A.address;
      }
    }

    base.wallets[walletId] = target;
  });

  const incomingEvents = Array.isArray(state.events) ? clone(state.events) : [];
  base.events = incomingEvents.length ? incomingEvents : base.events;
  base.meta = { ...(base.meta || {}), allocationsMode: DEMO_ALLOCATIONS_MODE };

  return base;
}

export function walletUsdTotal(wallet) {
  const rlusd = safeNumber(wallet?.allocations?.RLUSD);
  return rlusd && rlusd > 0 ? rlusd : 0;
}

export function ensureAllocation(wallet, currencyCode) {
  const upper = String(currencyCode || "").toUpperCase();
  const allocations = wallet?.allocations || {};
  if (allocations[upper] === undefined) {
    allocations[upper] = 0;
  }
  return allocations;
}

export function getWalletAddress(state, walletId) {
  const wallet = state?.wallets?.[walletId];
  return wallet?.address || "";
}

function pushEvent(state, event) {
  if (!state.events) state.events = [];
  state.events.unshift(event);
}

function resolveDemoAmountUsd(currency, amountUnits, ratesUsdPerUnit) {
  const upper = String(currency || "").toUpperCase();
  const usdPerUnit = ratesUsdPerUnit?.[upper];
  if (!usdPerUnit) return null;
  const units = safeNumber(amountUnits);
  if (units === null) return null;
  return units * usdPerUnit;
}

// All allocations are stored in USD — just return the stored value.
function resolveDemoAvailableUsd(wallet, currency) {
  const upper = String(currency || "").toUpperCase();
  return safeNumber(wallet?.allocations?.[upper]) ?? 0;
}

function applyDemoDebitAllocation(wallet, currency, amountUsd) {
  const upper = String(currency || "").toUpperCase();
  ensureAllocation(wallet, upper);
  const current = safeNumber(wallet.allocations[upper]) ?? 0;
  wallet.allocations[upper] = Number((current - amountUsd).toFixed(6));
}

function applyDemoCreditAllocation(wallet, currency, amountUsd) {
  const upper = String(currency || "").toUpperCase();
  ensureAllocation(wallet, upper);
  const current = safeNumber(wallet.allocations[upper]) ?? 0;
  wallet.allocations[upper] = Number((current + amountUsd).toFixed(6));
}

export function applyDemoSend({
  state,
  fromWalletId,
  toWalletId,
  toAddress,
  currencyCode,
  amountUnits,
  memo,
  ratesUsdPerUnit,
}) {
  const amount = safeNumber(amountUnits);
  if (!state || !state.wallets) return { ok: false, error: "invalid_state" };
  if (!amount || amount <= 0) return { ok: false, error: "invalid_amount" };

  const fromWallet = state.wallets[fromWalletId];
  const toWallet = toWalletId ? state.wallets[toWalletId] : null;
  if (!fromWallet) return { ok: false, error: "invalid_wallet" };
  if (toWalletId && !toWallet) return { ok: false, error: "invalid_wallet" };

  const currency = String(currencyCode || "").toUpperCase();
  const amountUsd = resolveDemoAmountUsd(currency, amount, ratesUsdPerUnit);
  if (!amountUsd) return { ok: false, error: "unsupported_currency" };

  const availableUsd = resolveDemoAvailableUsd(fromWallet, currency);
  if (amountUsd > availableUsd)
    return { ok: false, error: "insufficient_funds" };

  // Debit the fiat-line allocation.
  applyDemoDebitAllocation(fromWallet, currency, amountUsd);
  // For non-RLUSD currencies, also debit the RLUSD total (wallet balance shrinks).
  if (currency !== "RLUSD") {
    ensureAllocation(fromWallet, "RLUSD");
    const rlusdCurrent = safeNumber(fromWallet.allocations.RLUSD) ?? 0;
    fromWallet.allocations.RLUSD = Number(
      (rlusdCurrent - amountUsd).toFixed(6),
    );
  }
  if (toWallet) {
    applyDemoCreditAllocation(toWallet, currency, amountUsd);
    if (currency !== "RLUSD") {
      ensureAllocation(toWallet, "RLUSD");
      const rlusdCurrent = safeNumber(toWallet.allocations.RLUSD) ?? 0;
      toWallet.allocations.RLUSD = Number(
        (rlusdCurrent + amountUsd).toFixed(6),
      );
    }
  }

  const event = {
    id: newId(),
    ts: Date.now(),
    kind: "send",
    from: fromWalletId,
    currency,
    amount,
    usdValue: amountUsd,
    memo: String(memo || "").slice(0, 80),
  };
  if (toWalletId) event.to = toWalletId;
  if (toAddress) event.toAddress = String(toAddress);
  pushEvent(state, event);

  return { ok: true, event };
}

export function getDemoConversionQuote(amount, fromRate, toRate, spreadBps = DEMO_EVENT_SPREAD_BPS) {
  const usdGross = amount * fromRate;
  const feeUsd = (usdGross * spreadBps) / 10_000;
  const usdNet = Math.max(0, usdGross - feeUsd);
  return { usdGross, feeUsd, usdNet, toAmount: usdNet / toRate };
}

export function applyDemoConvert({
  state,
  walletId,
  fromCurrencyCode,
  toCurrencyCode,
  amountUnits,
  spreadBps = DEMO_EVENT_SPREAD_BPS,
  ratesUsdPerUnit,
}) {
  const amount = safeNumber(amountUnits);
  if (!state || !state.wallets) return { ok: false, error: "invalid_state" };
  if (!amount || amount <= 0) return { ok: false, error: "invalid_amount" };

  const wallet = state.wallets[walletId];
  if (!wallet) return { ok: false, error: "invalid_wallet" };

  const fromCurrency = String(fromCurrencyCode || "").toUpperCase();
  const toCurrency = String(toCurrencyCode || "").toUpperCase();
  if (!fromCurrency || !toCurrency || fromCurrency === toCurrency) {
    return { ok: false, error: "invalid_pair" };
  }

  const fromUsdPerUnit = ratesUsdPerUnit?.[fromCurrency] ?? null;
  const toUsdPerUnit = ratesUsdPerUnit?.[toCurrency] ?? null;
  if (!fromUsdPerUnit || !toUsdPerUnit) {
    return { ok: false, error: "unsupported_currency" };
  }

  const { usdGross, feeUsd, usdNet, toAmount } = getDemoConversionQuote(
    amount, fromUsdPerUnit, toUsdPerUnit, spreadBps,
  );

  const rlusdCurrent = safeNumber(wallet.allocations?.RLUSD) ?? 0;
  if (feeUsd > rlusdCurrent + 1e-9)
    return { ok: false, error: "insufficient_funds" };

  if (fromCurrency === "RLUSD") {
    // Allocating unallocated RLUSD to a fiat line.
    const totalAllocatedUsd = Object.entries(wallet.allocations || {}).reduce(
      (sum, [code, value]) => {
        if (String(code).toUpperCase() === "RLUSD") return sum;
        return sum + (safeNumber(value) ?? 0);
      },
      0,
    );
    const unallocatedUsd = rlusdCurrent - totalAllocatedUsd;
    if (usdGross > unallocatedUsd)
      return { ok: false, error: "insufficient_funds" };
    applyDemoCreditAllocation(wallet, toCurrency, usdNet);
  } else if (toCurrency === "RLUSD") {
    // Deallocating a fiat line back to unallocated RLUSD.
    const availableUsd = resolveDemoAvailableUsd(wallet, fromCurrency);
    if (usdGross > availableUsd)
      return { ok: false, error: "insufficient_funds" };
    applyDemoDebitAllocation(wallet, fromCurrency, usdGross);
  } else {
    // Fiat → fiat conversion.
    const availableUsd = resolveDemoAvailableUsd(wallet, fromCurrency);
    if (usdGross > availableUsd)
      return { ok: false, error: "insufficient_funds" };
    applyDemoDebitAllocation(wallet, fromCurrency, usdGross);
    applyDemoCreditAllocation(wallet, toCurrency, usdNet);
  }

  // Spread fee always deducted from RLUSD total.
  if (feeUsd > 0) {
    ensureAllocation(wallet, "RLUSD");
    wallet.allocations.RLUSD = Number(
      (Number(wallet.allocations.RLUSD || 0) - feeUsd).toFixed(6),
    );
  }

  const event = {
    id: newId(),
    ts: Date.now(),
    kind: "convert",
    wallet: walletId,
    fromCurrency,
    toCurrency,
    fromAmount: amount,
    toAmount,
    usdGross,
    feeUsd,
    usdNet,
    spreadBps,
  };
  pushEvent(state, event);

  return { ok: true, event };
}

export function applyDemoBuySell({
  state,
  walletId,
  side, // "buy" | "sell"
  amountUnits,
  currency,
  ratesUsdPerUnit,
  memo,
}) {
  const amount = safeNumber(amountUnits);
  if (!state || !state.wallets) return { ok: false, error: "invalid_state" };
  if (!amount || amount <= 0) return { ok: false, error: "invalid_amount" };

  const wallet = state.wallets[walletId];
  if (!wallet) return { ok: false, error: "invalid_wallet" };

  const amountUsd = resolveDemoAmountUsd(currency, amount, ratesUsdPerUnit);
  if (!Number.isFinite(amountUsd) || amountUsd <= 0) {
    return { ok: false, error: "unsupported_currency" };
  }

  const totalUsd = resolveDemoAvailableUsd(wallet, "RLUSD");
  const allocatedUsd = Object.entries(wallet.allocations || {}).reduce(
    (sum, [code, value]) => code === "RLUSD" || code === "USD" ? sum : sum + (safeNumber(value) ?? 0),
    0,
  );
  const availableUsd = currency === "RLUSD"
    ? totalUsd - allocatedUsd
    : resolveDemoAvailableUsd(wallet, currency);

  if (side === "sell") {
    if (amountUsd > Math.min(availableUsd, totalUsd) + 1e-9) {
      return { ok: false, error: "insufficient_funds" };
    }
    applyDemoDebitAllocation(wallet, "RLUSD", amountUsd);
    if (currency !== "RLUSD") applyDemoDebitAllocation(wallet, currency, amountUsd);
  } else {
    applyDemoCreditAllocation(wallet, "RLUSD", amountUsd);
    if (currency !== "RLUSD") applyDemoCreditAllocation(wallet, currency, amountUsd);
  }

  const event = buildCashEvent({
    walletId,
    side,
    currency,
    amount,
    ratesUsdPerUnit,
    memo,
    ts: Date.now(),
  });
  pushEvent(state, event);

  return { ok: true, event };
}

