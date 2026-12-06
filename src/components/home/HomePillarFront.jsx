import Image from "next/image";
import { ArrowPathIcon } from "@heroicons/react/24/outline";

export default function HomePillarFront({ image, imageAlt, content, mobile = false }) {
  const titleLines = content.title.match(/^(.+?[.。।۔])\s*(\S.*)$/u);

  return (
    <div className="home-pillar-front">
      <Image
        src={image}
        alt={imageAlt}
        width={600}
        height={mobile ? 800 : 400}
        className="home-pillar-front-image"
        loading={mobile ? "lazy" : undefined}
        unoptimized
      />
      <div className="home-pillar-front-copy">
        <h3>
          {titleLines ? <>{titleLines[1]}<br />{titleLines[2]}</> : content.title}
        </h3>
        <p>{content.subtitle}</p>
      </div>
      <ArrowPathIcon aria-hidden="true" className="home-pillar-flip-indicator" />
    </div>
  );
}
