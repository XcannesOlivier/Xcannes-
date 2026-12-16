import nodemailer from "nodemailer";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { name, email, message, captchaToken, locale } = req.body || {};
  const language = typeof locale === "string" ? locale.toLowerCase().split("-")[0] : "en";
  const i18n =
    language === "fr"
      ? {
          subject: (sender) => `Nouveau message de ${sender}`,
          labelName: "Nom",
          labelEmail: "Email",
          labelMessage: "Message",
          captchaError: "Échec de la vérification reCAPTCHA.",
          sendSuccess: "Message envoyé avec succès !",
          sendError: "Erreur lors de l'envoi de l'e-mail."
        }
      : {
          subject: (sender) => `New message from ${sender}`,
          labelName: "Name",
          labelEmail: "Email",
          labelMessage: "Message",
          captchaError: "reCAPTCHA verification failed.",
          sendSuccess: "Message sent successfully!",
          sendError: "Error sending the email."
        };


  const secret = process.env.RECAPTCHA_SECRET?.trim();
  if (!secret || secret === "XXXXXXXXXXXXXXXXXXXXXXXXXX") {
    return res.status(503).json({ code: "CONTACT_PROTECTION_UNAVAILABLE" });
  }
  if (typeof captchaToken !== "string" || !captchaToken.trim()) {
    return res.status(400).json({ message: i18n.captchaError });
  }

  let captchaData;
  try {
    const captchaRes = await fetch("https://www.google.com/recaptcha/api/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: captchaToken }),
      signal: AbortSignal.timeout(5000),
    });
    if (captchaRes.ok) captchaData = await captchaRes.json();
  } catch {
    // A failed verification request must never reach the mail transport.
  }

  const errors = captchaData?.["error-codes"];
  const invalidSecret = Array.isArray(errors) && errors.some((code) =>
    code === "missing-input-secret" || code === "invalid-input-secret"
  );
  if (typeof captchaData?.success !== "boolean" || invalidSecret) {
    return res.status(503).json({ code: "CONTACT_PROTECTION_UNAVAILABLE" });
  }
  if (!captchaData.success) {
    return res.status(400).json({ message: i18n.captchaError });
  }

  // Configurer Nodemailer (OVH)
  const contactEmail = process.env.CONTACT_EMAIL || "contact@xcannes.com";
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || "ssl0.ovh.net",
    port: Number(process.env.SMTP_PORT || 587),
    secure: false,
    auth: {
      user: contactEmail,
      pass: process.env.OVH_EMAIL_PASSWORD,
    },
  });

  try {
    await transporter.sendMail({
      from: `"XCannes Contact" <${contactEmail}>`,
      to: contactEmail,
      subject: i18n.subject(name),
      text: `
${i18n.labelName} : ${name}
${i18n.labelEmail} : ${email}

${i18n.labelMessage} :
${message}
      `,
    });

    return res.status(200).json({ message: i18n.sendSuccess });
  } catch (err) {
    console.error("Erreur d'envoi :", err);
    return res.status(500).json({ message: i18n.sendError });
  }
}
