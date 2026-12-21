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
            <div className="home-pillar-copy-description mx-auto max-w-[34ch] text-center">
              <p>{description}</p>
              {footnote && <p className="mt-1 text-[0.9em]">{footnote}</p>}
            </div>
            <ul className="home-pillar-copy-benefits mx-auto w-fit max-w-full text-start">
              {content.benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2">
                  <CheckIcon aria-hidden="true" strokeWidth={2.7} className={`h-[1.1em] w-[1.1em] shrink-0 translate-y-[0.12em] ${styles.backCheck}`} />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className={`home-pillar-copy-signature text-center font-semibold ${styles.backSignature}`}>
            {content.signature}
          </p>
        </div>
      </div>
    </>
  );
}
