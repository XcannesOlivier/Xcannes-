import { useEffect, useState } from "react";

const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const px = (value) => `${value}px`;
const titleFoldStart = 0.09;
const titleFoldEnd = 0.28;

function lineStarts(text, box) {
  const starts = [0];
  let line;
  let index = 0;
  // Range lets the browser choose language-specific breaks, including those without spaces.
  for (const character of text) {
    const { top, width } = box(index, index + character.length);
    if (width > 0 && character.trim()) {
      if (line !== undefined && Math.abs(top - line) > 2) starts.push(index);
      line = top;
    }
    index += character.length;
  }
  return starts;
}

function measureRanges(element) {
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  const range = document.createRange();

  function boundary(index) {
    for (const node of nodes) {
      if (index <= node.length) return [node, index];
      index -= node.length;
    }
  }

  return (start, end) => {
    range.setStart(...boundary(start));
    range.setEnd(...boundary(end));
    return range.getBoundingClientRect();
  };
}

function measureText(element, text, column, bounds, extraDrop = 0) {
  const source = element.firstElementChild;
  const original = element.getBoundingClientRect();
  const sample = element.cloneNode(false);
  // Prevent a split inside a compound in the measurement without altering the rendered copy.
  sample.textContent = text.replace(/(?<=\p{L})-(?=\p{L})/gu, "\u2011");
  sample.setAttribute("aria-hidden", "true");
  Object.assign(sample.style, {
    position: "absolute",
    visibility: "hidden",
    inset: "0 auto auto 0",
    width: px(column.width),
    maxWidth: "none",
    margin: "0",
    overflowWrap: "anywhere",
  });
  element.parentElement.appendChild(sample);
  const target = sample.getBoundingClientRect();
  const sourceBox = measureRanges(source);
  const destinationBox = measureRanges(sample);
  const breaks = [...new Set([0, ...lineStarts(text, sourceBox), ...lineStarts(sample.textContent, destinationBox), text.length])]
    .sort((a, b) => a - b);

  const firstLine = sourceBox(0, 1).top;
  const finalFirstLine = destinationBox(0, 1).top;
  const runs = [];
  for (let index = 1; index < breaks.length; index++) {
    const value = text.slice(breaks[index - 1], breaks[index]);
    if (!value.trim()) continue;
    const start = breaks[index - 1] + value.length - value.trimStart().length;
    const end = breaks[index] - (value.length - value.trimEnd().length);
    const from = sourceBox(start, end);
    const to = destinationBox(start, end);
    runs.push({
      text: value.trim(),
      start,
      x: from.left - original.left,
      y: from.top - firstLine,
      finalX: column.left + to.left - target.left - original.left,
      dy: to.top - finalFirstLine - (from.top - firstLine) + extraDrop,
      minX: Math.max(bounds.left, Math.min(from.left, column.left + to.left - target.left)) - original.left,
      maxX: Math.min(bounds.right - Math.max(from.width, to.width), Math.max(from.left, column.left + to.left - target.left)) - original.left,
      left: original.left,
      bottom: from.bottom,
      width: Math.max(from.width, to.width),
    });
  }
  sample.remove();
  return { runs, growth: target.height - original.height };
}

function phoneClearance(runs, phone, allowedLift) {
  let clearAt = 0.2;
  let headingLift = 0;
  const crossings = [];
  // Measure the projected text against the chassis once per layout change.
  for (let step = 0; step < 100; step++) {
    const progress = step / 100;
    const shift = clamp(progress / titleFoldEnd);
    const fold = clamp((progress - titleFoldStart) / (titleFoldEnd - titleFoldStart));
    const align = clamp((progress - titleFoldEnd) / (1 - titleFoldEnd));
    const arc = 4 * progress * (1 - progress);
    for (const run of runs) {
      const alignTravel = run.direct ? 1 - Math.pow(1 - progress, 5) : 1 - Math.pow(1 - align, 3);
      const x = run.left + clamp(run.x + run.earlyTravel * shift + run.dx * alignTravel, run.minX, run.maxX);
      if (x + run.width <= phone.left - 4 || x >= phone.right + 4) continue;
      const clearance = phone.top - run.bottom - run.dy * fold;
      crossings.push({ clearance, arc, progress });
      clearAt = Math.min(0.99, Math.max(clearAt, progress + 0.02));
      if (arc > 0) headingLift = Math.max(headingLift, (4 - clearance) / arc);
    }
  }
  const desiredLift = crossings.reduce((lift, { clearance, arc, progress }) =>
    arc > 0 ? Math.max(lift, (phone.rise * progress + 4 - clearance) / arc) : lift, 0);
  headingLift = Math.max(headingLift, Math.min(allowedLift, desiredLift));
  const earlyRise = crossings.reduce((rise, { clearance, arc, progress }) =>
    progress > 0 ? Math.min(rise, Math.max(0, clearance + headingLift * arc - 2) * clearAt / progress) : rise,
  phone.rise * clearAt);
  return { clearAt, headingLift, earlyRise };
}

export default function useWalletProductLayout(sectionRef, headingRef, gridRef, featuresRef, phoneRef, title, subtitle) {
  const [layout, setLayout] = useState(null);

  useEffect(() => {
    const section = sectionRef.current;
    const heading = headingRef.current;
    const grid = gridRef.current;
    const features = featuresRef.current;
    const phone = phoneRef.current;
    if (!section || !heading || !grid || !features || !phone || !title || !subtitle) return;

    const desktop = window.matchMedia("(min-width: 1024px) and (prefers-reduced-motion: no-preference)");
    const [titleNode, subtitleNode] = heading.children;
    const chassis = phone.firstElementChild.firstElementChild;
    let pending = 0;
    let disposed = false;

    function measure() {
      pending = 0;
      if (disposed) return;
      if (!desktop.matches) {
        setLayout(null);
        return;
      }

      if (!features.offsetWidth) return;
      // React can commit the new locale before the previous effect is cleaned up.
      // Range offsets are only valid when the effect and the DOM use the same text.
      if (titleNode.firstElementChild?.textContent !== title ||
          subtitleNode.firstElementChild?.textContent !== subtitle) return;
      const featureSlot = features.parentElement.getBoundingClientRect();
      const column = { left: featureSlot.left, width: features.parentElement.clientWidth };
      const headingBox = heading.getBoundingClientRect();
      const gridBox = grid.getBoundingClientRect();
      const padding = parseFloat(getComputedStyle(heading.parentElement).paddingLeft) || 0;
      const bounds = { left: padding, right: document.documentElement.clientWidth - padding };
      const travel = column.left + column.width / 2 - headingBox.left - headingBox.width / 2;
      const titleBoxes = measureText(titleNode, title, column, bounds);
      const subtitleBoxes = measureText(subtitleNode, subtitle, column, bounds, titleBoxes.growth);
      const growth = titleBoxes.growth + subtitleBoxes.growth;
      const runs = [...titleBoxes.runs, ...subtitleBoxes.runs];
      const direction = Math.sign(travel);
      // Preserve the original inter-word spacing until the new lines have separated.
      const earlyTravel = direction * runs.reduce((shift, run) =>
        Math.min(shift, Math.max(0, (run.finalX - run.x) * direction)), Math.abs(travel) * 0.6);
      if (subtitleBoxes.runs.length === 1) subtitleBoxes.runs[0].direct = true;
      for (const run of runs) {
        run.earlyTravel = run.direct ? 0 : earlyTravel;
        run.dx = run.finalX - run.x - run.earlyTravel;
      }

      const chassisBox = chassis.getBoundingClientRect();
      const phoneSlot = phone.parentElement.getBoundingClientRect();
      const top = phoneSlot.top + chassis.offsetTop;
      const rise = Math.max(0, top - headingBox.top);
      const { clearAt, headingLift, earlyRise } = phoneClearance(runs, {
        left: chassisBox.left,
        right: chassisBox.right,
        top,
        rise,
      }, Math.max(0, headingBox.top - section.getBoundingClientRect().top - 4));

      const gap = 12;
      const drop = Math.max(20, growth + gap, (headingBox.bottom + growth - featureSlot.top + gap) / titleFoldEnd);
      const dividerRise = featureSlot.top - headingBox.top;
      const visibleBottom = Math.max(top + chassisBox.height - rise, featureSlot.bottom + drop);
      const values = {
        "--product-visible-height": px(Math.ceil(visibleBottom - section.getBoundingClientRect().top + gap)),
        "--heading-travel": px(travel),
        "--title-fold-start": titleFoldStart,
        "--title-fold-end": titleFoldEnd,
        "--heading-lift": px(headingLift),
        "--feature-drop": px(drop),
        "--phone-rise": px(rise),
        "--phone-early-rise": px(earlyRise),
        "--phone-clear-at": clearAt,
        "--divider-rise": px(dividerRise),
        "--divider-growth": (dividerRise + drop) / featureSlot.height,
        "--product-reserve": px(Math.max(0, featureSlot.height + drop - gridBox.height)),
      };
      for (const [key, value] of Object.entries(values)) section.style.setProperty(key, value);

      function movingRuns(group) {
        return group.map((run) => ({
          text: run.text,
          start: run.start,
          direct: run.direct,
          style: {
            "--text-x": px(run.x),
            "--text-y": px(run.y),
            "--text-early-travel": px(run.earlyTravel),
            "--text-dx": px(run.dx),
            "--text-dy": px(run.dy),
            "--text-min-x": px(run.minX),
            "--text-max-x": px(run.maxX),
          },
        }));
      }
      const next = {
        sourceTitle: title,
        sourceSubtitle: subtitle,
        title: movingRuns(titleBoxes.runs),
        subtitle: movingRuns(subtitleBoxes.runs),
      };
      setLayout((previous) => JSON.stringify(previous) === JSON.stringify(next) ? previous : next);
    }

    function schedule() {
      if (!disposed && !pending) pending = window.requestAnimationFrame(measure);
    }

    const observer = new ResizeObserver(schedule);
    observer.observe(heading);
    observer.observe(grid);
    observer.observe(features);
    desktop.addEventListener("change", schedule);
    window.addEventListener("resize", schedule);
    document.fonts?.ready.then(schedule);
    schedule();

    return () => {
      disposed = true;
      window.cancelAnimationFrame(pending);
      observer.disconnect();
      desktop.removeEventListener("change", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [sectionRef, headingRef, gridRef, featuresRef, phoneRef, title, subtitle]);

  return layout?.sourceTitle === title && layout?.sourceSubtitle === subtitle ? layout : null;
}
