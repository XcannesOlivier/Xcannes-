// Le contrôleur reçoit le SVG rendu et sa configuration. Il est aussi incorporé
// tel quel dans la prévisualisation hors ligne.
export function createTransactionTraffic(svg, config, options = {}) {
  const { style, timing, profiles } = config;
  const feedback = options.departureFeedback;
  const illumination = options.routeIllumination;
  const oppositeWeight = options.oppositeDirectionWeight ?? 0;
  const doc = svg.ownerDocument;
  const win = doc.defaultView;
  const layer = svg.querySelector('#transaction-particles');
  const units = svg.viewBox.baseVal.width / style.referenceWidth;
  const ids = new Map(
    [...svg.querySelectorAll('#network-nodes > [data-node-id]')].map(node => [node.dataset.nodeId, node]),
  );
  // Le moteur SVG peut lire la géométrie sans synchroniser les styles du Hero.
  const geometryRoot = doc.implementation.createDocument(svg.namespaceURI, 'svg', null).documentElement;
  const routes = [...svg.querySelectorAll('#network-routes > path[data-from][data-to]')]
    .map(path => {
      const { from, to } = path.dataset;
      const length = path.getTotalLength();
      const geometry = geometryRoot.ownerDocument.createElementNS(svg.namespaceURI, 'path');
      const data = path.getAttribute('d');
      geometry.setAttribute('d', data);
      geometryRoot.append(geometry);
      let measuredPath = path;
      try {
        if (geometry.getTotalLength() === length) measuredPath = geometry;
      } catch {
        // Certains moteurs demandent un chemin rendu pour les mesures SVG.
      }
      const seconds = Math.max(
        timing.minimumSeconds,
        Math.min(timing.maximumSeconds, length / units / timing.referencePixelsPerSecond),
      );
      return { path, data, measuredPath, from, to, length, duration: seconds * 1000 };
    })
    .filter(route => route.length > 0 && ids.has(route.from) && ids.has(route.to));

  const reducedMotion = win.matchMedia('(prefers-reduced-motion: reduce)');
  const hubs = new Set(['new-york', 'abu-dhabi']);
  const prefix = `xcannes-traffic-${Math.random().toString(36).slice(2)}`;
  let profile = profiles.b;
  let availableRoutes = [];
  let frameId = 0;
  let time = 0;
  let lastFrame = null;
  let nextDeparture = 0;
  let departures = 0;
  let nextTripId = 0;
  let onScreen = false;
  let paused = false;
  let destroyed = false;
  const slots = [];
  const lastDeparture = new Map();

  const pickBetween = ([min, max]) => min + Math.random() * (max - min);
  const ease = ratio => ratio * ratio * (3 - 2 * ratio);
  const make = (tag, attrs) => {
    const el = doc.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [name, value] of Object.entries(attrs)) el.setAttribute(name, value);
    return el;
  };

  const defs = make('defs', {});
  const halo = make('radialGradient', { id: `${prefix}-halo` });
  for (const [offset, opacity] of [
    [0, 1],
    [0.36, 0.62],
    [1, 0],
  ]) {
    halo.append(make('stop', { offset, 'stop-color': style.haloColor, 'stop-opacity': opacity }));
  }
  defs.append(halo);
  layer.append(defs);

  function makeSlot() {
    const id = `${prefix}-trail-${slots.length}`;
    const gradient = make('linearGradient', { id, gradientUnits: 'userSpaceOnUse' });
    for (const [offset, opacity] of [
      [0, 0],
      [0.52, 0.18],
      [0.82, 0.65],
      [1, 1],
    ]) {
      gradient.append(make('stop', { offset, 'stop-color': style.trailColor, 'stop-opacity': opacity }));
    }
    const group = make('g', { 'pointer-events': 'none', display: 'none' });
    const trail = make('path', {
      fill: 'none',
      stroke: `url(#${id})`,
      'stroke-width': style.trailThickness * units,
      'stroke-opacity': profile.trailOpacity,
    });
    const head = make('g', {});
    const glow = make('circle', {
      r: (style.haloDiameter * units) / 2,
      fill: `url(#${prefix}-halo)`,
      opacity: profile.haloOpacity,
    });
    head.append(glow, make('circle', { r: (style.coreDiameter * units) / 2, fill: style.coreColor }));
    group.append(trail, head);
    defs.append(gradient);
    layer.append(group);
    const slot = { gradient, group, trail, head, glow, trip: null };
    slots.push(slot);
    return slot;
  }

  function release(slot, cancelReason) {
    const { trip } = slot;
    slot.trip = null;
    slot.group.setAttribute('display', 'none');
    if (cancelReason) {
      illumination?.cancel(trip.id);
      emit('cancel', trip, cancelReason);
    } else {
      emit('arrival', trip);
      options.onArrival?.(trip.to, trip.route.path.id);
      emit('complete', trip);
    }
  }

  function emit(phase, trip, reason) {
    if (!feedback) return;
    svg.dispatchEvent(
      new win.CustomEvent(`transaction:${phase}`, {
        detail: {
          tripId: trip.id,
          from: trip.from,
          to: trip.to,
          routeId: trip.route.path.id,
          time,
          ...(reason && { reason }),
        },
      }),
    );
  }

  function refreshVisibleRoutes() {
    if (destroyed) return;
    const visible = new Set(
      [...ids].filter(([, node]) => win.getComputedStyle(node).display !== 'none').map(([id]) => id),
    );
    availableRoutes = routes.filter(route => visible.has(route.from) && visible.has(route.to));
    const eligible = new Set(availableRoutes);
    for (const slot of slots) {
      if (slot.trip && !eligible.has(slot.trip.route)) release(slot, 'responsive');
    }
    // Recalculer la longueur en pixels au même instant, même lorsque l’horloge est suspendue.
    if (illumination?.updateLayout(eligible)) illumination.renderFrame(time, pointOnRoute);
  }

  function selectTrip(active) {
    const occupiedRoutes = new Set(active.map(slot => slot.trip.route));
    const occupiedOrigins = new Set(active.map(slot => slot.trip.from));
    const readiness = new Map();
    const canPrepare = from => {
      if (!feedback) return true;
      if (!readiness.has(from)) readiness.set(from, feedback.canPrepare(from));
      return readiness.get(from);
    };
    const candidates = availableRoutes
      .flatMap(route => [
        { route, from: route.from, to: route.to, reverse: false },
        { route, from: route.to, to: route.from, reverse: true },
      ])
      .filter(
        trip =>
          (!occupiedRoutes.has(trip.route) ||
            (oppositeWeight > 0 &&
              !active.some(({ trip: other }) => other.route === trip.route && other.reverse === trip.reverse))) &&
          !occupiedOrigins.has(trip.from) &&
          time - (lastDeparture.get(trip.from) ?? -Infinity) >= timing.originCooldownMs &&
          canPrepare(trip.from),
      )
      .map(trip => ({
        ...trip,
        weight:
          (hubs.has(trip.from) || hubs.has(trip.to) ? 1.35 : 1) * (occupiedRoutes.has(trip.route) ? oppositeWeight : 1),
      }));
    // Une part des départs reste réservée aux échanges entre pôles secondaires.
    const secondary = departures % 5 === 4 ? candidates.filter(trip => !hubs.has(trip.from) && !hubs.has(trip.to)) : [];
    const choices = secondary.length ? secondary : candidates;
    let ticket = Math.random() * choices.reduce((total, trip) => total + trip.weight, 0);
    return choices.find(trip => (ticket -= trip.weight) < 0);
  }

  function launch(active) {
    const selected = selectTrip(active);
    if (!selected) return;
    const slot = slots.find(item => !item.trip) ?? makeSlot();
    slot.trip = {
      ...selected,
      id: nextTripId++,
      started: null,
      departureAt: time + (feedback?.preparationMs ?? 0),
      trailLength: pickBetween(profile.trailLength) * units,
    };
    if (feedback) emit('prepare', slot.trip);
    else depart(slot);
  }

  function depart(slot) {
    const { trip } = slot;
    trip.started = time;
    slot.trail.setAttribute('d', trip.route.data);
    slot.group.dataset.route = trip.route.path.id;
    slot.group.dataset.direction = trip.reverse ? 'reverse' : 'forward';
    paint(slot);
    slot.group.removeAttribute('display');
    illumination?.start(trip);
    lastDeparture.set(trip.from, time);
    departures += 1;
    emit('departure', trip);
    options.onDeparture?.(trip.from, trip.route.path.id);
  }

  function pointOnRoute(route, distance) {
    for (const slot of slots) {
      if (slot.trip?.route === route && slot.trip.started !== null && slot.location === distance) return slot.tip;
    }
    return route.measuredPath.getPointAtLength(distance);
  }

  function paint(slot) {
    const { route, reverse, started, trailLength } = slot.trip;
    const elapsed = Math.min(time - started, route.duration);
    const progress = (elapsed / route.duration) * route.length;
    const location = reverse ? route.length - progress : progress;
    const tailLocation = reverse ? Math.min(route.length, location + trailLength) : Math.max(0, location - trailLength);
    const tip = route.measuredPath.getPointAtLength(location);
    const tail = tailLocation === location ? tip : route.measuredPath.getPointAtLength(tailLocation);
    slot.location = location;
    slot.tip = tip;
    const rise = ease(Math.min(1, elapsed / timing.fadeMs));
    const fall = ease(Math.min(1, (route.duration - elapsed) / timing.fadeMs));
    const initialOpacity = feedback?.emissionOpacity ?? 0;
    const fade = (initialOpacity + (1 - initialOpacity) * rise) * fall;
    slot.group.setAttribute('opacity', fade.toFixed(3));
    slot.head.setAttribute('transform', `translate(${tip.x} ${tip.y})`);
    // Une seule portion du chemin original est peinte. Le dégradé part toujours de la queue.
    slot.trail.setAttribute(
      'stroke-dasharray',
      `0 ${Math.min(location, tailLocation)} ${Math.abs(location - tailLocation)} ${route.length}`,
    );
    slot.gradient.setAttribute('x1', tail.x);
    slot.gradient.setAttribute('y1', tail.y);
    slot.gradient.setAttribute('x2', tip.x);
    slot.gradient.setAttribute('y2', tip.y);
    if (elapsed === route.duration) release(slot);
  }

  const canRun = () => !destroyed && !paused && !reducedMotion.matches && onScreen && !doc.hidden;

  function frame(timestamp) {
    frameId = 0;
    if (!canRun()) {
      updatePlayback();
      return;
    }
    // L'horloge s'arrête pendant une suspension et ne rattrape pas les images perdues.
    if (lastFrame !== null) time += Math.min(80, timestamp - lastFrame);
    lastFrame = timestamp;
    for (const slot of slots) {
      if (!slot.trip) continue;
      if (slot.trip.started !== null) paint(slot);
      else if (time >= slot.trip.departureAt) depart(slot);
    }

    if (time >= nextDeparture) {
      const active = slots.filter(slot => slot.trip);
      const fadingAt = active
        .map(({ trip }) => (trip.started ?? trip.departureAt) + trip.route.duration - profile.replacementLeadMs)
        .sort((a, b) => a - b);
      const stableCount = fadingAt.filter(at => at > time).length;
      const needsReplacement = stableCount < profile.minimum;
      if (active.length < profile.maximum && (needsReplacement || Math.random() < profile.extraChance)) launch(active);
      // Réévaluer le trafic avant la prochaine disparition susceptible de réduire sa densité.
      const coverageDrop = fadingAt[active.length - profile.minimum] ?? Infinity;
      const delay = needsReplacement
        ? pickBetween(timing.departureGapMs)
        : Math.min(pickBetween(timing.idleGapMs), Math.max(timing.departureGapMs[0], coverageDrop - time));
      nextDeparture = time + delay;
    }
    feedback?.renderFrame(time);
    illumination?.renderFrame(time, pointOnRoute);
    updatePlayback();
  }

  function updatePlayback() {
    if (!destroyed && reducedMotion.matches) {
      for (const slot of slots) if (slot.trip) release(slot, 'reduced-motion');
      feedback?.reset();
      illumination?.reset();
    }
    if (canRun()) {
      if (!frameId) frameId = win.requestAnimationFrame(frame);
    } else {
      win.cancelAnimationFrame(frameId);
      frameId = 0;
      lastFrame = null;
    }
  }

  const visibilityObserver = new win.IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    updatePlayback();
  });
  visibilityObserver.observe(svg);
  const resizeObserver = new win.ResizeObserver(refreshVisibleRoutes);
  resizeObserver.observe(svg);
  win.addEventListener('resize', refreshVisibleRoutes);
  doc.addEventListener('visibilitychange', updatePlayback);
  reducedMotion.addEventListener('change', updatePlayback);
  refreshVisibleRoutes();

  return {
    setProfile(key) {
      if (!profiles[key] || (key === 'c' && !options.allowComparison) || destroyed) return;
      profile = profiles[key];
      for (const slot of slots) {
        slot.glow.setAttribute('opacity', profile.haloOpacity);
        slot.trail.setAttribute('stroke-opacity', profile.trailOpacity);
      }
      const active = slots.filter(slot => slot.trip);
      // Lorsque le plafond baisse, on retire d’abord les impulsions déjà en fondu.
      active.sort((a, b) => Number(b.group.getAttribute('opacity')) - Number(a.group.getAttribute('opacity')));
      for (const slot of active.slice(profile.maximum)) release(slot, 'profile-limit');
      for (const slot of active.slice(0, profile.maximum)) {
        slot.trip.trailLength = Math.max(
          profile.trailLength[0] * units,
          Math.min(profile.trailLength[1] * units, slot.trip.trailLength),
        );
        if (slot.trip.started !== null) paint(slot);
      }
      nextDeparture = time + pickBetween(timing.departureGapMs);
    },
    setPaused(value) {
      paused = value;
      updatePlayback();
    },
    destroy() {
      destroyed = true;
      updatePlayback();
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      win.removeEventListener('resize', refreshVisibleRoutes);
      doc.removeEventListener('visibilitychange', updatePlayback);
      reducedMotion.removeEventListener('change', updatePlayback);
      for (const slot of slots) {
        if (slot.trip) release(slot, 'unmount');
        slot.group.remove();
      }
      defs.remove();
    },
  };
}
