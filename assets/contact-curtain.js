const curtain = document.querySelector('.contact-curtain');
const stage = curtain.querySelector('.contact-curtain-stage');
const panel = curtain.querySelector('.contact-curtain-panel');
const skipAnimation = curtain.querySelector('.contact-curtain-link');
const content = document.querySelector('#contenu');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let pendingFrame = false;

function getTravel() {
  return curtain.offsetHeight - stage.offsetHeight;
}

function updateCurtain() {
  pendingFrame = false;
  if (reducedMotion.matches) return;

  const travel = getTravel();
  const progress = travel > 0 ? Math.max(0, Math.min(1, -curtain.getBoundingClientRect().top / travel)) : 0;
  curtain.style.setProperty('--curtain-reveal', progress);
  skipAnimation.tabIndex = progress === 1 ? -1 : 0;
}

function scheduleUpdate() {
  if (pendingFrame || reducedMotion.matches) return;
  pendingFrame = true;
  requestAnimationFrame(updateCurtain);
}

function revealForm() {
  const remaining = getTravel() + curtain.getBoundingClientRect().top;
  if (remaining > 0) window.scrollBy(0, Math.ceil(remaining + 0.5));
  updateCurtain();
}

function syncMotionPreference() {
  curtain.classList.toggle('is-animated', !reducedMotion.matches);
  if (reducedMotion.matches) {
    curtain.style.removeProperty('--curtain-reveal');
    skipAnimation.tabIndex = 0;
  } else {
    updateCurtain();
  }
}

for (const link of [skipAnimation, document.querySelector('.skip-link')]) {
  link.addEventListener('click', event => {
    if (reducedMotion.matches) return;
    event.preventDefault();
    revealForm();
    content.focus({ preventScroll: true });
  });
}

stage.addEventListener('focusin', event => {
  if (!reducedMotion.matches && !panel.contains(event.target)) revealForm();
});

window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', scheduleUpdate);
window.addEventListener('pageshow', scheduleUpdate);
reducedMotion.addEventListener('change', syncMotionPreference);
syncMotionPreference();
if (!reducedMotion.matches && location.hash === '#contenu') revealForm();
