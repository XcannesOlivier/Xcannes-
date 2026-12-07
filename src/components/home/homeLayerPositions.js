// Sticky layers report their viewport position, so add their normal-flow heights to find their starts.
export function* homeLayerPositions(content) {
  let top = window.scrollY + content.getBoundingClientRect().top + parseFloat(getComputedStyle(content).paddingTop);

  for (const layer of content.children) {
    const style = getComputedStyle(layer);
    const bounds = layer.getBoundingClientRect();
    top += parseFloat(style.marginTop);
    yield { layer, bounds, top };
    top += bounds.height + parseFloat(style.marginBottom);
  }
}

export function getHomeLayerTop(target) {
  for (const { layer, top } of homeLayerPositions(target.parentElement)) {
    if (layer === target) return top;
  }
}
