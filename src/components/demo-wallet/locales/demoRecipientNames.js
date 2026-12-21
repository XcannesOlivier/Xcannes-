// The same fictional recipient appears in the send and payment request examples.
const names = {
  en: "Sophie Carter", fr: "Sophie Bernard", es: "Sofía García",
  ar: "سارة منصور", bn: "নুসরাত রহমান", da: "Sofie Nielsen",
  de: "Sophie Müller", el: "Σοφία Παπαδοπούλου", fi: "Sofia Virtanen",
  hi: "प्रिया शर्मा", is: "Sara Jónsdóttir", it: "Sofia Russo",
  ja: "田中 美咲", ko: "이서연", lb: "Julie Weber", nl: "Sofie de Vries",
  no: "Sofie Hansen", pl: "Zofia Nowak", pt: "Sofia Almeida", rm: "Anna Camenisch",
  ru: "София Петрова", sv: "Sofia Lindberg", sw: "Amina Otieno",
  th: "พิมพ์ชนก ศรีสุข", tr: "Elif Kaya", ur: "عائشہ خان",
  vi: "Trần Thị Mai", wuu: "沈佳怡", zh: "李晓彤",
};

const regionalNames = {
  "ar-AE": "مريم المزروعي", "ar-BH": "فاطمة الزياني", "ar-DZ": "أمينة بن عيسى",
  "ar-EG": "مريم محمود", "ar-IQ": "زينب التميمي", "ar-JO": "ليان العبدلي",
  "ar-KW": "نورة العتيبي", "ar-LB": "نادين حداد", "ar-LY": "آمنة الورفلي",
  "ar-MA": "سلمى العلوي", "ar-MR": "خديجة بنت أحمد", "ar-OM": "مريم البلوشي",
  "ar-PS": "ريم الخطيب", "ar-QA": "نورة الكواري", "ar-SD": "آمنة الطيب",
  "ar-SY": "ريم الحسن", "ar-TN": "أمينة بن صالح", "ar-YE": "أسماء الصبري",
};

export function getDemoRecipientName(locale = "en") {
  const language = locale.split("-")[0];
  return regionalNames[locale] || (Object.hasOwn(names, language) ? names[language] : names.en);
}

export const DEMO_PRIMARY_RECIPIENT_ADDRESS = "rDEMO_EXTERNAL_000000000001";
