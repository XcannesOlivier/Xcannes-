import Image from "next/image";
import { useTranslation } from "next-i18next";

const LOGO_WIDTH = 1066;
const LOGO_HEIGHT = 235;
// Keep only the wordmark band of the original image.
const WORDMARK_HEIGHT = 120;
const WORDMARK_TOP = 20;

export default function WalletWordmark({ width }) {
  const { t } = useTranslation("common");

  return (
    <span
      className="relative block overflow-hidden"
      style={{ width, aspectRatio: `${LOGO_WIDTH} / ${WORDMARK_HEIGHT}` }}
    >
      <Image
        src="/symbols/Logo%20complet%20blanc.png"
        alt={t("ui_xcannes_3cdc66a392", "XCANNES")}
        width={LOGO_WIDTH}
        height={LOGO_HEIGHT}
        unoptimized
        className="absolute left-0 top-0 h-auto w-full"
        style={{ transform: `translateY(-${(WORDMARK_TOP / LOGO_HEIGHT) * 100}%)` }}
      />
    </span>
  );
}
