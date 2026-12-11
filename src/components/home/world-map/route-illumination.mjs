const ease = value => value * value * (3 - 2 * value);
const pointOnPath = (route, distance) => route.path.getPointAtLength(distance);

// La réaction suit la même abscisse curviligne et la même horloge que l’impulsion.
function wakeInterval(trip, time, maximumLength, fadeMs) {
  const { route, reverse, started } = trip;
  const speed = route.length / route.duration;
  const traveled = ((time - started) / route.duration) * route.length;
  const span = Math.min(maximumLength, fadeMs * speed, route.length * 0.95);
  const rear = Math.max(0, traveled - span);
  const front = Math.min(route.length, traveled);
  if (front <= rear) return null;
  return {
    start: reverse ? route.length - front : rear,
    end: reverse ? route.length - rear : front,
    strength(distance) {
      const progress = reverse ? route.length - distance : distance;
      return ease(Math.max(0, Math.min(1, 1 - (traveled - progress) / span)));
    },
  };
}

// Répartir les plages qui se croisent en segments disjoints. Sur chaque segment,
// l'intensité la plus forte l'emporte afin de conserver le plafond du trait.
function mergedSegments(wakes) {
  const edges = [...new Set(wakes.flatMap(({ start, end }) => [start, end]))].sort((a, b) => a - b);
  const segments = [];
  for (let index = 1; index < edges.length; index += 1) {
    const start = edges[index - 1];
    const end = edges[index];
    const middle = (start + end) / 2;
    const overlaps = wakes.filter(wake => wake.start < end && wake.end > start);
    if (!overlaps.length) continue;
    const strength = distance => Math.max(...overlaps.map(wake => wake.strength(distance)));
    segments.push({ start, end, opacity: [strength(start), strength(middle), strength(end)] });
  }
  return segments;
}

export function createRouteIllumination(svg, settings, idPrefix) {
  const doc = svg.ownerDocument;
  const make = (tag, attrs) => {
    const item = doc.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attrs)) item.setAttribute(key, value);
    return item;
  };
  const layer = make('g', { 'data-route-illumination': '', 'pointer-events': 'none' });
  const defs = make('defs', {});
  layer.append(defs);
  svg.querySelector('#network-routes').append(layer);

  const active = new Map();
  const styles = new WeakMap();
  const strokes = [];
  let maximumLength = 0;

  function routeStyle(route) {
    if (!styles.has(route)) {
      const intensity = settings.intensityByLevel[route.path.dataset.level];
      const opacity = Number(route.path.getAttribute('stroke-opacity'));
      const extra = Math.min(1 - opacity, opacity * settings.opacityIncrease * intensity);
      styles.set(route, {
        path: route.path.getAttribute('d'),
        strokeWidth: Number(route.path.getAttribute('stroke-width')) * (1 + settings.thicknessIncrease * intensity),
        // Opacité du trait superposé pour obtenir la hausse relative souhaitée sur le trait de base.
        opacity: opacity < 1 ? extra / (1 - opacity) : 0,
      });
    }
    return styles.get(route);
  }

  function makeStroke() {
    const id = `${idPrefix}-illumination-${strokes.length}`;
    const gradient = make('linearGradient', { id, gradientUnits: 'userSpaceOnUse' });
    const stops = [0, 0.5, 1].map(offset => make('stop', { offset, 'stop-color': settings.color }));
    gradient.append(...stops);
    defs.append(gradient);
    const path = make('path', { fill: 'none', stroke: `url(#${id})`, 'stroke-linecap': 'butt' });
    layer.append(path);
    const stroke = { gradient, stops, path, route: null };
    strokes.push(stroke);
    return stroke;
  }

  function paint(stroke, route, { start, end, opacity }, pointOnRoute) {
    const style = routeStyle(route);
    if (stroke.route !== route) {
      stroke.path.setAttribute('d', style.path);
      stroke.path.setAttribute('stroke-width', style.strokeWidth);
      stroke.path.dataset.route = route.path.id;
      stroke.route = route;
    }
    const from = pointOnRoute(route, start);
    const to = pointOnRoute(route, end);
    stroke.gradient.setAttribute('x1', from.x);
    stroke.gradient.setAttribute('y1', from.y);
    stroke.gradient.setAttribute('x2', to.x);
    stroke.gradient.setAttribute('y2', to.y);
    stroke.stops.forEach((stop, index) => stop.setAttribute('stop-opacity', opacity[index] * style.opacity));
    stroke.path.setAttribute('stroke-dasharray', `0 ${start} ${end - start} ${route.length}`);
    if (stroke.path.hasAttribute('display')) stroke.path.removeAttribute('display');
  }

  function hideUnused(used) {
    for (let index = used; index < strokes.length; index += 1) {
      const stroke = strokes[index];
      if (!stroke.route) continue;
      stroke.path.setAttribute('display', 'none');
      stroke.path.removeAttribute('d');
      stroke.route = null;
    }
  }

  return {
    start(trip) {
      active.set(trip.id, trip);
    },
    cancel(tripId) {
      active.delete(tripId);
    },
    updateLayout(visibleRoutes) {
      const width = svg.getBoundingClientRect().width;
      const nextMaximumLength = width > 0 ? (settings.maximumLength * svg.viewBox.baseVal.width) / width : 0;
      const widthChanged = maximumLength !== nextMaximumLength;
      maximumLength = nextMaximumLength;
      for (const [id, trip] of active) {
        if (!visibleRoutes.has(trip.route)) active.delete(id);
      }
      for (const stroke of strokes) {
        if (stroke.route && !visibleRoutes.has(stroke.route)) stroke.path.setAttribute('display', 'none');
      }
      return widthChanged;
    },
    renderFrame(time, pointOnRoute = pointOnPath) {
      const windowsByRoute = new Map();
      for (const [id, trip] of active) {
        if (time >= trip.started + trip.route.duration + settings.fadeMs) {
          active.delete(id);
          continue;
        }
        if (!maximumLength) continue;
        const interval = wakeInterval(trip, time, maximumLength, settings.fadeMs);
        if (!interval) continue;
        if (!windowsByRoute.has(trip.route)) windowsByRoute.set(trip.route, []);
        windowsByRoute.get(trip.route).push(interval);
      }
      let used = 0;
      for (const [route, windows] of windowsByRoute) {
        for (const segment of mergedSegments(windows)) {
          paint(strokes[used] ?? makeStroke(), route, segment, pointOnRoute);
          used += 1;
        }
      }
      hideUnused(used);
    },
    reset() {
      active.clear();
      hideUnused(0);
    },
    destroy() {
      active.clear();
      layer.remove();
    },
  };
}
