export const NETWORK_ROUTE_LEVELS = {
  1: { thickness: 0.85, color: '#A7D8C8', opacity: 0.5, curvature: 0.34 },
  2: { thickness: 0.55, color: '#80B8A5', opacity: 0.3, curvature: 0.2 },
  3: { thickness: 0.35, color: '#65988A', opacity: 0.15, curvature: 0.19 },
};

function route(from, to, level, options = {}) {
  return {
    id: `${from}-${to}`,
    from,
    to,
    level,
    ...NETWORK_ROUTE_LEVELS[level],
    // Positif, ce réglage accentue l’incurvation près de la ville de départ.
    bias: 0,
    active: true,
    animation: { delayMs: null, durationMs: null },
    ...options,
  };
}

export const NETWORK_ROUTES = [
  route('new-york', 'abu-dhabi', 1, { bias: 0.14 }),
  route('new-york', 'los-angeles', 2, { curvature: 0.19 }),
  route('new-york', 'toronto', 2),
  route('new-york', 'miami', 2, { curvature: 0.18 }),
  route('new-york', 'mexico-city', 2, { curvature: 0.22, bias: 0.2 }),
  route('new-york', 'caracas', 2, { curvature: 0.12 }),
  route('new-york', 'sao-paulo', 2, { curvature: 0.27, bias: -0.2 }),
  route('new-york', 'buenos-aires', 2, { curvature: 0.11 }),
  route('new-york', 'london', 2, { curvature: 0.2, bias: -0.15 }),
  route('new-york', 'paris', 2, { curvature: 0.1, bias: -0.25 }),
  route('new-york', 'tokyo', 2, { curvature: 0.27, bias: 0.18 }),
  route('abu-dhabi', 'london', 2, { curvature: 0.27, bias: 0.3 }),
  route('abu-dhabi', 'frankfurt', 2, { curvature: 0.11 }),
  route('abu-dhabi', 'lagos', 2, { curvature: 0.21, bias: -0.2 }),
  route('abu-dhabi', 'johannesburg', 2, { curvature: -0.2, bias: 0.22 }),
  route('abu-dhabi', 'nairobi', 2, { curvature: 0.13 }),
  route('abu-dhabi', 'mumbai', 2, { curvature: -0.22 }),
  route('abu-dhabi', 'singapore', 2, { curvature: 0.16, bias: -0.38 }),
  route('abu-dhabi', 'hong-kong', 2, { curvature: 0.21 }),
  route('abu-dhabi', 'tokyo', 2, { curvature: 0.26, bias: 0.1 }),
  route('abu-dhabi', 'sydney', 2, { curvature: -0.2, bias: 0.35 }),
  route('london', 'paris', 3),
  route('sao-paulo', 'buenos-aires', 3),
  route('miami', 'caracas', 3),
  route('caracas', 'bogota', 3),
  route('lagos', 'johannesburg', 3),
  route('casablanca', 'dakar', 3),
  route('nairobi', 'johannesburg', 3),
  route('singapore', 'jakarta', 3),
  route('hong-kong', 'shanghai', 3),
  route('tokyo', 'seoul', 3),
  route('sydney', 'auckland', 3),
];

const balancedRegionalRoutes = new Set([
  'london-paris',
  'sao-paulo-buenos-aires',
  'lagos-johannesburg',
  'hong-kong-shanghai',
  'sydney-auckland',
]);

export function isBalancedRoute(route) {
  return route.level <= 2 || balancedRegionalRoutes.has(route.id);
}
