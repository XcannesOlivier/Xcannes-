const width = 720;
const height = 360;

export const WORLD_MAP_VIEW_BOX = { width, height, value: `0 0 ${width} ${height}` };

// Cadrage utilisé pour la grille Natural Earth 1 au 1:10 000 000.
export const WORLD_MAP_GEOGRAPHY = { projection: 'natural-earth-1', north: 84, south: -58, padding: 4 };

export const WORLD_MAP_STYLE = {
  dotSpacing: 2.48,
  dotDiameter: 1.56,
  gradient: {
    x1: 66,
    y1: 28,
    x2: 680,
    y2: 392,
    stops: [
      { offset: 0, color: '#E2E8F0', opacity: 0.98 },
      { offset: 0.35, color: '#E2E8F0', opacity: 0.94 },
      { offset: 1, color: '#C3C9D1', opacity: 0.96 },
    ],
  },
};

export const WORLD_MAP_OVERLAY_LAYERS = ['network-routes', 'network-nodes', 'transaction-particles', 'network-glows'];

export const NETWORK_REFERENCE_WIDTH = 390;
export const NETWORK_PALETTE = { core: '#E5FFF3', light: '#34D399', primary: '#10B981', secondary: '#059669' };
export const NETWORK_CORE_RATIO = 0.64;

export function networkHaloStops(level) {
  return [
    { offset: 0, color: NETWORK_PALETTE.light, opacity: 1 },
    { offset: level === 1 ? 0.42 : 0.34, color: NETWORK_PALETTE.primary, opacity: 0.44 },
    { offset: 1, color: NETWORK_PALETTE.secondary, opacity: 0 },
  ];
}
