import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeftIcon } from "@heroicons/react/24/outline";
import { useRouter } from "next/router";
import { useTranslation } from "next-i18next";
import PublicPageTranslations from "@/i18n/PublicPageTranslations";
import ReCAPTCHA from "react-google-recaptcha";
import SEOHead from "@/components/layout/SEOHead";
import styles from "@/components/contact/ContactPage.module.css";
import { contactI18nProps } from "@/components/contact/contactTranslations";

const publicKey = process.env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY?.trim();
const RECAPTCHA_SITE_KEY = publicKey && publicKey !== "your_recaptcha_site_key_here" ? publicKey : null;
const NORMAL_CAPTCHA_WIDTH = 304;

export default function Contact({ contactTranslations }) {
  return (
    <PublicPageTranslations translations={contactTranslations}>
      <ContactContent />
    </PublicPageTranslations>
  );
}

function ContactContent() {
  const router = useRouter();
  const { t } = useTranslation("common");
  const locale = router.locale || "en";
  const homeHref = locale === router.defaultLocale ? "/" : `/${locale}`;
  const title = t("contact_intro_title", { fallbackLng: false, defaultValue: t("contact_title") });
  const titleAccent = t("contact_intro_accent", { fallbackLng: false, defaultValue: "" });

  const [form, setForm] = useState({
    name: "",
    email: "",
    message: ""
  });
  const [captchaToken, setCaptchaToken] = useState(null);
  const [captchaSize, setCaptchaSize] = useState(null);
  const [captchaUnavailable, setCaptchaUnavailable] = useState(false);
  const [status, setStatus] = useState("idle");
  const captchaSlotRef = useRef(null);
  const captchaRef = useRef(null);
  const showUnavailable = !RECAPTCHA_SITE_KEY || status === "protection-unavailable" || captchaUnavailable;

  useEffect(() => {
    // The browser keeps the original document's frame policy during Next.js navigation.
    // Load the contact document before mounting Google from another page.
    if (window.__NEXT_DATA__?.page !== "/contact" && window.__NEXT_DATA__?.page) {
      router.reload();
      return;
    }

    const slot = captchaSlotRef.current;
    if (!slot) return;
    let currentSize;
    const updateSize = () => {
      const size = slot.clientWidth < NORMAL_CAPTCHA_WIDTH ? "compact" : "normal";
      if (size === currentSize) return;
      if (currentSize) {
        captchaRef.current?.reset();
        setCaptchaToken(null);
      }
      currentSize = size;
      setCaptchaSize(size);
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(slot);
    return () => observer.disconnect();
  }, [router]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!captchaToken || status === "loading") return;
    setStatus("loading");

    try {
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
      } else {
        const data = res.status === 503 ? await res.json() : null;
        setStatus(data?.code === "CONTACT_PROTECTION_UNAVAILABLE" ? "protection-unavailable" : "error");
      }
    } catch {
      setStatus("error");
    } finally {
      captchaRef.current?.reset();
      setCaptchaToken(null);
    }
  };

  const handleCaptchaError = () => {
    setCaptchaToken(null);
    setCaptchaUnavailable(true);
  };

  return (
    <>
      <SEOHead
        title={t("ui_contact_xcannes_0ab0a4c3d1")}
        description={t("contact_meta_description", { fallbackLng: false, defaultValue: t("contact_subtitle") })}
        canonical="https://xcannes.com/contact" />


      <main className={styles.page}>
        <a href={homeHref} className={styles.back}>
          <ArrowLeftIcon aria-hidden="true" strokeWidth={1.5} />
          {t("contact_back_home")}
        </a>

        <div className={styles.layout}>
          <section className={styles.intro} aria-labelledby="contact-title">
            <div className={styles.brand}>
              <Image
                src="/symbols/logoxcannestransaparent.png"
                alt="XCANNES"
                width={2172}
                height={724}
                sizes="(min-width: 1600px) 400px, (min-width: 768px) 320px, 220px"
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
              sizes="(min-width: 1600px) 520px, 420px"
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

              {RECAPTCHA_SITE_KEY && (
                <div className={styles.captcha} ref={captchaSlotRef}>
                  {captchaSize && (
                    <ReCAPTCHA
                      key={captchaSize}
                      ref={captchaRef}
                      sitekey={RECAPTCHA_SITE_KEY}
                      theme="dark"
                      size={captchaSize}
                      hl={locale}
                      onChange={(token) => {
                        setCaptchaToken(token);
                        if (token) setCaptchaUnavailable(false);
                      }}
                      onErrored={handleCaptchaError}
                      asyncScriptOnLoad={({ errored }) => {
                        if (errored) handleCaptchaError();
                      }}
                    />
                  )}
                </div>
              )}

              <button
                type="submit"
                className={styles.submit}
                disabled={!captchaToken || status === "loading"}
              >
                {status === "loading" ? t("contact_form_sending") : t("contact_form_send")}
              </button>
            </form>

            {status === "success" && !showUnavailable && (
              <div className={styles.feedback} role="status">
                <strong>{t("contact_form_success_title")}</strong>
                <p>{t("contact_form_success_text")}</p>
              </div>
            )}
            {showUnavailable && (
              <p className={styles.feedback} role="alert">
                {t("contact_form_temporarily_unavailable")}
              </p>
            )}
            {status === "error" && !showUnavailable && (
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
  const activeLocale = locale || "en";
  // Bundle the catalogs for the serverless route, as on the landing page.
  const loadCatalog = require.context("../../public/locales", true, /\/common\.json$/, "lazy");
  const english = await loadCatalog("./en/common.json");
  const localized = activeLocale === "en" ? english : await loadCatalog(`./${activeLocale}/common.json`);
  return { props: contactI18nProps(activeLocale, english, localized) };
}
