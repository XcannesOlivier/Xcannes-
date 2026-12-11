import { readFileSync, writeFileSync } from 'node:fs';
import {
  WORLD_MAP_GEOGRAPHY,
  WORLD_MAP_OVERLAY_LAYERS,
  WORLD_MAP_VIEW_BOX,
} from '../src/components/home/world-map/config.mjs';

const dataFile = new URL('../src/components/home/world-map/land-dots.json', import.meta.url);
const svgFile = new URL('../src/components/home/world-map/world-map.svg', import.meta.url);

// Réglages de l’aperçu historique au 1:110m.
const legacyStyle = { dotSpacing: 5, dotRadius: 1.15, dotColor: '#c3c9d1', opacityTop: 0.86, opacityBottom: 0.68 };
const { north, south } = WORLD_MAP_GEOGRAPHY;

function projectLegacyPoint(latitude, longitude) {
  const { width, height } = WORLD_MAP_VIEW_BOX;
  return {
    x: ((longitude + 180) / 360) * width,
    y: ((north - latitude) / (north - south)) * height,
  };
}

// Natural Earth 1:110m, tag v5.1.2, dossier geojson.
// https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson
function loadPolygons(filename) {
  const { features } = JSON.parse(readFileSync(filename, 'utf8'));
  return features.flatMap(({ geometry }) => {
    const polygons = geometry.type === 'MultiPolygon' ? geometry.coordinates : [geometry.coordinates];
    return polygons.map(polygon => {
      const rings = polygon.map(ring => ring.map(([longitude, latitude]) => projectLegacyPoint(latitude, longitude)));
      const outline = rings[0];
      return {
        rings,
        left: Math.min(...outline.map(({ x }) => x)),
        right: Math.max(...outline.map(({ x }) => x)),
        top: Math.min(...outline.map(({ y }) => y)),
        bottom: Math.max(...outline.map(({ y }) => y)),
      };
    });
  });
}

function isInsideRing({ x, y }, ring) {
  let inside = false;
  for (let i = 1; i < ring.length; i += 1) {
    const start = ring[i - 1];
    const end = ring[i];
    const startBelowRow = start.y > y;
    const endBelowRow = end.y > y;
    if (startBelowRow !== endBelowRow) {
      const crossingX = start.x + ((end.x - start.x) * (y - start.y)) / (end.y - start.y);
      if (x < crossingX) inside = !inside;
    }
  }
  return inside;
}

function isInsidePolygon(point, [outline, ...holes]) {
  return isInsideRing(point, outline) && !holes.some(hole => isInsideRing(point, hole));
}

function circleTouchesRing({ x, y }, radius, ring) {
  const radiusSquared = radius ** 2;
  for (let i = 1; i < ring.length; i += 1) {
    const start = ring[i - 1];
    const end = ring[i];
    if (
      x + radius < Math.min(start.x, end.x) ||
      x - radius > Math.max(start.x, end.x) ||
      y + radius < Math.min(start.y, end.y) ||
      y - radius > Math.max(start.y, end.y)
    ) {
      continue;
    }

    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const lengthSquared = dx ** 2 + dy ** 2;
    const along = lengthSquared ? ((x - start.x) * dx + (y - start.y) * dy) / lengthSquared : 0;
    const t = Math.max(0, Math.min(1, along));
    if ((x - (start.x + t * dx)) ** 2 + (y - (start.y + t * dy)) ** 2 <= radiusSquared) {
      return true;
    }
  }
  return false;
}

function circleTouchesBounds({ x, y }, radius, { left, right, top, bottom }) {
  return x + radius >= left && x - radius <= right && y + radius >= top && y - radius <= bottom;
}

function buildDots(land, lakes) {
  const { width, height } = WORLD_MAP_VIEW_BOX;
  const { dotSpacing: spacing, dotRadius: radius } = legacyStyle;
  if (spacing <= 0 || radius <= 0 || radius >= spacing / 2) {
    throw new Error('Le rayon doit être positif et inférieur à la moitié de l’espacement.');
  }

  const columns = Math.floor(width / spacing);
  let pointCount = 0;
  const runs = [];
  for (let row = 0; (row + 1) * spacing <= height; row += 1) {
    const y = (row + 0.5) * spacing;
    let firstColumn = null;

    // La colonne supplémentaire termine la dernière série au bord de la carte.
    for (let column = 0; column <= columns; column += 1) {
      const x = (column + 0.5) * spacing;
      const point = { x, y };
      const onLand =
        column < columns &&
        land.some(
          polygon =>
            circleTouchesBounds(point, radius, polygon) &&
            isInsidePolygon(point, polygon.rings) &&
            !polygon.rings.some(ring => circleTouchesRing(point, radius, ring)),
        ) &&
        !lakes.some(
          polygon =>
            circleTouchesBounds(point, radius, polygon) &&
            (isInsidePolygon(point, polygon.rings) ||
              polygon.rings.some(ring => circleTouchesRing(point, radius, ring))),
        );

      if (onLand) {
        firstColumn ??= column;
        pointCount += 1;
      } else if (firstColumn !== null) {
        // Chaque tiret de longueur nulle devient un point grâce aux extrémités arrondies.
        const startX = (firstColumn + 0.5) * spacing;
        const length = (column - firstColumn - 0.5) * spacing;
        runs.push(`M${startX} ${y}h${length}`);
        firstColumn = null;
      }
    }
  }

  return { radius, spacing, pointCount, path: runs.join('') };
}

function serializeSvg({ radius, spacing, path }) {
  const { value, height } = WORLD_MAP_VIEW_BOX;
  const { dotColor, opacityTop, opacityBottom } = legacyStyle;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${value}">
  <defs>
    <linearGradient id="world-map-silver" x2="0" y2="${height}" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="${dotColor}" stop-opacity="${opacityTop}"/>
      <stop offset="1" stop-color="${dotColor}" stop-opacity="${opacityBottom}"/>
    </linearGradient>
  </defs>
  <g id="world-map-base">
    <path fill="none" stroke="url(#world-map-silver)" stroke-width="${radius * 2}" stroke-linecap="round" stroke-dasharray="0 ${spacing}" d="${path}"/>
  </g>
  ${WORLD_MAP_OVERLAY_LAYERS.map(layer => `<g id="${layer}"/>`).join('\n  ')}
</svg>\n`;
}

const args = process.argv.slice(2);
if (args.length === 1 && args[0] === '--preview') {
  const svg = readFileSync(svgFile, 'utf8');
  process.stdout.write(`<!doctype html>
<html lang="fr">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Carte mondiale XCANNES</title>
<style>
  body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #0b0f10; }
  main { width: min(calc(100% - 3rem), 390px); }
  svg { display: block; width: 100%; height: auto; }
</style>
<main>${svg}</main>
</html>\n`);
} else if (args.length === 2) {
  const dots = buildDots(loadPolygons(args[0]), loadPolygons(args[1]));
  const svg = serializeSvg(dots);
  writeFileSync(dataFile, `${JSON.stringify(dots, null, 2)}\n`);
  writeFileSync(svgFile, svg);
  console.log(`${dots.pointCount} points • ${Buffer.byteLength(svg)} octets (SVG)`);
} else {
  console.error('Usage : node scripts/generate-world-map.mjs <ne_110m_land.geojson> <ne_110m_lakes.geojson>');
  console.error('        node scripts/generate-world-map.mjs --preview > /tmp/xcannes-world-map.html');
  process.exitCode = 1;
}
