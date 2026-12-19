const items = [...document.querySelectorAll('.situation-cards li')];
const motion = matchMedia('(prefers-reduced-motion: no-preference)');
let frame = 0;

function updateZoom() {
  frame = 0;
  const center = document.documentElement.clientHeight / 2;
  const range = Math.min(center * .8, 260);
  const scales = items.map(item => {
    // Measure the list item so the card's transform cannot affect its own zoom.
    const { top, height } = item.getBoundingClientRect();
    const distance = Math.abs(top + height / 2 - center);
    const progress = Math.max(0, 1 - distance / range);
    const focus = progress * progress * (3 - 2 * progress);
    return .96 + focus * .095;
  });

  items.forEach((item, index) => {
    item.firstElementChild.style.setProperty('--situation-zoom', scales[index].toFixed(4));
  });
}

function requestUpdate() {
  if (motion.matches && !frame) frame = requestAnimationFrame(updateZoom);
}

window.addEventListener('scroll', requestUpdate, { passive: true });
window.addEventListener('resize', requestUpdate);
motion.addEventListener('change', requestUpdate);
document.fonts.ready.then(requestUpdate);
requestUpdate();
