import { WORLD_MAP_VIEW_BOX } from './config.mjs';
import { NETWORK_REFERENCE_WIDTH } from './network-layout.mjs';

const { width, height } = WORLD_MAP_VIEW_BOX;
const strokeInset = 1;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
const number = value => Number(value.toFixed(5));
const coordinate = ({ x, y }) => `${number(x)} ${number(y)}`;
const control = (x, y) => ({
  x: clamp(x, strokeInset, width - strokeInset),
  y: clamp(y, strokeInset, height - strokeInset),
});
const cubic = (from, first, second, to) =>
  `M${coordinate(from)} C${coordinate(first)} ${coordinate(second)} ${coordinate(to)}`;

// Les villes sont déjà dans le même plan projeté. Le tracé reste dans ce plan de bout en bout.
export function buildRoutePath(from, to, curvature, bias = 0) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.hypot(dx, dy);
  if (!distance) return '';
  const rise = Math.min(100, distance * Math.abs(curvature)) * Math.sign(curvature);
  const sign = dx < 0 ? -1 : 1;
  const offsetX = (dy * sign * rise) / distance;
  const offsetY = (-Math.abs(dx) * rise) / distance;
  const departure = 1 + clamp(bias, -1, 1);
  const arrival = 2 - departure;
  return cubic(
    from,
    control(from.x + dx / 3 + offsetX * departure, from.y + dy / 3 + offsetY * departure),
    control(to.x - dx / 3 + offsetX * arrival, to.y - dy / 3 + offsetY * arrival),
    to,
  );
}

export function buildRouteRenderData(routes, nodes) {
  const byId = new Map(nodes.map(node => [node.id, node]));
  const units = width / NETWORK_REFERENCE_WIDTH;
  return routes
    .filter(route => route.active && byId.get(route.from)?.active && byId.get(route.to)?.active)
    .sort((a, b) => b.level - a.level)
    .map(({ id, level, from, to, curvature, bias, thickness, color, opacity }) => ({
      id: `route-${id}`,
      level,
      from,
      to,
      path: buildRoutePath(byId.get(from), byId.get(to), curvature, bias),
      color,
      strokeWidth: thickness * units,
      opacity,
    }));
}
