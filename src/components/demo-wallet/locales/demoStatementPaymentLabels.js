// Demo-only copy for incoming and outgoing payments, with and without a counterparty.
const labels = {
  fr: { sent: "Envoyé", received: "Reçu", to: "Envoyé à {{party}}", from: "Reçu de {{party}}" },
  en: { sent: "Sent", received: "Received", to: "Sent to {{party}}", from: "Received from {{party}}" },
  ar: { sent: "مُرسَل", received: "مستلَم", to: "أُرسل إلى {{party}}", from: "استُلم من {{party}}" },
  bn: { sent: "পাঠানো হয়েছে", received: "পাওয়া গেছে", to: "{{party}}-কে পাঠানো হয়েছে", from: "{{party}} থেকে পাওয়া গেছে" },
  da: { sent: "Sendt", received: "Modtaget", to: "Sendt til {{party}}", from: "Modtaget fra {{party}}" },
  de: { sent: "Gesendet", received: "Empfangen", to: "An {{party}} gesendet", from: "Von {{party}} empfangen" },
  el: { sent: "Απεστάλη", received: "Ελήφθη", to: "Απεστάλη σε {{party}}", from: "Ελήφθη από {{party}}" },
  es: { sent: "Enviado", received: "Recibido", to: "Enviado a {{party}}", from: "Recibido de {{party}}" },
  fi: { sent: "Lähetetty", received: "Vastaanotettu", to: "Lähetetty saajalle {{party}}", from: "Vastaanotettu lähettäjältä {{party}}" },
  hi: { sent: "भेजा गया", received: "प्राप्त हुआ", to: "{{party}} को भेजा गया", from: "{{party}} से प्राप्त हुआ" },
  is: { sent: "Sent", received: "Móttekið", to: "Sent til {{party}}", from: "Móttekið frá {{party}}" },
  it: { sent: "Inviato", received: "Ricevuto", to: "Inviato a {{party}}", from: "Ricevuto da {{party}}" },
  ja: { sent: "送金済み", received: "受取済み", to: "{{party}}に送金", from: "{{party}}から受取" },
  ko: { sent: "보냄", received: "받음", to: "{{party}}에게 보냄", from: "{{party}}에게서 받음" },
  lb: { sent: "Geschéckt", received: "Kritt", to: "Un {{party}} geschéckt", from: "Vun {{party}} kritt" },
  nl: { sent: "Verzonden", received: "Ontvangen", to: "Verzonden naar {{party}}", from: "Ontvangen van {{party}}" },
  no: { sent: "Sendt", received: "Mottatt", to: "Sendt til {{party}}", from: "Mottatt fra {{party}}" },
  pl: { sent: "Wysłano", received: "Otrzymano", to: "Wysłano do: {{party}}", from: "Otrzymano od: {{party}}" },
  pt: { sent: "Enviado", received: "Recebido", to: "Enviado para {{party}}", from: "Recebido de {{party}}" },
  rm: { sent: "Tramess", received: "Retschavì", to: "Tramess a {{party}}", from: "Retschavì da {{party}}" },
  ru: { sent: "Отправлено", received: "Получено", to: "Отправлено получателю {{party}}", from: "Получено от {{party}}" },
  sv: { sent: "Skickat", received: "Mottaget", to: "Skickat till {{party}}", from: "Mottaget från {{party}}" },
  sw: { sent: "Imetumwa", received: "Imepokewa", to: "Imetumwa kwa {{party}}", from: "Imepokewa kutoka kwa {{party}}" },
  th: { sent: "ส่งแล้ว", received: "ได้รับแล้ว", to: "ส่งให้ {{party}}", from: "ได้รับจาก {{party}}" },
  tr: { sent: "Gönderildi", received: "Alındı", to: "Alıcı {{party}}: gönderildi", from: "Gönderen {{party}}: alındı" },
  ur: { sent: "بھیجا گیا", received: "وصول ہوا", to: "{{party}} کو بھیجا گیا", from: "{{party}} سے وصول ہوا" },
  vi: { sent: "Đã gửi", received: "Đã nhận", to: "Đã gửi đến {{party}}", from: "Đã nhận từ {{party}}" },
  wuu: { sent: "转出哉", received: "收着哉", to: "转拨 {{party}} 哉", from: "收着 {{party}} 转来个款项" },
  zh: { sent: "已转出", received: "已收款", to: "已转给 {{party}}", from: "收到来自 {{party}} 的款项" },
};

export function getDemoStatementPaymentLabel(locale, incoming, party) {
  const language = (locale || "en").split("-")[0];
  const copy = Object.hasOwn(labels, language) ? labels[language] : labels.en;
  if (!party) return incoming ? copy.received : copy.sent;
  return (incoming ? copy.from : copy.to).replace("{{party}}", () => party);
}
