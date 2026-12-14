import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeftIcon, ShieldCheckIcon } from "@heroicons/react/24/outline";
import { useRouter } from "next/router";
import { useTranslation } from "next-i18next";
import { getPageTranslations } from "@/i18n/getPageTranslations";
import ReCAPTCHA from "react-google-recaptcha";
import SEOHead from "@/components/layout/SEOHead";
import styles from "@/components/contact/ContactPage.module.css";

const RECAPTCHA_SITE_KEY = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY && process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY !== "your_recaptcha_site_key_here"
  ? process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY
  : null;

export default function Contact() {
  const router = useRouter();
  const { t } = useTranslation("common");
  const locale = router.locale || "en";
  const title = t("contact_intro_title", { fallbackLng: false, defaultValue: t("contact_title") });
  const titleAccent = t("contact_intro_accent", { fallbackLng: false, defaultValue: "" });

  const [form, setForm] = useState({
    name: "",
    email: "",
    message: ""
  });
  const [captchaToken, setCaptchaToken] = useState(null);
  const [status, setStatus] = useState("idle");

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("loading");

    const res = await fetch("/api/contact", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ ...form, captchaToken, locale })
    });

    if (res.ok) {
      setStatus("success");
      setForm({ name: "", email: "", message: "" });
      setCaptchaToken(null);
    } else {
      setStatus("error");
    }
  };

  return (
    <>
      <SEOHead
        title={t("ui_contact_xcannes_0ab0a4c3d1", "Contact - XCANNES")}
        description={t(
          "contact_meta_description",
          "Contact the XCANNES team for any question, suggestion, or partnership. We are listening."
        )}
        canonical="https://xcannes.com/contact" />


      <main className={styles.page}>
        <Link href="/" className={styles.back}>
          <ArrowLeftIcon aria-hidden="true" strokeWidth={1.5} />
          {t("contact_back_home", "Back to home")}
        </Link>

        <div className={styles.layout}>
          <section className={styles.intro} aria-labelledby="contact-title">
            <div className={styles.brand}>
              <Image
                src="/symbols/logoxcannestransaparent.png"
                alt="XCANNES"
                width={2172}
                height={724}
                sizes="(min-width: 768px) 310px, 220px"
              />
            </div>
            <h1 id="contact-title" className={styles.title}>
              {title}
              {titleAccent && <> <span>{titleAccent}</span></>}
            </h1>
            <p className={styles.subtitle}>{t("contact_subtitle")}</p>
            <Image
              className={styles.art}
              src="/assets/contact-globe.webp?v=arcs-ouverts"
              alt=""
              width={960}
              height={640}
              sizes="(min-width: 768px) 420px, 90vw"
            />
          </section>

          <section className={styles.panel} aria-labelledby="contact-form-title">
            <h2 id="contact-form-title">{t("contact_form_title")}</h2>

            <form onSubmit={handleSubmit} className={styles.form}>
              <label className={styles.field} htmlFor="name">
                {t("contact_form_name")}
                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder={t("contact_form_name_placeholder")}
                  required
                />
              </label>
              <label className={styles.field} htmlFor="email">
                {t("contact_form_email")}
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder={t("contact_form_email_placeholder")}
                  required
                />
              </label>
              <label className={styles.field} htmlFor="message">
                {t("contact_form_message")}
                <textarea
                  id="message"
                  name="message"
                  rows={4}
                  value={form.message}
                  onChange={handleChange}
                  placeholder={t("contact_form_message_placeholder")}
                  required
                />
              </label>

              <div className={styles.protection}>
                <p>
                  <ShieldCheckIcon aria-hidden="true" strokeWidth={1.6} />
                  {RECAPTCHA_SITE_KEY
                    ? t("contact_spam_protection", "Spam protection")
                    : t("contact_spam_unavailable", "Spam protection is temporarily unavailable.")}
                </p>
                {RECAPTCHA_SITE_KEY && (
                  <div className={styles.captcha}>
                    <ReCAPTCHA sitekey={RECAPTCHA_SITE_KEY} onChange={setCaptchaToken} theme="dark" />
                  </div>
                )}
              </div>

              <button
                type="submit"
                className={styles.submit}
                disabled={(!captchaToken && !!RECAPTCHA_SITE_KEY) || status === "loading"}
              >
                {status === "loading" ? t("contact_form_sending") : t("contact_form_send")}
              </button>
            </form>

            {status === "success" && (
              <div className={styles.feedback} role="status">
                <strong>{t("contact_form_success_title")}</strong>
                <p>{t("contact_form_success_text")}</p>
              </div>
            )}
            {status === "error" && (
              <div className={styles.feedback} role="alert">
                <strong>{t("contact_form_error_title")}</strong>
                <p>{t("contact_form_error_text")}</p>
              </div>
            )}
          </section>
        </div>
      </main>
    </>
  );
}

export async function getServerSideProps({ locale }) {
  return {
    props: {
      ...(await getPageTranslations(locale, ["common"]))
    }
  };
}
