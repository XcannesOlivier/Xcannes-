import Image from "next/image";
import HomePillarFlipBadge from "./HomePillarFlipBadge";

export default function HomePillarFront({ image, imageAlt, content, flipLabel, mobile = false }) {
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
      <HomePillarFlipBadge label={flipLabel} />
    </div>
  );
}
