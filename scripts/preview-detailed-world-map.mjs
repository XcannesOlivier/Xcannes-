import { readFileSync } from 'node:fs';
import { WORLD_MAP_OVERLAY_LAYERS, WORLD_MAP_VIEW_BOX } from '../src/components/home/world-map/config.mjs';
import {
  createWorldMapProjector,
  PREVIEW_LATITUDE_BOUNDS,
  PREVIEW_PROJECTIONS,
} from '../src/components/home/world-map/projections.mjs';

const { width, height, value: viewBox } = WORLD_MAP_VIEW_BOX;
const { north, south } = PREVIEW_LATITUDE_BOUNDS;
const variants = [
  { name: 'A', target: 5000, spacing: 3.6, radius: 0.9, coastClearance: 1.03 },
  { name: 'B', target: 8000, spacing: 2.85, radius: 0.7, coastClearance: 0.82 },
  { name: 'C', target: 12000, spacing: 2.33, radius: 0.54, coastClearance: 0.65 },
];
const palette = ['#E2E8F0', '#A8B0BA', '#68727C'];

// ne_10m_land.geojson et ne_10m_lakes.geojson dans le tag v5.1.2 de Natural Earth.
// https://github.com/nvkelso/natural-earth-vector/tree/v5.1.2/geojson
function readPolygons(filename) {
  const { features } = JSON.parse(readFileSync(filename, 'utf8'));
  return features
    .flatMap(({ geometry }) => (geometry.type === 'MultiPolygon' ? geometry.coordinates : [geometry.coordinates]))
    .filter(([outline]) => outline.some(([, latitude]) => latitude >= south));
}

function projectPolygon(polygon, project) {
  return polygon.map(ring => {
    const projected = [];
    for (let index = 0; index < ring.length; index += 1) {
      const [longitude, latitude] = ring[index];
      if (index > 0) {
        const [previousLongitude, previousLatitude] = ring[index - 1];
        const dx = longitude - previousLongitude;
        const dy = latitude - previousLatitude;
        const segments = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)));
        // Les longues arêtes, notamment à ±180°, suivent la courbure du méridien projeté.
        for (let segment = 1; segment < segments; segment += 1) {
          const fraction = segment / segments;
          projected.push(project(previousLatitude + dy * fraction, previousLongitude + dx * fraction));
        }
      }
      projected.push(project(latitude, longitude));
    }
    return projected;
  });
}

function collectIntervals(polygons, rows, spacing, offset) {
  const intervals = Array.from({ length: rows }, () => []);
  for (const rings of polygons) {
    const crossings = new Map();
    for (const ring of rings) {
      for (let index = 1; index < ring.length; index += 1) {
        let start = ring[index - 1];
        let end = ring[index];
        if (start.y === end.y) continue;
        if (start.y > end.y) [start, end] = [end, start];
        const first = Math.max(0, Math.ceil((start.y - offset) / spacing));
        const last = Math.min(rows, Math.ceil((end.y - offset) / spacing));
        const slope = (end.x - start.x) / (end.y - start.y);
        for (let row = first; row < last; row += 1) {
          const x = start.x + (row * spacing + offset - start.y) * slope;
          if (!crossings.has(row)) crossings.set(row, []);
          crossings.get(row).push(x);
        }
      }
    }

    // Les anneaux intérieurs alternent avec le contour et laissent les trous transparents.
    for (const [row, edges] of crossings) {
      edges.sort((a, b) => a - b);
      for (let index = 1; index < edges.length; index += 2) {
        intervals[row].push([edges[index - 1], edges[index]]);
      }
    }
  }

  return intervals.map(row => {
    const merged = [];
    for (const [left, right] of row.sort(([a], [b]) => a - b)) {
      const previous = merged.at(-1);
      if (previous && left <= previous[1] + 1e-7) {
        previous[1] = Math.max(previous[1], right);
      } else {
        merged.push([left, right]);
      }
    }
    return merged;
  });
}

function buildDots(land, lakes, northY, southY, spacing, radius) {
  const rows = Math.floor(height / spacing);
  const columns = Math.floor(width / spacing);
  const xOrigin = (width - (columns - 1) * spacing) / 2;
  const yOrigin = (height - (rows - 1) * spacing) / 2;
  const samples = [-1, -Math.SQRT1_2, 0, Math.SQRT1_2, 1].map(relativeY => ({
    halfWidth: radius * Math.sqrt(1 - relativeY ** 2),
    land: collectIntervals(land, rows, spacing, yOrigin + relativeY * radius),
    lakes: collectIntervals(lakes, rows, spacing, yOrigin + relativeY * radius),
  }));

  let pointCount = 0;
  const paths = [];
  for (let row = 0; row < rows; row += 1) {
    const y = yOrigin + row * spacing;
    if (y - radius < northY || y + radius > southY) continue;
    let start = null;
    for (let column = 0; column <= columns; column += 1) {
      const x = xOrigin + column * spacing;
      const isDry =
        column < columns &&
        samples.every(({ land, lakes, halfWidth }) => {
          const left = x - halfWidth;
          const right = x + halfWidth;
          return (
            land[row].some(([a, b]) => a <= left && right <= b) && !lakes[row].some(([a, b]) => a < right && left < b)
          );
        });
      if (isDry) {
        start ??= column;
        pointCount += 1;
      } else if (start !== null) {
        const startX = xOrigin + start * spacing;
        const length = (column - start - 0.5) * spacing;
        paths.push(`M${Number(startX.toFixed(3))} ${Number(y.toFixed(3))}h${Number(length.toFixed(3))}`);
        start = null;
      }
    }
  }

  return { pointCount, path: paths.join(''), spacing };
}

function buildVariant(land, lakes, northY, southY, { target, spacing, coastClearance }) {
  const initial = buildDots(land, lakes, northY, southY, spacing, coastClearance);
  if (Math.abs(initial.pointCount - target) / target <= 0.015) return initial;
  const adjusted = Number((spacing * Math.sqrt(initial.pointCount / target)).toFixed(2));
  return buildDots(land, lakes, northY, southY, adjusted, coastClearance);
}

function serializeSvg(id, { path, spacing, radius }) {
  return `<svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${width}" height="${height}">
  <defs><linearGradient id="${id}-silver" gradientUnits="userSpaceOnUse" x1="105" y1="55" x2="790" y2="390">
    <stop offset="0" stop-color="${palette[0]}" stop-opacity=".94"/>
    <stop offset=".55" stop-color="${palette[1]}" stop-opacity=".96"/>
    <stop offset="1" stop-color="${palette[2]}" stop-opacity=".94"/>
  </linearGradient></defs>
  <g data-layer="world-map-base"><path d="${path}" fill="none" stroke="url(#${id}-silver)" stroke-width="${radius * 2}" stroke-linecap="round" stroke-dasharray="0 ${spacing}"/></g>
  ${WORLD_MAP_OVERLAY_LAYERS.map(layer => `<g data-layer="${layer}"/>`).join('')}
</svg>`;
}

function renderProjection(projection, land, lakes) {
  const { id, name } = projection;
  const project = createWorldMapProjector(id);
  const projectedLand = land.map(polygon => projectPolygon(polygon, project));
  const projectedLakes = lakes.map(polygon => projectPolygon(polygon, project));
  const northY = project(north, 0).y;
  const southY = project(south, 0).y;
  const figures = variants.map(variant => {
    const dots = { ...buildVariant(projectedLand, projectedLakes, northY, southY, variant), radius: variant.radius };
    const svg = serializeSvg(`${id}-${variant.name}`, dots);
    const gap = (((dots.spacing - dots.radius * 2) * 390) / width).toFixed(2);
    return `<figure><figcaption><strong>${variant.name}</strong> <data value="${dots.pointCount}">${dots.pointCount.toLocaleString('fr-FR')} points</data><small>Écart ${gap.replace('.', ',')} px</small></figcaption>
${svg}</figure>`;
  });
  return `<section id="${id}"><h2>${name}</h2><div class="maps">${figures.join('\n')}</div></section>`;
}

const [landFile, lakesFile] = process.argv.slice(2);
if (!landFile || !lakesFile) {
  console.error(
    'node scripts/preview-detailed-world-map.mjs ne_10m_land.geojson ne_10m_lakes.geojson > world-map-comparison.html',
  );
  process.exit(1);
}

const land = readPolygons(landFile);
const lakes = readPolygons(lakesFile);
const sections = PREVIEW_PROJECTIONS.map(projection => renderProjection(projection, land, lakes));
process.stdout.write(`<!doctype html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>XCANNES · Comparaison cartographique</title>
<style>
  :root { color-scheme: dark; background: #0B0F10; color: #E2E8F0; font: 14px/1.5 system-ui, sans-serif; }
  body { margin: 0; }
  main { width: min(100%, 1206px); margin-inline: auto; padding-block: 42px; }
  header, h2, footer { padding-inline: 16px; }
  h1 { font-size: clamp(25px, 5vw, 44px); font-weight: 650; letter-spacing: -.04em; line-height: 1.12; margin: 0 0 8px; }
  p, nav, small, footer { color: #A8B0BA; }
  p { margin: 0; }
  nav { display: flex; flex-wrap: wrap; gap: 6px 24px; margin-top: 16px; }
  a { color: inherit; text-underline-offset: 4px; }
  h2 { margin: 0 0 14px; font-size: 20px; font-weight: 600; }
  section { margin-top: 36px; scroll-margin-top: 24px; }
  .maps { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 390px), 1fr)); gap: 16px; }
  figure { width: min(100%, 390px); margin: 0 auto; }
  figcaption { display: flex; align-items: baseline; gap: 9px; padding-inline: 16px; font-variant-numeric: tabular-nums; }
  figcaption strong { padding-inline-end: 3px; }
  small { margin-inline-start: auto; }
  svg { display: block; width: 100%; height: auto; }
  footer { margin-top: 28px; }
</style>
</head>
<body>
<main>
<header>
  <h1>Carte mondiale XCANNES</h1>
  <p>Trois densités par projection. Les écarts indiqués sont mesurés à 390 px de large.</p>
  <nav aria-label="Projections">${PREVIEW_PROJECTIONS.map(({ id, name }) => `<a href="#${id}">${name}</a>`).join('')}</nav>
</header>
${sections.join('\n')}
<footer>Terres et lacs <a href="https://www.naturalearthdata.com/downloads/10m-physical-vectors/">Natural Earth au 1:10 000 000</a>.</footer>
</main>
</body>
</html>\n`);
