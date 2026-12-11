import { WORLD_MAP_GEOGRAPHY, WORLD_MAP_VIEW_BOX } from './config.mjs';

const { north, south, padding } = WORLD_MAP_GEOGRAPHY;
const radians = Math.PI / 180;

function equirectangular(longitude, latitude) {
  return [longitude, latitude];
}

// Table de Robinson par pas de 5°, avec interpolation quadratique.
const robinsonWidths = [
  0.9986, 1, 0.9986, 0.9954, 0.99, 0.9822, 0.973, 0.96, 0.9427, 0.9216, 0.8962, 0.8679, 0.835, 0.7986, 0.7597, 0.7186,
  0.6732, 0.6213, 0.5722, 0.5322,
];
const robinsonHeights = [
  -0.062, 0, 0.062, 0.124, 0.186, 0.248, 0.31, 0.372, 0.434, 0.4958, 0.5571, 0.6176, 0.6769, 0.7346, 0.7903, 0.8435,
  0.8936, 0.9394, 0.9761, 1,
];

function interpolateRobinson(table, index, fraction) {
  const previous = table[index];
  const current = table[index + 1];
  const next = table[Math.min(index + 2, table.length - 1)];
  return current + (fraction * (next - previous + fraction * (next + previous - 2 * current))) / 2;
}

function robinson(longitude, latitude) {
  const band = Math.abs(latitude) / (5 * radians);
  const index = Math.min(18, Math.floor(band));
  const fraction = band - index;
  const width = interpolateRobinson(robinsonWidths, index, fraction);
  const height = interpolateRobinson(robinsonHeights, index, fraction);
  return [0.8487 * longitude * width, 1.3523 * Math.sign(latitude) * height];
}

// Coefficients polynomiaux de Natural Earth 1.
function naturalEarth1(longitude, latitude) {
  const squared = latitude ** 2;
  const fourth = squared ** 2;
  const width =
    0.8707 - 0.131979 * squared - 0.013791 * fourth + fourth ** 2 * (0.003971 * squared - 0.001529 * fourth);
  const height =
    1.007226 + 0.015085 * squared + squared * fourth * (-0.044475 + 0.028874 * squared - 0.005916 * fourth);
  return [longitude * width, latitude * height];
}

export const PREVIEW_PROJECTIONS = [
  { id: 'equirectangular', name: 'Équirectangulaire', raw: equirectangular },
  { id: 'robinson', name: 'Robinson', raw: robinson },
  { id: 'natural-earth-1', name: 'Natural Earth 1', raw: naturalEarth1 },
];

export const PREVIEW_LATITUDE_BOUNDS = { north, south };

// Le générateur et les futures couches partagent le même cadrage et la même échelle.
export function createWorldMapProjector(id) {
  const projection = PREVIEW_PROJECTIONS.find(candidate => candidate.id === id);
  if (!projection) throw new Error(`Projection inconnue ${id}`);

  const { raw } = projection;
  const { width, height } = WORLD_MAP_VIEW_BOX;
  const [, northY] = raw(0, north * radians);
  const [, southY] = raw(0, south * radians);
  const [eastX] = raw(Math.PI, 0);
  const scale = Math.min((width - 2 * padding) / (2 * eastX), (height - 2 * padding) / (northY - southY));
  const centerY = (northY + southY) / 2;

  return (latitude, longitude) => {
    const [x, y] = raw(longitude * radians, latitude * radians);
    return { x: width / 2 + x * scale, y: height / 2 + (centerY - y) * scale };
  };
}

export const projectWorldMapPoint = createWorldMapProjector(WORLD_MAP_GEOGRAPHY.projection);
