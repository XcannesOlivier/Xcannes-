import { ArrowPathIcon } from "@heroicons/react/24/outline";

export default function HomePillarFlipBadge({ back = false, label }) {
  return (
    // Le clic remonte au contrôle de la carte, qui gère aussi le clavier et le balayage.
    <span className="home-pillar-flip-indicator" data-pillar-flip={back ? "back" : "front"}>
      {label}
      <ArrowPathIcon aria-hidden="true" />
    </span>
  );
}
