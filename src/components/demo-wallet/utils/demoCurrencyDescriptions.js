import { createContext, useCallback, useContext } from "react";
import { DEMO_RATES_USD_PER_UNIT } from "../DemoWalletModel";
import { getDisplayCurrencyCode } from "../demoWalletDashboardConfig";

export const DemoCurrencyNamesContext = createContext({});

const englishNames = {
  // Fiat - Principales
  USD: "US Dollar",
  EUR: "Euro",
  GBP: "British Pound",
  JPY: "Japanese Yen",
  CHF: "Swiss Franc",
  CAD: "Canadian Dollar",
  AUD: "Australian Dollar",
  NZD: "New Zealand Dollar",
  CNY: "Chinese Yuan",
  CNH: "Chinese Yuan Offshore",
  HKD: "Hong Kong Dollar",
  SGD: "Singapore Dollar",
  KRW: "South Korean Won",
  INR: "Indian Rupee",
  BRL: "Brazilian Real",
  MXN: "Mexican Peso",
  ZAR: "South African Rand",
  RUB: "Russian Ruble",
  TRY: "Turkish Lira",
  SEK: "Swedish Krona",
  NOK: "Norwegian Krone",
  DKK: "Danish Krone",
  PLN: "Polish Zloty",
  CZK: "Czech Koruna",
  HUF: "Hungarian Forint",
  RON: "Romanian Leu",

  // Moyen-Orient
  AED: "Emirati Dirham",
  SAR: "Saudi Arabian Riyal",
  QAR: "Qatari Riyal",
  KWD: "Kuwaiti Dinar",
  BHD: "Bahraini Dinar",
  OMR: "Omani Rial",
  JOD: "Jordanian Dinar",
  ILS: "Israeli Shekel",
  IQD: "Iraqi Dinar",
  SYP: "Syrian Pound",
  LBP: "Lebanese Pound",
  YER: "Yemeni Rial",

  // Asie
  THB: "Thai Baht",
  MYR: "Malaysian Ringgit",
  IDR: "Indonesian Rupiah",
  PHP: "Philippine Peso",
  VND: "Vietnamese Dong",
  PKR: "Pakistani Rupee",
  BDT: "Bangladeshi Taka",
  LKR: "Sri Lankan Rupee",
  NPR: "Nepalese Rupee",
  AFN: "Afghan Afghani",
  MMK: "Burmese Kyat",
  KHR: "Cambodian Riel",
  LAK: "Lao Kip",
  TWD: "Taiwan Dollar",
  MOP: "Macanese Pataca",

  // Amérique Latine & Caraïbes
  ARS: "Argentine Peso",
  CLP: "Chilean Peso",
  COP: "Colombian Peso",
  PEN: "Sol",
  SOL: "Sol",
  VES: "Venezuelan Bolivar",
  UYU: "Uruguayan Peso",
  PYG: "Paraguayan Guarani",
  BOB: "Bolivian Boliviano",
  CRC: "Costa Rican Colon",
  GTQ: "Guatemalan Quetzal",
  HNL: "Honduran Lempira",
  NIO: "Nicaraguan Cordoba",
  PAB: "Panamanian Balboa",
  DOP: "Dominican Peso",
  HTG: "Haitian Gourde",
  JMD: "Jamaican Dollar",
  TTD: "Trinidad and Tobago Dollar",
  BBD: "Barbadian Dollar",
  BSD: "Bahamian Dollar",
  BZD: "Belizean Dollar",
  SVC: "Salvadoran Colon",
  CUP: "Cuban Peso",

  // Afrique
  EGP: "Egyptian Pound",
  MAD: "Moroccan Dirham",
  TND: "Tunisian Dinar",
  DZD: "Algerian Dinar",
  LYD: "Libyan Dinar",
  NGN: "Nigerian Naira",
  GHS: "Ghanaian Cedi",
  KES: "Kenyan Shilling",
  UGX: "Ugandan Shilling",
  TZS: "Tanzanian Shilling",
  ETB: "Ethiopian Birr",
  AOA: "Angolan Kwanza",
  MZN: "Mozambican Metical",
  ZMW: "Zambian Kwacha",
  BWP: "Botswana Pula",
  MUR: "Mauritian Rupee",
  SDD: "Sudanese Dinar",
  SDG: "Sudanese Pound",
  XOF: "West African CFA Franc",
  XAF: "Central African CFA Franc",

  // Europe de l'Est & autres
  ALL: "Albanian Lek",
  BGN: "Bulgarian Lev",
  RSD: "Serbian Dinar",
  BAM: "Bosnia-Herzegovina Convertible Mark",
  MKD: "Macedonian Denar",
  UAH: "Ukrainian Hryvnia",
  BYN: "Belarusian Ruble",
  BYR: "Belarusian Ruble",
  MDL: "Moldovan Leu",
  GEL: "Georgian Lari",
  AMD: "Armenian Dram",
  AZN: "Azerbaijani Manat",
  KZT: "Kazakhstani Tenge",
  UZS: "Uzbekistani Som",
  TJS: "Tajikistani Somoni",
  KGS: "Kyrgyzstani Som",
  TMT: "Turkmenistan Manat",
  MNT: "Mongolian Tugrik",
  ISK: "Icelandic Krona",

  // Océanie
  FJD: "Fijian Dollar",
  PGK: "Papua New Guinean Kina",
  SBD: "Solomon Islander Dollar",
  TOP: "Tongan Pa'anga",
  WST: "Samoan Tala",
  VUV: "Vanuatu Vatu",
  XPF: "CFP Franc",
};

// Resolve names on the server so hydration uses the same names even if the
// browser's Intl data differs. Wu uses Chinese currency names when unavailable.
export function getDemoCurrencyNames(locale = "en") {
  const locales = locale === "wuu" ? ["wuu", "zh", "en"] : [locale, "en"];
  const names = new Intl.DisplayNames(locales, { type: "currency", fallback: "none" });
  const codes = new Set([...Object.keys(englishNames), ...Object.keys(DEMO_RATES_USD_PER_UNIT)]);
  codes.delete("RLUSD");
  return Object.fromEntries([...codes].map((code) => {
    const localized = /^[A-Z]{3}$/.test(code) ? names.of(code) : undefined;
    const name = (locale === "en" ? englishNames[code] : localized) ?? englishNames[code] ?? code;
    return [code, name];
  }));
}

export function useDemoCurrencyDescription() {
  const names = useContext(DemoCurrencyNamesContext);
  return useCallback((code) => {
    const displayCode = getDisplayCurrencyCode(code);
    return names[displayCode] ?? englishNames[displayCode];
  }, [names]);
}
