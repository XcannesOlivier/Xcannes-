export const PREMIUM_PULSES = {
  maximumActive: 10,
  reservedHubSlots: 2,
  minimumHubStartGap: 1250,
  startGap: [90, 150],
  levels: {
    1: { cycle: [4000, 5000], activeFraction: 0.49, expansion: 0.45, opacityIncrease: 0.3 },
    2: { cycle: [5000, 7000], activeFraction: 0.24, expansion: 0.3, opacityIncrease: 0.2 },
    3: { cycle: [6000, 9000], activeFraction: 0.19, expansion: 0.2, opacityIncrease: 0.15 },
    4: { cycle: [8000, 12000], activeFraction: 0.14, expansion: 0.1, opacityIncrease: 0.1 },
  },
};

const between = ([min, max]) => min + Math.random() * (max - min);
const ease = value => value * value * (3 - 2 * value);
const interpolate = (from, to, ratio) => from + (to - from) * ratio;

export function createNetworkPulses(svg, { profile = PREMIUM_PULSES, departure, arrival } = {}) {
  const doc = svg.ownerDocument;
  const win = doc.defaultView;
  const reducedMotion = win.matchMedia('(prefers-reduced-motion: reduce)');
  const nodes = new Map(
    [...svg.querySelectorAll('#network-nodes > [data-node-id]')].map(node => [node.dataset.nodeId, node]),
  );
  let hubIndex = 0;
  const halos = [...svg.querySelectorAll('#network-glows > circle[data-node-id]')].map(halo => {
    const { nodeId } = halo.dataset;
    const node = nodes.get(nodeId);
    const level = Number(node.dataset.level);
    const isHub = level === 1;
    const nextAt = isHub ? between([250, 600]) + hubIndex++ * 1600 : between([300, 3800]);
    return {
      halo,
      node,
      nodeId,
      level,
      isHub,
      nextAt,
      settings: profile.levels[level],
      opacity: Number(halo.getAttribute('opacity')),
      coreOpacity: Number(node.getAttribute('opacity')),
      x: Number(halo.getAttribute('cx')),
      y: Number(halo.getAttribute('cy')),
      radius: Number(halo.getAttribute('r')),
      visible: win.getComputedStyle(halo).display !== 'none',
    };
  });
  const byId = new Map(halos.map(entry => [entry.nodeId, entry]));
  const active = new Map();
  const reactions = new Map();
  let onScreen = false;
  let disposed = false;
  let timer = 0;
  let elapsed = 0;
  let runningSince = null;
  let lastHubStart = -Infinity;
  let nextStart = 0;

  const now = () => elapsed + (runningSince === null ? 0 : win.performance.now() - runningSince);

  function release(entry) {
    const animation = active.get(entry);
    if (!animation) return;
    active.delete(entry);
    animation.onfinish = null;
    animation.cancel();
  }

  function startPulse(entry, start) {
    const { settings, opacity } = entry;
    const cycle = between(settings.cycle);
    const origin = { transformBox: 'fill-box', transformOrigin: 'center' };
    const rest = { ...origin, transform: 'scale(1)', opacity, easing: 'ease-in-out' };
    const animation = entry.halo.animate(
      [
        rest,
        {
          ...origin,
          offset: 0.48,
          transform: `scale(${1 + settings.expansion})`,
          opacity: Math.min(1, opacity * (1 + settings.opacityIncrease)),
          easing: 'ease-in-out',
        },
        rest,
      ],
      { duration: cycle * settings.activeFraction },
    );
    active.set(entry, animation);
    entry.nextAt = start + cycle;
    if (entry.isHub) lastHubStart = start;
    nextStart = start + between(profile.startGap);
    animation.onfinish = () => {
      release(entry);
      schedule();
    };
  }

  function readHalo(entry) {
    const computed = win.getComputedStyle(entry.halo);
    return {
      haloScale: computed.transform === 'none' ? 1 : new win.DOMMatrix(computed.transform).a,
      haloOpacity: Number(computed.opacity),
      coreScale: 1,
      coreOpacity: entry.coreOpacity,
    };
  }

  function peak(entry, settings) {
    const intensity = settings.intensityByLevel[entry.level];
    return {
      haloScale: 1 + settings.haloExpansion * intensity,
      haloOpacity: Math.min(1, entry.opacity * (1 + settings.haloOpacityIncrease * intensity)),
      coreScale: 1 + settings.coreExpansion * intensity,
      coreOpacity: Math.min(1, entry.coreOpacity * (1 + settings.coreOpacityIncrease * intensity)),
    };
  }

  function canPrepare(id) {
    const entry = byId.get(id);
    if (reducedMotion.matches || !entry?.visible) return false;
    const reaction = reactions.get(entry);
    if (reaction?.kind === 'departure') return false;
    if (!reaction && !active.has(entry)) return true;
    // Attendre la descente d’une pulsation qui dépasse déjà la taille d’émission.
    const current = reaction?.current ?? readHalo(entry);
    const target = peak(entry, departure);
    return current.haloScale <= target.haloScale && current.haloOpacity <= target.haloOpacity;
  }

  function applyReaction(entry, state) {
    entry.halo.setAttribute('r', entry.radius * state.haloScale);
    entry.halo.setAttribute('opacity', state.haloOpacity);
    entry.node.setAttribute('opacity', state.coreOpacity);
    entry.node.setAttribute(
      'transform',
      `translate(${entry.x} ${entry.y}) scale(${state.coreScale}) translate(${-entry.x} ${-entry.y})`,
    );
  }

  function finishReaction(entry) {
    if (!reactions.delete(entry)) return;
    entry.halo.setAttribute('r', entry.radius);
    entry.halo.setAttribute('opacity', entry.opacity);
    entry.node.setAttribute('opacity', entry.coreOpacity);
    entry.node.removeAttribute('transform');
    entry.nextAt = Math.max(entry.nextAt, now() + between([500, 1150]));
  }

  function onPrepare({ detail: { from, tripId, time } }) {
    const entry = byId.get(from);
    if (!canPrepare(from)) return;
    const initial = reactions.get(entry)?.current ?? readHalo(entry);
    beginReaction(entry, 'departure', tripId, time, initial, peak(entry, departure), departure);
  }

  function beginReaction(entry, kind, tripId, time, initial, target, settings) {
    release(entry);
    reactions.set(entry, { kind, tripId, start: time, initial, target, current: initial, recovering: false, settings });
    applyReaction(entry, initial);
    schedule();
  }

  function onDeparture({ detail: { from, tripId, time } }) {
    const entry = byId.get(from);
    const reaction = reactions.get(entry);
    if (reaction?.kind !== 'departure' || reaction.tripId !== tripId) return;
    reaction.current = reaction.target;
    applyReaction(entry, reaction.current);
    startRecovery(entry, reaction, time);
  }

  function startRecovery(entry, reaction, time) {
    reaction.initial = reaction.current;
    reaction.target = { haloScale: 1, haloOpacity: entry.opacity, coreScale: 1, coreOpacity: entry.coreOpacity };
    reaction.start = time;
    reaction.recovering = true;
  }

  function onCancel({ detail: { from, tripId, time } }) {
    const entry = byId.get(from);
    const reaction = reactions.get(entry);
    if (reaction?.kind === 'departure' && reaction.tripId === tripId && !reaction.recovering) {
      startRecovery(entry, reaction, time);
    }
  }

  function onArrival({ detail: { to, tripId, time } }) {
    const entry = byId.get(to);
    if (reducedMotion.matches || !entry?.visible) return;
    const reaction = reactions.get(entry);
    if (reaction?.kind === 'departure') return;
    const initial = reaction?.current ?? readHalo(entry);
    const target = peak(entry, arrival);
    // Repartir de la lumière déjà affichée, sans l'additionner au nouveau maximum.
    for (const key of Object.keys(target)) target[key] = Math.max(initial[key], target[key]);
    beginReaction(entry, 'arrival', tripId, time, initial, target, arrival);
  }

  function renderFrame(time) {
    let finished = false;
    for (const [entry, reaction] of reactions) {
      const { kind, settings } = reaction;
      const riseMs = kind === 'arrival' ? settings.riseMs : settings.preparationMs;
      if (kind === 'arrival' && !reaction.recovering && time >= reaction.start + riseMs) {
        reaction.current = reaction.target;
        startRecovery(entry, reaction, reaction.start + riseMs);
      }
      const duration = reaction.recovering ? settings.recoveryMs : riseMs;
      const progress = Math.min(1, (time - reaction.start) / duration);
      if (reaction.recovering && progress === 1) {
        finishReaction(entry);
        finished = true;
        continue;
      }
      const ratio = ease(progress);
      const { initial, target } = reaction;
      reaction.current = {
        haloScale: interpolate(initial.haloScale, target.haloScale, ratio),
        haloOpacity: interpolate(initial.haloOpacity, target.haloOpacity, ratio),
        coreScale: interpolate(initial.coreScale, target.coreScale, ratio),
        coreOpacity: interpolate(initial.coreOpacity, target.coreOpacity, ratio),
      };
      applyReaction(entry, reaction.current);
    }
    if (finished) schedule();
  }

  function reset() {
    for (const entry of reactions.keys()) finishReaction(entry);
  }

  function schedule() {
    win.clearTimeout(timer);
    if (disposed || typeof svg.animate !== 'function' || runningSince === null || active.size >= profile.maximumActive)
      return;

    const pulsing = [...active.keys()];
    const otherCount = pulsing.filter(entry => !entry.isHub).length;
    let earliest = Infinity;
    let candidate;
    for (const entry of halos) {
      if (!entry.visible || active.has(entry) || reactions.has(entry)) continue;
      if (!entry.isHub) {
        if (otherCount >= profile.maximumActive - profile.reservedHubSlots) continue;
        // Évite d’accentuer simultanément deux halos très proches, notamment en Europe.
        if (
          pulsing.some(other => Math.hypot(entry.x - other.x, entry.y - other.y) < Math.max(entry.radius, other.radius))
        )
          continue;
      }
      const readyAt = Math.max(entry.nextAt, entry.isHub ? lastHubStart + profile.minimumHubStartGap : 0);
      if (readyAt < earliest) {
        earliest = readyAt;
        candidate = entry;
      }
    }
    if (!candidate) return;

    const timestamp = now();
    const delay = Math.max(earliest, nextStart) - timestamp;
    if (delay <= 0) {
      startPulse(candidate, timestamp);
      schedule();
    } else {
      timer = win.setTimeout(schedule, Math.max(1, delay));
    }
  }

  function updatePlayback() {
    if (reducedMotion.matches) {
      for (const entry of active.keys()) release(entry);
    }
    const shouldRun = !disposed && onScreen && !doc.hidden && !reducedMotion.matches;
    if (shouldRun && runningSince === null) {
      runningSince = win.performance.now();
      for (const animation of active.values()) animation.play();
    } else if (!shouldRun && runningSince !== null) {
      elapsed = now();
      runningSince = null;
      for (const animation of active.values()) animation.pause();
    }
    schedule();
  }

  function refreshVisibility() {
    for (const entry of halos) {
      const visible = win.getComputedStyle(entry.halo).display !== 'none';
      if (entry.visible === visible) continue;
      entry.visible = visible;
      if (visible) entry.nextAt = now() + between([250, 1600]);
      else {
        release(entry);
        finishReaction(entry);
      }
    }
    schedule();
  }

  const intersection = new win.IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    updatePlayback();
  });
  intersection.observe(svg);
  const resize = new win.ResizeObserver(refreshVisibility);
  resize.observe(svg);
  doc.addEventListener('visibilitychange', updatePlayback);
  reducedMotion.addEventListener('change', updatePlayback);
  if (departure) {
    svg.addEventListener('transaction:prepare', onPrepare);
    svg.addEventListener('transaction:departure', onDeparture);
    svg.addEventListener('transaction:cancel', onCancel);
  }
  if (arrival) svg.addEventListener('transaction:arrival', onArrival);

  function destroy() {
    disposed = true;
    win.clearTimeout(timer);
    intersection.disconnect();
    resize.disconnect();
    doc.removeEventListener('visibilitychange', updatePlayback);
    reducedMotion.removeEventListener('change', updatePlayback);
    svg.removeEventListener('transaction:prepare', onPrepare);
    svg.removeEventListener('transaction:departure', onDeparture);
    svg.removeEventListener('transaction:cancel', onCancel);
    svg.removeEventListener('transaction:arrival', onArrival);
    for (const entry of active.keys()) release(entry);
    reset();
  }

  return {
    destroy,
    departureFeedback: departure && {
      preparationMs: departure.preparationMs,
      emissionOpacity: departure.emissionOpacity,
      canPrepare,
      renderFrame,
      reset,
    },
  };
}
