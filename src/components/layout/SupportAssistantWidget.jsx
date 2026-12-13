import { useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "next-i18next";
import { useModalDragToClose } from "@/components/wallet/hooks/useModalDragToClose";
import SupportAssistantLauncher from "./SupportAssistantLauncher";
import SupportAssistantPanel from "./SupportAssistantPanel";
import styles from "./SupportAssistantLauncher.module.css";

const CHAT_SWIPE = { minDistance: 50, maxDistance: 64, heightRatio: 0.12 };

export default function SupportAssistantWidget({ mode = "support", openRef }) {
  const { t, i18n } = useTranslation("common");
  const isTrading = mode === "trading";
  const [assistantContainer, setAssistantContainer] = useState(null);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [overlapsDemo, setOverlapsDemo] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const launcherRef = useRef(null);
  const panelRef = useRef(null);
  const panelId = useId();

  useImperativeHandle(openRef, () => ({
    open: () => setAssistantOpen(true),
  }), []);

  function closeAssistant() {
    setAssistantOpen(false);
    launcherRef.current?.focus({ preventScroll: true });
  }

  const swipe = useModalDragToClose({
    open: assistantOpen,
    onClose: closeAssistant,
    scrollContainerRef: panelRef,
    config: CHAT_SWIPE,
    blockButtons: true,
  });
  const swipeClosing = swipe.closeRequestedRef;

  function dismissAssistant() {
    if (!swipeClosing.current) closeAssistant();
  }

  useEffect(() => {
    if (typeof document === "undefined") return;
    const el = document.createElement("div");
    el.id = "assistant-root";
    document.body.appendChild(el);
    setAssistantContainer(el);
    return () => {
      if (document.body.contains(el)) document.body.removeChild(el);
    };
  }, []);

  useEffect(() => {
    if (!isTrading || typeof window === "undefined") return;
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isTrading]);

  useEffect(() => {
    if (assistantOpen) panelRef.current?.focus({ preventScroll: true });
  }, [assistantOpen]);

  useEffect(() => {
    if (!assistantOpen) return;

    function dismissOnOutsideClick(event) {
      const path = event.composedPath();
      if (!swipeClosing.current && !path.includes(panelRef.current) && !path.includes(launcherRef.current)) {
        setAssistantOpen(false);
      }
    }

    document.addEventListener("click", dismissOnOutsideClick, true);
    return () => document.removeEventListener("click", dismissOnOutsideClick, true);
  }, [assistantOpen, swipeClosing]);

  useEffect(() => {
    if (!assistantContainer || isTrading || typeof IntersectionObserver === "undefined") return;
    const touch = window.matchMedia("(hover: none), (pointer: coarse)");
    let observer;

    const observe = () => {
      observer?.disconnect();
      const launcher = launcherRef.current;
      if (!touch.matches || !launcher) {
        setOverlapsDemo(false);
        return;
      }

      const button = launcher.getBoundingClientRect();
      const hints = launcher.querySelectorAll(`.${styles.hint}`);
      const left = Math.min(button.left, ...Array.from(hints, (hint) => hint.getBoundingClientRect().left));
      const root = document.documentElement;
      const insets = [button.top, root.clientWidth - button.right, root.clientHeight - button.bottom, left];
      const visible = new Set();
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        setOverlapsDemo(visible.size > 0);
      }, { rootMargin: insets.map((inset) => `${-Math.max(0, Math.floor(inset))}px`).join(" ") });

      document.querySelectorAll("#demo .demo-wallet-demo-scope").forEach((frame) => observer.observe(frame));
    };

    observe();
    window.addEventListener("resize", observe);
    touch.addEventListener("change", observe);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", observe);
      touch.removeEventListener("change", observe);
    };
  }, [assistantContainer, i18n.language, isTrading]);

  if (!assistantContainer) return null;

  const wrapperClassName = [
    styles.anchor,
    isTrading && "transition-all duration-300",
    isTrading && !isScrolled && styles.tradingAtTop,
  ].filter(Boolean).join(" ");

  const panelTitle = isTrading
    ? t("ui_assistant_xcannes_9d301c0d6a", "Assistant XCANNES")
    : t("home_support_title", "Support XCANNES");
  const closeLabel = isTrading
    ? t("ui_close_chat_d6b0b8eaa8", "Fermer le chat")
    : t("home_support_close", "Fermer");
  const messageTitle = isTrading
    ? t(
        "ui_hello_xcannes_assistant_e7c9e94d03",
        "Bonjour, je suis l'assistant XCANNES."
      )
    : t("home_support_msg_title", "Besoin d’aide ?");
  const messageBody = isTrading
    ? t(
        "ui_describe_trading_question_cc5c9669ff",
        "Décrivez votre question de trading (pair XRPL, EOD, carnet d'ordres...) et je vous aiderai à comprendre ce que vous voyez à l'écran."
      )
    : t(
        "home_support_msg_body",
        "Posez vos questions sur votre compte, les paiements, les conversions ou l’utilisation de XCANNES. Nous vous guidons pas à pas."
      );
  const placeholderText = isTrading
    ? t("ui_write_message_5f2f86490f", "Écrire un message...")
    : t("home_support_placeholder", "Write your question…");
  const sendLabel = isTrading
    ? t("ui_send_504b64a87b", "Envoyer")
    : t("home_support_send", "Envoyer");

  return createPortal(
    <div
      className={wrapperClassName}
      onKeyDown={(event) => {
        if (assistantOpen && event.key === "Escape" && !event.defaultPrevented) {
          event.preventDefault();
          dismissAssistant();
        }
      }}
    >
      <SupportAssistantPanel
        id={panelId}
        panelRef={panelRef}
        open={assistantOpen}
        onDismiss={dismissAssistant}
        swipe={swipe}
        anchorClassName={styles.panel}
        title={panelTitle}
        closeLabel={closeLabel}
        messageTitle={messageTitle}
        messageBody={messageBody}
        placeholder={placeholderText}
        sendLabel={sendLabel}
      />
      <SupportAssistantLauncher
        ref={launcherRef}
        open={assistantOpen}
        yielded={overlapsDemo && !assistantOpen}
        panelId={panelId}
        onToggle={() => {
          if (!assistantOpen || !swipeClosing.current) setAssistantOpen((previous) => !previous);
        }}
      />
    </div>,
    assistantContainer
  );
}
