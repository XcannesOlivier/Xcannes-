// Regional Arabic locales use the same copy for this launcher.
const copy = {
  ar: ["مساعد XCANNES بالذكاء الاصطناعي", "اطرح سؤالك.", "افتح مساعد XCANNES بالذكاء الاصطناعي", "مساعد الذكاء الاصطناعي"],
  bn: ["XCANNES এআই সহকারী", "আপনার প্রশ্ন করুন।", "XCANNES এআই সহকারী খুলুন"],
  da: ["XCANNES’ AI-assistent", "Stil dit spørgsmål.", "Åbn XCANNES’ AI-assistent", "AI-assistent"],
  de: ["XCANNES KI-Assistent", "Stellen Sie Ihre Frage.", "XCANNES KI-Assistenten öffnen"],
  el: ["Βοηθός ΤΝ της XCANNES", "Κάντε την ερώτησή σας.", "Άνοιγμα του βοηθού ΤΝ της XCANNES", "Βοηθός ΤΝ"],
  en: ["XCANNES AI Assistant", "Ask your question.", "Open the XCANNES AI assistant"],
  es: ["Asistente de IA de XCANNES", "Haz tu pregunta.", "Abrir el asistente de IA de XCANNES"],
  fi: ["XCANNESin tekoälyavustaja", "Esitä kysymyksesi.", "Avaa XCANNESin tekoälyavustaja", "Tekoälyavustaja"],
  fr: ["Assistant IA XCANNES", "Posez votre question.", "Ouvrir l’assistant IA XCANNES"],
  hi: ["XCANNES एआई सहायक", "अपना सवाल पूछें।", "XCANNES एआई सहायक खोलें"],
  is: ["Gervigreindaraðstoð XCANNES", "Spurðu spurningarinnar.", "Opna gervigreindaraðstoð XCANNES"],
  it: ["Assistente IA XCANNES", "Fai la tua domanda.", "Apri l’assistente IA XCANNES"],
  ja: ["XCANNES AIアシスタント", "ご質問をどうぞ。", "XCANNES AIアシスタントを開く", "AIアシスタント"],
  ko: ["XCANNES AI 도우미", "질문해 주세요.", "XCANNES AI 도우미 열기"],
  lb: ["XCANNES KI-Assistent", "Stellt Är Fro.", "XCANNES KI-Assistent opmaachen", "KI-Assistent"],
  nl: ["XCANNES AI-assistent", "Stel je vraag.", "Open de XCANNES AI-assistent"],
  no: ["XCANNES KI-assistent", "Still spørsmålet ditt.", "Åpne XCANNES KI-assistenten"],
  pl: ["Asystent AI XCANNES", "Zadaj pytanie.", "Otwórz asystenta AI XCANNES"],
  pt: ["Assistente de IA da XCANNES", "Faça a sua pergunta.", "Abrir o assistente de IA da XCANNES"],
  rm: ["Assistent IA da XCANNES", "Fai tia dumonda.", "Avrir l’assistent IA da XCANNES"],
  ru: ["ИИ-помощник XCANNES", "Задайте свой вопрос.", "Открыть ИИ-помощник XCANNES"],
  sv: ["XCANNES AI-assistent", "Ställ din fråga.", "Öppna XCANNES AI-assistent"],
  sw: ["Msaidizi wa AI wa XCANNES", "Uliza swali lako.", "Fungua msaidizi wa AI wa XCANNES"],
  th: ["ผู้ช่วย AI ของ XCANNES", "ถามคำถามของคุณ", "เปิดผู้ช่วย AI ของ XCANNES"],
  tr: ["XCANNES Yapay Zekâ Asistanı", "Sorunuzu sorun.", "XCANNES Yapay Zekâ Asistanını aç"],
  ur: ["XCANNES کا اے آئی معاون", "اپنا سوال پوچھیں۔", "XCANNES کا اے آئی معاون کھولیں", "اے آئی معاون"],
  vi: ["Trợ lý AI XCANNES", "Hãy đặt câu hỏi của bạn.", "Mở trợ lý AI XCANNES"],
  wuu: ["XCANNES 人工智能助手", "有啥问题，就问好哉。", "打开 XCANNES 人工智能助手"],
  zh: ["XCANNES AI 助手", "请提出您的问题。", "打开 XCANNES AI 助手"],
};

export function getSupportAssistantLabels(locale, t) {
  const language = locale?.toLowerCase().split("-")[0];
  const [title, prompt, open, short] = copy[language] || copy.en;
  return {
    title,
    prompt,
    open,
    short: short || t("ui_assistant_ia_48e9d9815a", "AI assistant"),
  };
}
