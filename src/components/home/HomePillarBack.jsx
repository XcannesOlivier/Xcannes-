import { CheckIcon } from "@heroicons/react/24/outline";
import HomePillarFlipBadge from "./HomePillarFlipBadge";

export default function HomePillarBack({ content, flipLabel }) {
  return (
    <>
      <HomePillarFlipBadge back label={flipLabel} />
      <div className="home-pillar-copy">
        <div className="home-pillar-copy-inner font-montserrat text-white">
          <div className="home-pillar-copy-body">
            <h3 className="text-balance text-center font-semibold">{content.title}</h3>
            <p className="home-pillar-copy-description mx-auto max-w-[34ch] text-center text-[#D1D5DB]">
              {content.description}
            </p>
            <ul className="home-pillar-copy-benefits mx-auto w-fit max-w-full text-start text-[#D1D5DB]">
              {content.benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-2">
                  <CheckIcon aria-hidden="true" strokeWidth={1.8} className="h-[1em] w-[1em] shrink-0 translate-y-[0.12em] text-[#00D084]" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>
          <p className="home-pillar-copy-signature text-center font-semibold text-[#00D084]">
            {content.signature}
          </p>
        </div>
      </div>
    </>
  );
}
