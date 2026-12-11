import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { WORLD_MAP_STYLE, WORLD_MAP_VIEW_BOX } from '../src/components/home/world-map/config.mjs';
import {
  NETWORK_PALETTE,
  NETWORK_CORE_RATIO,
  NETWORK_REFERENCE_WIDTH,
  networkHaloStops,
  projectNetworkNodes,
  visibleNetworkNodes,
} from '../src/components/home/world-map/network-layout.mjs';

const dataPath = new URL('../src/components/home/world-map/silver-premium-dots.json', import.meta.url);
const { path: landPath } = JSON.parse(readFileSync(dataPath, 'utf8'));
const { width, height, value: viewBox } = WORLD_MAP_VIEW_BOX;
const { gradient, dotDiameter, dotSpacing } = WORLD_MAP_STYLE;
const nodes = projectNetworkNodes();
const maximumPreviewWidth = 430;
const number = value => Number(value.toFixed(5));
const escape = value => value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

function silverGradient(id) {
  const { x1, y1, x2, y2, stops } = gradient;
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops
    .map(({ offset, color, opacity }) => `<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity}"/>`)
    .join('')}</linearGradient>`;
}

function silverPath(gradientId) {
  return `<path d="${landPath}" fill="none" stroke="url(#${gradientId})" stroke-width="${dotDiameter}" stroke-linecap="round" stroke-dasharray="0 ${dotSpacing}"/>`;
}

function haloGradient(level) {
  return `<radialGradient id="halo-${level}">
    ${networkHaloStops(level)
      .map(({ offset, color, opacity }) => `<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity}"/>`)
      .join('')}
  </radialGradient>`;
}

function renderHalo(node) {
  return `<circle data-node-id="${node.id}" cx="${number(node.x)}" cy="${number(node.y)}" r="${number(node.haloRadius)}" fill="url(#halo-${node.level})" opacity="${node.haloOpacity}"/>`;
}

function renderNode(node) {
  const center = `cx="${number(node.x)}" cy="${number(node.y)}"`;
  const core =
    node.level === 1
      ? `<circle ${center} r="${number(node.radius * NETWORK_CORE_RATIO)}" fill="${NETWORK_PALETTE.core}"/>`
      : '';
  return `<g data-node-id="${node.id}" data-level="${node.level}" opacity="${node.brightness}"><circle ${center} r="${number(node.radius)}" fill="${node.color}"/>${core}</g>`;
}

export function renderMap(vectorNodes, routes = '') {
  const inPaintOrder = [...vectorNodes].sort((a, b) => b.level - a.level);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewBox}" aria-hidden="true">
    <defs>${silverGradient('world-map-silver')}${[1, 2, 3, 4].map(haloGradient).join('')}</defs>
    <g id="world-map-base">${silverPath('world-map-silver')}</g>
    <g id="network-routes">${routes}</g>
    <g id="network-glows">${inPaintOrder.map(renderHalo).join('')}</g>
    <g id="network-nodes">${inPaintOrder.map(renderNode).join('')}</g>
    <g id="transaction-particles"/>
  </svg>`;
}

function hiddenSelectors(cssWidth) {
  const visible = new Set(visibleNetworkNodes(nodes, cssWidth).map(node => node.id));
  return nodes
    .filter(node => node.active && !visible.has(node.id))
    .map(({ id }) => `[data-node-id="${id}"]`)
    .join(',');
}

export function collisionRules(maximumWidth = maximumPreviewWidth) {
  const rules = [];
  let start = 1;
  let selectors = hiddenSelectors(start);
  for (let cssWidth = 2; cssWidth <= maximumWidth + 1; cssWidth += 1) {
    const next = hiddenSelectors(cssWidth);
    if (next === selectors && cssWidth <= maximumWidth) continue;
    if (selectors) {
      const limit = cssWidth > maximumWidth ? `width <= ${maximumWidth}px` : `width < ${cssWidth}px`;
      rules.push(`@media (width >= ${start}px) and (${limit}) { ${selectors} { display: none; } }`);
    }
    start = cssWidth;
    selectors = next;
  }
  const desktopSelectors = hiddenSelectors(NETWORK_REFERENCE_WIDTH);
  if (desktopSelectors) rules.push(`@media (width > ${maximumWidth}px) { ${desktopSelectors} { display: none; } }`);
  return rules.join('\n');
}

const commonStyles = `
  :root { color-scheme: dark; background: #0B0F10; color: #E2E8F0; font: 14px/1.5 system-ui, sans-serif; }
  body { margin: 0; }
  svg { display: block; width: 100%; height: auto; }
`;

export function document(title, styles, body) {
  return `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><style>${commonStyles}${styles}</style></head>
<body>${body}</body></html>\n`;
}

function renderVisualPreview() {
  return document(
    'XCANNES · Réseau mondial illustratif',
    `
    body { display: grid; min-height: 100svh; place-items: center; }
    main { width: min(100%, ${NETWORK_REFERENCE_WIDTH}px); }
    @media (${NETWORK_REFERENCE_WIDTH}px <= width <= ${maximumPreviewWidth}px) { main { width: 100%; } }
    ${collisionRules()}
  `,
    `<main aria-label="Carte illustrative du futur réseau XCANNES">${renderMap(nodes.filter(node => node.active))}</main>`,
  );
}

function regionalPanel(region, cities, index, visible) {
  const panelWidth = 512;
  const panelHeight = 224;
  const mapLeft = 107;
  const mapRight = 405;
  const xs = cities.map(node => node.x);
  const ys = cities.map(node => node.y);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  const extentX = Math.max(...xs) - left;
  const extentY = Math.max(...ys) - top;
  const scale = Math.min((mapRight - mapLeft - 20) / Math.max(extentX, 1), (panelHeight - 26) / Math.max(extentY, 1));
  const tx = (mapLeft + mapRight - extentX * scale) / 2 - left * scale;
  const ty = (panelHeight - extentY * scale) / 2 - top * scale;
  const cityPoints = cities.map(node => ({ ...node, px: node.x * scale + tx, py: node.y * scale + ty }));
  cityPoints.sort((a, b) => a.px - b.px);
  const split = Math.ceil(cityPoints.length / 2);
  const labels = [cityPoints.slice(0, split), cityPoints.slice(split)].flatMap((side, column) => {
    side.sort((a, b) => a.py - b.py);
    const increment = Math.min(27, (panelHeight - 25) / Math.max(side.length - 1, 1));
    return side.map((node, row) => ({
      ...node,
      labelX: column === 0 ? 5 : mapRight + 13,
      labelY: (panelHeight - (side.length - 1) * increment) / 2 + row * increment,
      lineEnd: column === 0 ? mapLeft - 8 : mapRight + 7,
    }));
  });
  return `<section><h2>${escape(region)}</h2>
  <svg viewBox="0 0 ${panelWidth} ${panelHeight}">
    <defs><clipPath id="panel-${index}"><rect x="${mapLeft}" y="0" width="${mapRight - mapLeft}" height="${panelHeight}"/></clipPath></defs>
    <g clip-path="url(#panel-${index})"><use href="#technical-land" transform="translate(${number(tx)} ${number(ty)}) scale(${number(scale)})" opacity=".48"/></g>
    <g fill="none" stroke="#929CA6" stroke-width=".7" stroke-dasharray="2 2">${labels
      .map(({ px, py, lineEnd, labelY }) => `<path d="M${number(px)} ${number(py)} L${lineEnd} ${number(labelY)}"/>`)
      .join('')}</g>
    ${labels
      .map(node => {
        const retained = visible.has(node.id);
        return `<circle data-control-id="${node.id}" cx="${number(node.px)}" cy="${number(node.py)}" r="2.8" fill="${retained ? NETWORK_PALETTE.light : '#0B0F10'}" stroke="${NETWORK_PALETTE.light}" stroke-width="1.15"/>
        <text x="${node.labelX}" y="${number(node.labelY)}" dominant-baseline="middle" fill="#E2E8F0" font-size="11">${escape(node.name)}</text>`;
      })
      .join('')}
  </svg></section>`;
}

function renderTechnicalPreview() {
  const displayed = visibleNetworkNodes(nodes, NETWORK_REFERENCE_WIDTH);
  const visible = new Set(displayed.map(node => node.id));
  const byRegion = new Map();
  for (const node of nodes) {
    if (!byRegion.has(node.region)) byRegion.set(node.region, []);
    byRegion.get(node.region).push(node);
  }
  const panels = [...byRegion.entries()].map(([region, regionNodes], index) =>
    regionalPanel(region, regionNodes, index, visible),
  );
  return document(
    'XCANNES · Contrôle géographique',
    `
    main { box-sizing: border-box; max-width: 1100px; margin: auto; padding: 24px; }
    header { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 390px); gap: 24px; align-items: center; }
    h1 { font-size: clamp(22px, 4vw, 36px); line-height: 1.08; letter-spacing: -.035em; margin: 0; }
    p { color: #C3C9D1; }
    .panels { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; }
    section { min-width: 0; border-top: 1px solid #293136; }
    h2 { font-size: 16px; margin: 8px 0; }
    .definitions { position: absolute; width: 0; height: 0; }
    @media (width < 720px) { header, .panels { grid-template-columns: 1fr; } }
  `,
    `<main>
    <svg class="definitions" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>${silverGradient('technical-silver')}<g id="technical-land">${silverPath('technical-silver')}</g></defs></svg>
    <header><div><h1>Contrôle géographique</h1>
      <p>${nodes.length} villes du réseau illustratif XCANNES. ${displayed.length} repères affichés à 390 px.</p>
      <p>Les cercles creux marquent les villes masquées pour éviter une superposition. Les traits fins servent uniquement à relier les noms aux repères de contrôle.</p>
    </div>${renderMap(displayed)}</header>
    <div class="panels">${panels.join('')}</div>
  </main>`,
  );
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const directory = process.argv[2];
  if (!directory) throw new Error('node scripts/preview-world-map-network.mjs <dossier-de-sortie>');
  writeFileSync(resolve(directory, 'reseau-mondial.html'), renderVisualPreview());
  writeFileSync(resolve(directory, 'controle-geographique.html'), renderTechnicalPreview());
}
