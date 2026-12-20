import { getDefaultDemoWalletLabel } from "../DemoWalletModel";

// A is a fictional account holder. B–E are labels for the same demo subaccounts in every locale.
const labels = {
  fr: { A: "Camille Martin", B: "Mes voyages", C: "Mes économies", D: "Mon activité pro", E: "Mes projets", switchAccount: "Changer de compte" },
  en: { A: "Alex Morgan", B: "My trips", C: "My savings", D: "My business", E: "My projects", switchAccount: "Switch account" },
  ar: { A: "أحمد منصور", B: "رحلاتي", C: "مدخراتي", D: "أعمالي", E: "مشاريعي", switchAccount: "تبديل الحساب" },
  bn: { A: "আরিফ হাসান", B: "আমার ভ্রমণ", C: "আমার সঞ্চয়", D: "আমার ব্যবসা", E: "আমার প্রকল্প", switchAccount: "অ্যাকাউন্ট বদলান" },
  da: { A: "Mikkel Jensen", B: "Mine rejser", C: "Min opsparing", D: "Min virksomhed", E: "Mine projekter", switchAccount: "Skift konto" },
  de: { A: "Lukas Weber", B: "Meine Reisen", C: "Meine Ersparnisse", D: "Mein Geschäft", E: "Meine Projekte", switchAccount: "Konto wechseln" },
  el: { A: "Νίκος Παπαδόπουλος", B: "Τα ταξίδια μου", C: "Οι αποταμιεύσεις μου", D: "Η επιχείρησή μου", E: "Τα έργα μου", switchAccount: "Αλλαγή λογαριασμού" },
  es: { A: "Marco López", B: "Mis viajes", C: "Mis ahorros", D: "Mi negocio", E: "Mis proyectos", switchAccount: "Cambiar de cuenta" },
  fi: { A: "Mikko Korhonen", B: "Matkani", C: "Säästöni", D: "Yritykseni", E: "Projektini", switchAccount: "Vaihda tiliä" },
  hi: { A: "अमन शर्मा", B: "मेरी यात्राएँ", C: "मेरी बचत", D: "मेरा व्यवसाय", E: "मेरी परियोजनाएँ", switchAccount: "खाता बदलें" },
  is: { A: "Einar Jónsson", B: "Ferðirnar mínar", C: "Sparnaðurinn minn", D: "Fyrirtækið mitt", E: "Verkefnin mín", switchAccount: "Skipta um reikning" },
  it: { A: "Luca Bianchi", B: "I miei viaggi", C: "I miei risparmi", D: "La mia attività", E: "I miei progetti", switchAccount: "Cambia conto" },
  ja: { A: "佐藤 健太", B: "旅行", C: "貯金", D: "仕事", E: "プロジェクト", switchAccount: "口座を切り替える" },
  ko: { A: "김민준", B: "여행", C: "저축", D: "사업", E: "프로젝트", switchAccount: "계좌 전환" },
  lb: { A: "Tom Schmit", B: "Meng Reesen", C: "Meng Erspuernisser", D: "Mäi Betrib", E: "Meng Projeten", switchAccount: "Kont wiesselen" },
  nl: { A: "Daan de Vries", B: "Mijn reizen", C: "Mijn spaargeld", D: "Mijn bedrijf", E: "Mijn projecten", switchAccount: "Wissel van rekening" },
  no: { A: "Erik Hansen", B: "Reisene mine", C: "Sparepengene mine", D: "Bedriften min", E: "Prosjektene mine", switchAccount: "Bytt konto" },
  pl: { A: "Adam Kowalski", B: "Moje podróże", C: "Moje oszczędności", D: "Moja firma", E: "Moje projekty", switchAccount: "Zmień konto" },
  pt: { A: "Rafael Oliveira", B: "Minhas viagens", C: "Minhas economias", D: "Meu negócio", E: "Meus projetos", switchAccount: "Trocar de conta" },
  rm: { A: "Andri Caduff", B: "Mes viadis", C: "Mes respargns", D: "Mia fatschenta", E: "Mes projects", switchAccount: "Midar il conto" },
  ru: { A: "Алексей Иванов", B: "Мои поездки", C: "Мои сбережения", D: "Мой бизнес", E: "Мои проекты", switchAccount: "Сменить счёт" },
  sv: { A: "Erik Andersson", B: "Mina resor", C: "Mitt sparande", D: "Mitt företag", E: "Mina projekt", switchAccount: "Byt konto" },
  sw: { A: "Brian Otieno", B: "Safari zangu", C: "Akiba yangu", D: "Biashara yangu", E: "Miradi yangu", switchAccount: "Badilisha akaunti" },
  th: { A: "กิตติ ศรีสุข", B: "การเดินทาง", C: "เงินออม", D: "ธุรกิจ", E: "โครงการ", switchAccount: "สลับบัญชี" },
  tr: { A: "Emre Yılmaz", B: "Seyahatlerim", C: "Birikimlerim", D: "İşim", E: "Projelerim", switchAccount: "Hesap değiştir" },
  ur: { A: "علی خان", B: "میرے سفر", C: "میری بچت", D: "میرا کاروبار", E: "میرے منصوبے", switchAccount: "اکاؤنٹ بدلیں" },
  vi: { A: "Nguyễn Minh Anh", B: "Chuyến đi của tôi", C: "Tiền tiết kiệm", D: "Kinh doanh", E: "Dự án của tôi", switchAccount: "Đổi tài khoản" },
  wuu: { A: "沈杰", B: "旅行", C: "储蓄", D: "生意", E: "项目", switchAccount: "切换账户" },
  zh: { A: "陈浩", B: "我的旅行", C: "我的储蓄", D: "我的事业", E: "我的项目", switchAccount: "切换账户" },
};

const regionalNames = {
  "ar-AE": "سالم المزروعي",
  "ar-BH": "علي الزياني",
  "ar-DZ": "أمين بن عمر",
  "ar-EG": "عمر حسن",
  "ar-IQ": "علي التميمي",
  "ar-JO": "أحمد العبدلي",
  "ar-KW": "عبدالله العتيبي",
  "ar-LB": "كريم حداد",
  "ar-LY": "محمد الورفلي",
  "ar-MA": "ياسين العلوي",
  "ar-MR": "محمد ولد أحمد",
  "ar-OM": "خالد البلوشي",
  "ar-PS": "يوسف الخطيب",
  "ar-QA": "حمد الكواري",
  "ar-SD": "محمد الطيب",
  "ar-SY": "سامر الخطيب",
  "ar-TN": "أمين بن علي",
  "ar-YE": "أحمد الصبري",
};

export function getDemoAccountLabels(locale = "en") {
  const language = locale.split("-")[0];
  const copy = Object.hasOwn(labels, language) ? labels[language] : labels.en;
  const regionalName = regionalNames[locale];
  return regionalName ? { ...copy, A: regionalName } : copy;
}

export function getDemoWalletDisplayLabel(wallet, locale) {
  if (!wallet) return "";
  const { id, labelLocked } = wallet;
  const storedLabel = String(wallet.label || "").trim();
  const isCustom = storedLabel && (labelLocked || storedLabel !== getDefaultDemoWalletLabel(id));
  if (isCustom) return storedLabel;
  const copy = getDemoAccountLabels(locale);
  return copy[id] || storedLabel;
}
