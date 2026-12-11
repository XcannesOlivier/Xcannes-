import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { NETWORK_REFERENCE_WIDTH, projectNetworkNodes } from '../src/components/home/world-map/network-layout.mjs';
import { isBalancedRoute, NETWORK_ROUTES } from '../src/components/home/world-map/network-routes.mjs';
import { buildRouteRenderData } from '../src/components/home/world-map/route-paths.mjs';
import { collisionRules, document, renderMap } from './preview-world-map-network.mjs';

const minimalMajors = new Set([
  'new-york-los-angeles',
  'new-york-sao-paulo',
  'new-york-london',
  'new-york-tokyo',
  'abu-dhabi-johannesburg',
  'abu-dhabi-mumbai',
  'abu-dhabi-singapore',
  'abu-dhabi-sydney',
]);
const variants = [
  { name: 'Minimaliste', file: 'a-minimaliste', includes: route => route.level === 1 || minimalMajors.has(route.id) },
  { name: 'Équilibrée', file: 'b-equilibree', includes: isBalancedRoute },
  { name: 'Réseau complet', file: 'c-reseau-complet', includes: () => true },
];

const nodes = projectNetworkNodes().filter(node => node.active);
function renderRoute({ id, level, from, to, path, color, strokeWidth, opacity }) {
  return `<path id="${id}" data-level="${level}" data-from="${from}" data-to="${to}" d="${path}" fill="none" stroke="${color}" stroke-width="${strokeWidth}" stroke-opacity="${opacity}" stroke-linecap="round"/>`;
}

export function renderRouteVariant(variantFile) {
  const variant = variants.find(item => item.file === variantFile);
  if (!variant) throw new Error(`Variante inconnue ${variantFile}`);
  const routes = buildRouteRenderData(NETWORK_ROUTES.filter(variant.includes), nodes);
  return renderMap(nodes, routes.map(renderRoute).join(''));
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const [directory, variantFile] = process.argv.slice(2);
  if (!directory) throw new Error('node scripts/preview-world-map-routes.mjs <dossier-de-sortie> [variante]');
  const selectedVariants = variantFile ? variants.filter(variant => variant.file === variantFile) : variants;
  if (!selectedVariants.length) throw new Error(`Variante inconnue ${variantFile}`);
  for (const variant of selectedVariants) {
    const html = document(
      `XCANNES · Connexions illustratives · ${variant.name}`,
      `body { display: grid; min-height: 100svh; place-items: center; }
    main { width: min(100%, ${NETWORK_REFERENCE_WIDTH}px); }
    @media (${NETWORK_REFERENCE_WIDTH}px <= width <= 430px) { main { width: 100%; } }
    ${collisionRules()}`,
      `<main aria-label="Futur réseau XCANNES, représentation illustrative">${renderRouteVariant(variant.file)}</main>`,
    );
    writeFileSync(resolve(directory, `${variant.file}.html`), html);
  }
}
