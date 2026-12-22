import { CheckIcon } from "@heroicons/react/24/outline";
import HomePillarFlipBadge from "./HomePillarFlipBadge";
import styles from "./HomePillarFlip.module.css";

export default function HomePillarBack({ content, flipLabel }) {
  const [description, footnote] = content.description.split("\n");

  return (
    <>
      <HomePillarFlipBadge back label={flipLabel} />
      <div className={`home-pillar-copy ${styles.backCopy}`}>
        <div className={`home-pillar-copy-inner font-montserrat ${styles.backInner}`}>
          <div className={`home-pillar-copy-body ${styles.backBody}`}>
            <h3 className="text-balance text-center font-semibold text-white">{content.title}</h3>
            <p className="home-pillar-copy-description mx-auto max-w-[34ch] text-center">
              {description}
            </p>
            <ul className="home-pillar-copy-benefits mx-auto w-fit max-w-full text-start">
              {content.benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2">
                  <CheckIcon aria-hidden="true" strokeWidth={2.7} className={`h-[1.1em] w-[1.1em] shrink-0 translate-y-[0.12em] ${styles.backCheck}`} />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
            {footnote && (
              <p className="mx-auto max-w-[46ch] text-center text-[clamp(9px,3.2cqw,11px)] leading-snug text-white/75">
                {footnote}
              </p>
            )}
          </div>
          <p className={`home-pillar-copy-signature text-center font-semibold ${styles.backSignature}`}>
            {content.signature}
          </p>
        </div>
      </div>
    </>
  );
}
