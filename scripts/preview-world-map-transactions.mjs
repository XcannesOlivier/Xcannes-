import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createTransactionTraffic } from '../src/components/home/world-map/transaction-traffic.mjs';
import {
  TRANSACTION_PROFILES,
  TRANSACTION_STYLE,
  TRANSACTION_TIMING,
} from '../src/components/home/world-map/transaction-style.mjs';
import { collisionRules, document } from './preview-world-map-network.mjs';
import { renderRouteVariant } from './preview-world-map-routes.mjs';

const destination = process.argv[2];
if (!destination) throw new Error('node scripts/preview-world-map-transactions.mjs <dossier-de-sortie>');

const { referenceWidth } = TRANSACTION_STYLE;
const config = { style: TRANSACTION_STYLE, profiles: TRANSACTION_PROFILES, timing: TRANSACTION_TIMING };
const buttons = Object.entries(TRANSACTION_PROFILES)
  .map(
    ([key, { label }]) => `<button type="button" data-profile="${key}" aria-pressed="${key === 'b'}">${label}</button>`,
  )
  .join('');

const html = document(
  'XCANNES · Flux internationaux illustratifs',
  `
  body { display: grid; place-items: center; min-height: 100svh; }
  main { box-sizing: border-box; width: min(100%, ${referenceWidth}px); padding-block: 38px; }
  header, .controls, #motion-status { padding-inline: 14px; }
  header p { margin: 8px 0 0; color: #A8B0BA; }
  h1 { margin: 0; font-size: clamp(25px, 7vw, 32px); line-height: 1.12; font-weight: 650; letter-spacing: -.035em; }
  figure { margin: 24px 0 18px; }
  svg { overflow: hidden; }
  .controls { display: flex; flex-wrap: wrap; gap: 9px; }
  button { font: inherit; color: #E2E8F0; background: #151A1B; border: 1px solid #374143; border-radius: 6px; padding: 8px 11px; min-height: 42px; cursor: pointer; }
  button[aria-pressed="true"] { border-color: #80B8A5; color: #E5FFF3; background: #172521; }
  button:focus-visible { outline: 2px solid #E5FFF3; outline-offset: 3px; }
  #pause { margin-top: 2px; }
  #motion-status { margin: 12px 0 0; color: #A8B0BA; font-size: 13px; }
  @media (prefers-reduced-motion: reduce) { #transaction-particles { display: none; } }
  ${collisionRules(referenceWidth)}
`,
  `<main>
  <header><h1>Flux internationaux</h1><p>Simulation illustrative sur le réseau XCANNES.</p></header>
  <figure aria-label="Carte du réseau mondial avec impulsions illustratives">${renderRouteVariant('b-equilibree')}</figure>
  <div class="controls" role="group" aria-label="Intensité du trafic">${buttons}</div>
  <div class="controls"><button type="button" id="pause" aria-pressed="false">Mettre en pause</button></div>
  <p id="motion-status" role="status" aria-live="polite" hidden></p>
  <script>
  {
    const traffic = (${createTransactionTraffic.toString()})(document.querySelector('figure svg'), ${JSON.stringify(config)}, {allowComparison: true});
    const selectors = [...document.querySelectorAll('[data-profile]')];
    for (const button of selectors) button.addEventListener('click', () => {
      traffic.setProfile(button.dataset.profile);
      for (const item of selectors) item.setAttribute('aria-pressed', item === button);
    });
    const pause = document.querySelector('#pause');
    pause.addEventListener('click', () => {
      const paused = pause.getAttribute('aria-pressed') !== 'true';
      traffic.setPaused(paused);
      pause.setAttribute('aria-pressed', paused);
      pause.textContent = paused ? 'Reprendre' : 'Mettre en pause';
    });
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const status = document.querySelector('#motion-status');
    function showMotionPreference() {
      const reduced = motion.matches;
      status.textContent = reduced ? 'Animations suspendues selon votre préférence de mouvement réduit.' : '';
      status.hidden = !reduced;
      pause.disabled = reduced;
    }
    motion.addEventListener('change', showMotionPreference);
    showMotionPreference();
    addEventListener('pagehide', event => {
      if (event.persisted) return;
      motion.removeEventListener('change', showMotionPreference);
      traffic.destroy();
    });
  }
  </script>
</main>`,
);

writeFileSync(resolve(destination, 'transactions-internationales.html'), html);
