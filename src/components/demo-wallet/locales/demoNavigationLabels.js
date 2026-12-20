// Short labels for the demo's banking action and QR scanner button.
const labels = {
  fr: { bank: "Banque", scan: "Scanner" },
  en: { bank: "Bank", scan: "Scan" },
  ar: { bank: "البنك", scan: "مسح" },
  bn: { bank: "ব্যাংক", scan: "স্ক্যান" },
  da: { bank: "Bank", scan: "Scan" },
  de: { bank: "Bank", scan: "Scannen" },
  el: { bank: "Τράπεζα", scan: "Σάρωση" },
  es: { bank: "Banco", scan: "Escanear" },
  fi: { bank: "Pankki", scan: "Skannaa" },
  hi: { bank: "बैंक", scan: "स्कैन" },
  is: { bank: "Banki", scan: "Skanna" },
  it: { bank: "Banca", scan: "Scansiona" },
  ja: { bank: "銀行", scan: "スキャン" },
  ko: { bank: "은행", scan: "스캔" },
  lb: { bank: "Bank", scan: "Scannen" },
  nl: { bank: "Bank", scan: "Scannen" },
  no: { bank: "Bank", scan: "Skann" },
  pl: { bank: "Bank", scan: "Skanuj" },
  pt: { bank: "Banco", scan: "Escanear" },
  rm: { bank: "Banca", scan: "Scannar" },
  ru: { bank: "Банк", scan: "Сканировать" },
  sv: { bank: "Bank", scan: "Skanna" },
  sw: { bank: "Benki", scan: "Changanua" },
  th: { bank: "ธนาคาร", scan: "สแกน" },
  tr: { bank: "Banka", scan: "Tara" },
  ur: { bank: "بینک", scan: "اسکین" },
  vi: { bank: "Ngân hàng", scan: "Quét" },
  wuu: { bank: "银行", scan: "扫码" },
  zh: { bank: "银行", scan: "扫码" },
};

export function getDemoNavigationLabels(locale = "en") {
  const language = locale.split("-")[0];
  return Object.hasOwn(labels, language) ? labels[language] : labels.en;
}
