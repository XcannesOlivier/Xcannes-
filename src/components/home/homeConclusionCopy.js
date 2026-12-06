// Copy for the landing page only. Arabic regional locales share standard Arabic.
const copyByLanguage = {
  en: [
    "Your freedom.", "Without compromise.",
    "A dollar-based account.", "Over 160 reference currencies.", "Manage your money wherever you are.",
    "Stability", "Freedom", "Control", "Your money without borders.",
    "Your financial freedom starts here.", "Create my account",
  ],
  fr: [
    "Votre liberté.", "Sans compromis.",
    "Un compte basé sur le dollar.", "Plus de 160 devises de référence.", "Gérez votre argent, où que vous soyez.",
    "Stabilité", "Liberté", "Contrôle", "Votre argent sans frontières.",
    "Votre liberté financière commence ici.", "Créer mon compte",
  ],
  es: [
    "Tu libertad.", "Sin renunciar a nada.",
    "Una cuenta basada en el dólar.", "Más de 160 divisas de referencia.", "Gestiona tu dinero estés donde estés.",
    "Estabilidad", "Libertad", "Control", "Tu dinero sin fronteras.",
    "Tu libertad financiera empieza aquí.", "Crear mi cuenta",
  ],
  zh: [
    "您的自由。", "无需妥协。",
    "以美元为基础的账户。", "支持逾 160 种参考货币。", "无论身在何处，都能管理您的资金。",
    "稳定", "自由", "掌控", "您的资金，不受国界限制。",
    "您的财务自由从这里开始。", "创建我的账户",
  ],
  ko: [
    "당신의 자유.", "타협 없이.",
    "달러 기반 계좌.", "160개 이상의 참조 통화.", "어디서든 자금을 관리하세요.",
    "안정성", "자유", "통제권", "국경 없이 자금을 관리하세요.",
    "당신의 금융 자유가 여기서 시작됩니다.", "내 계좌 만들기",
  ],
  ja: [
    "あなたの自由。", "妥協はしない。",
    "米ドルを基準とする口座。", "160種類を超える参照通貨。", "どこにいても資金を管理できます。",
    "安定性", "自由", "コントロール", "国境を越えて、あなたのお金を。",
    "あなたの金融の自由は、ここから始まります。", "口座を作成する",
  ],
  pt: [
    "A sua liberdade.", "Sem concessões.",
    "Uma conta baseada no dólar.", "Mais de 160 moedas de referência.", "Faça a gestão do seu dinheiro onde quer que esteja.",
    "Estabilidade", "Liberdade", "Controlo", "O seu dinheiro sem fronteiras.",
    "A sua liberdade financeira começa aqui.", "Criar a minha conta",
  ],
  hi: [
    "आपकी आज़ादी।", "बिना समझौते के।",
    "डॉलर पर आधारित खाता।", "160 से अधिक संदर्भ मुद्राएँ।", "आप जहाँ भी हों, अपना पैसा सँभालें।",
    "स्थिरता", "आज़ादी", "नियंत्रण", "आपका पैसा, सरहदों से परे।",
    "आपकी वित्तीय आज़ादी यहीं से शुरू होती है।", "अपना खाता बनाएँ",
  ],
  de: [
    "Ihre Freiheit.", "Ohne Kompromisse.",
    "Ein Konto auf Dollarbasis.", "Über 160 Referenzwährungen.", "Verwalten Sie Ihr Geld, wo immer Sie sind.",
    "Stabilität", "Freiheit", "Kontrolle", "Ihr Geld kennt keine Grenzen.",
    "Ihre finanzielle Freiheit beginnt hier.", "Mein Konto erstellen",
  ],
  nl: [
    "Uw vrijheid.", "Zonder compromissen.",
    "Een rekening op basis van de dollar.", "Meer dan 160 referentievaluta’s.", "Beheer uw geld, waar u ook bent.",
    "Stabiliteit", "Vrijheid", "Controle", "Uw geld kent geen grenzen.",
    "Uw financiële vrijheid begint hier.", "Mijn rekening aanmaken",
  ],
  it: [
    "La tua libertà.", "Senza compromessi.",
    "Un conto basato sul dollaro.", "Più di 160 valute di riferimento.", "Gestisci il tuo denaro ovunque tu sia.",
    "Stabilità", "Libertà", "Controllo", "Il tuo denaro senza frontiere.",
    "La tua libertà finanziaria inizia qui.", "Crea il mio conto",
  ],
  ar: [
    "حريتك.", "دون تنازلات.",
    "حساب قائم على الدولار.", "أكثر من 160 عملة مرجعية.", "أدِر أموالك أينما كنت.",
    "الاستقرار", "الحرية", "التحكم", "أموالك بلا حدود.",
    "حريتك المالية تبدأ من هنا.", "إنشاء حسابي",
  ],
  rm: [
    "Vossa libertad.", "Senza cumpromiss.",
    "In conto basà sin il dollar.", "Dapli che 160 valutas da referenza.", "Administrai Voss daners, nua che Vus essas.",
    "Stabilitad", "Libertad", "Controlla", "Voss daners senza cunfins.",
    "Vossa libertad finanziala cumenza qua.", "Crear mes conto",
  ],
  lb: [
    "Är Fräiheet.", "Ouni Kompromësser.",
    "E Kont op Dollarbasis.", "Méi wéi 160 Referenzwärungen.", "Verwaltt Är Suen, egal wou Dir sidd.",
    "Stabilitéit", "Fräiheet", "Kontroll", "Är Suen ouni Grenzen.",
    "Är finanziell Fräiheet fänkt hei un.", "Mäi Kont erstellen",
  ],
  da: [
    "Din frihed.", "Uden kompromis.",
    "En dollarbaseret konto.", "Mere end 160 referencevalutaer.", "Administrer dine penge, uanset hvor du er.",
    "Stabilitet", "Frihed", "Kontrol", "Dine penge uden grænser.",
    "Din økonomiske frihed begynder her.", "Opret min konto",
  ],
  sv: [
    "Din frihet.", "Utan kompromisser.",
    "Ett dollarbaserat konto.", "Över 160 referensvalutor.", "Hantera dina pengar var du än befinner dig.",
    "Stabilitet", "Frihet", "Kontroll", "Dina pengar utan gränser.",
    "Din ekonomiska frihet börjar här.", "Skapa mitt konto",
  ],
  no: [
    "Din frihet.", "Uten kompromisser.",
    "En dollarbasert konto.", "Over 160 referansevalutaer.", "Administrer pengene dine uansett hvor du er.",
    "Stabilitet", "Frihet", "Kontroll", "Pengene dine uten grenser.",
    "Din økonomiske frihet begynner her.", "Opprett kontoen min",
  ],
  fi: [
    "Vapautesi.", "Ilman kompromisseja.",
    "Dollariin perustuva tili.", "Yli 160 viitevaluuttaa.", "Hallitse rahojasi missä tahansa.",
    "Vakaus", "Vapaus", "Hallinta", "Rahasi ilman rajoja.",
    "Taloudellinen vapautesi alkaa tästä.", "Luo tilini",
  ],
  is: [
    "Þitt frelsi.", "Án málamiðlana.",
    "Reikningur byggður á dollar.", "Yfir 160 viðmiðunargjaldmiðlar.", "Hafðu umsjón með peningunum þínum hvar sem þú ert.",
    "Stöðugleiki", "Frelsi", "Stjórn", "Peningarnir þínir án landamæra.",
    "Fjárhagslegt frelsi þitt byrjar hér.", "Stofna reikninginn minn",
  ],
  pl: [
    "Twoja wolność.", "Bez kompromisów.",
    "Konto oparte na dolarze.", "Ponad 160 walut referencyjnych.", "Zarządzaj swoimi pieniędzmi, gdziekolwiek jesteś.",
    "Stabilność", "Wolność", "Kontrola", "Twoje pieniądze bez granic.",
    "Twoja wolność finansowa zaczyna się tutaj.", "Utwórz moje konto",
  ],
  ru: [
    "Ваша свобода.", "Без компромиссов.",
    "Счёт на основе доллара.", "Более 160 справочных валют.", "Управляйте своими деньгами, где бы вы ни находились.",
    "Стабильность", "Свобода", "Контроль", "Ваши деньги без границ.",
    "Ваша финансовая свобода начинается здесь.", "Создать мой счёт",
  ],
  el: [
    "Η ελευθερία σας.", "Χωρίς συμβιβασμούς.",
    "Λογαριασμός με βάση το δολάριο.", "Πάνω από 160 νομίσματα αναφοράς.", "Διαχειριστείτε τα χρήματά σας όπου κι αν βρίσκεστε.",
    "Σταθερότητα", "Ελευθερία", "Έλεγχος", "Τα χρήματά σας χωρίς σύνορα.",
    "Η οικονομική σας ελευθερία ξεκινά εδώ.", "Δημιουργία του λογαριασμού μου",
  ],
  tr: [
    "Özgürlüğünüz.", "Taviz vermeden.",
    "Dolar bazlı bir hesap.", "160’tan fazla referans para birimi.", "Nerede olursanız olun paranızı yönetin.",
    "İstikrar", "Özgürlük", "Kontrol", "Paranız sınır tanımaz.",
    "Finansal özgürlüğünüz burada başlıyor.", "Hesabımı oluştur",
  ],
  th: [
    "อิสรภาพของคุณ", "โดยไม่ต้องประนีประนอม",
    "บัญชีที่อิงกับดอลลาร์", "รองรับสกุลเงินอ้างอิงมากกว่า 160 สกุล", "จัดการเงินของคุณได้ไม่ว่าคุณจะอยู่ที่ไหน",
    "ความมั่นคง", "อิสรภาพ", "การควบคุม", "เงินของคุณไร้พรมแดน",
    "อิสรภาพทางการเงินของคุณเริ่มต้นที่นี่", "สร้างบัญชีของฉัน",
  ],
  vi: [
    "Tự do của bạn.", "Không thỏa hiệp.",
    "Tài khoản lấy đô la làm cơ sở.", "Hơn 160 đồng tiền tham chiếu.", "Quản lý tiền của bạn dù ở bất cứ đâu.",
    "Ổn định", "Tự do", "Kiểm soát", "Tiền của bạn không biên giới.",
    "Tự do tài chính của bạn bắt đầu từ đây.", "Tạo tài khoản của tôi",
  ],
  bn: [
    "আপনার স্বাধীনতা।", "কোনো আপস ছাড়াই।",
    "ডলারভিত্তিক অ্যাকাউন্ট।", "১৬০টির বেশি রেফারেন্স মুদ্রা।", "আপনি যেখানেই থাকুন, নিজের অর্থ পরিচালনা করুন।",
    "স্থিতিশীলতা", "স্বাধীনতা", "নিয়ন্ত্রণ", "আপনার অর্থ, সীমানার ঊর্ধ্বে।",
    "আপনার আর্থিক স্বাধীনতা এখান থেকেই শুরু।", "আমার অ্যাকাউন্ট তৈরি করুন",
  ],
  ur: [
    "آپ کی آزادی۔", "بغیر کسی سمجھوتے کے۔",
    "ڈالر پر مبنی اکاؤنٹ۔", "160 سے زیادہ حوالہ جاتی کرنسیاں۔", "آپ جہاں بھی ہوں، اپنے پیسوں کا انتظام کریں۔",
    "استحکام", "آزادی", "اختیار", "آپ کا پیسہ، سرحدوں سے آزاد۔",
    "آپ کی مالی آزادی یہاں سے شروع ہوتی ہے۔", "میرا اکاؤنٹ بنائیں",
  ],
  sw: [
    "Uhuru wako.", "Bila kujinyima.",
    "Akaunti inayotegemea dola.", "Zaidi ya sarafu 160 za marejeleo.", "Simamia pesa zako popote ulipo.",
    "Uthabiti", "Uhuru", "Udhibiti", "Pesa zako hazina mipaka.",
    "Uhuru wako wa kifedha unaanzia hapa.", "Fungua akaunti yangu",
  ],
  wuu: [
    "侬个自由。", "呒没妥协。",
    "拿美元做基准个账户。", "一百六十多种参考货币。", "无论侬勒哪里，侬侪好管理自家个钞票。",
    "稳定", "自由", "掌控", "侬个钞票，呒没国界。",
    "侬个财务自由从搿搭开始。", "开通我个账户",
  ],
};

export function getHomeConclusionCopy(locale) {
  const language = locale.split("-")[0];
  const [
    freedomLine, closingLine, account, currencies, manage, stability, freedom, control,
    borderless, invitation, createAccount,
  ] = copyByLanguage[language] || copyByLanguage.en;

  return { freedomLine, closingLine, account, currencies, manage, stability, freedom, control, borderless, invitation, createAccount };
}
