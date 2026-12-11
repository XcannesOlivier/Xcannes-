import { NETWORK_PALETTE, NETWORK_REFERENCE_WIDTH, WORLD_MAP_VIEW_BOX } from './config.mjs';
import { NETWORK_NODES } from './network-nodes.mjs';
import { projectWorldMapPoint } from './projections.mjs';

export { NETWORK_CORE_RATIO, NETWORK_PALETTE, NETWORK_REFERENCE_WIDTH, networkHaloStops } from './config.mjs';

// Les diamètres sont exprimés en pixels CSS pour la carte à 390 px.
export const NETWORK_LEVELS = {
  1: { diameter: 5, haloDiameter: 24, brightness: 1, haloOpacity: 0.35, color: NETWORK_PALETTE.light },
  2: { diameter: 3, haloDiameter: 12, brightness: 0.85, haloOpacity: 0.22, color: NETWORK_PALETTE.light },
  3: { diameter: 2, haloDiameter: 7, brightness: 0.7, haloOpacity: 0.12, color: NETWORK_PALETTE.primary },
  4: { diameter: 1.3, haloDiameter: 4, brightness: 0.5, haloOpacity: 0.06, color: NETWORK_PALETTE.secondary },
};

const unitsPerReferencePixel = WORLD_MAP_VIEW_BOX.width / NETWORK_REFERENCE_WIDTH;
const minimumCoreGap = 0.75;

export function projectNetworkNodes(nodes = NETWORK_NODES) {
  return nodes.map(node => {
    const style = { ...NETWORK_LEVELS[node.level], ...node.style };
    return {
      ...node,
      ...projectWorldMapPoint(node.latitude, node.longitude),
      ...style,
      radius: (style.diameter / 2) * unitsPerReferencePixel,
      haloRadius: (style.haloDiameter / 2) * unitsPerReferencePixel,
    };
  });
}

export function visibleNetworkNodes(nodes, width) {
  const scale = width / WORLD_MAP_VIEW_BOX.width;
  const visible = [];
  // Le tri stable conserve l’ordre de configuration quand deux niveaux sont identiques.
  for (const node of nodes.filter(node => node.active).sort((a, b) => a.level - b.level)) {
    if (
      node.level === 1 ||
      visible.every(other => {
        const distance = Math.hypot(node.x - other.x, node.y - other.y);
        return (distance - node.radius - other.radius) * scale >= minimumCoreGap;
      })
    ) {
      visible.push(node);
    }
  }
  return visible;
}
