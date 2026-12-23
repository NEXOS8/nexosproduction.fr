const curtain = document.querySelector('.contact-curtain');
const stage = curtain.querySelector('.contact-curtain-stage');
const panel = curtain.querySelector('.contact-curtain-panel');
const skipAnimation = curtain.querySelector('.contact-curtain-link');
const content = document.querySelector('#contenu');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let pendingFrame = false;
let previousScroll = window.scrollY;
let settlingUntil = 0;
const scrollQuietTime = 160;

function getTravel() {
  return curtain.offsetHeight - stage.offsetHeight;
}

function updateCurtain() {
  pendingFrame = false;
  if (reducedMotion.matches) return;

  const travel = getTravel();
  const progress = travel > 0 ? Math.max(0, Math.min(1, -curtain.getBoundingClientRect().top / travel)) : 0;
  const fullyRevealed = travel > 0 && (1 - progress) * travel <= 1;
  curtain.style.setProperty('--curtain-reveal', fullyRevealed ? 1 : progress);
  skipAnimation.tabIndex = fullyRevealed ? -1 : 0;
}

function scheduleUpdate() {
  if (pendingFrame || reducedMotion.matches) return;
  pendingFrame = true;
  requestAnimationFrame(updateCurtain);
}

function getRevealPoint() {
  const curtainTop = window.scrollY + curtain.getBoundingClientRect().top;
  return Math.ceil(curtainTop + getTravel());
}

function stopAtRevealPoint() {
  const currentScroll = window.scrollY;
  if (!reducedMotion.matches) {
    const revealPoint = getRevealPoint();
    const now = performance.now();

    // The browser can round the scroll position to a fractional CSS pixel.
    const crossedReveal = previousScroll < revealPoint - 1;
    if (currentScroll < revealPoint - 1) {
      settlingUntil = 0;
    } else if (getTravel() > 0 && (crossedReveal || now < settlingUntil)) {
      if (currentScroll > revealPoint) window.scrollTo(0, revealPoint);
      settlingUntil = currentScroll > revealPoint || crossedReveal
        ? now + scrollQuietTime
        : settlingUntil;
    }
  }

  previousScroll = window.scrollY;
  scheduleUpdate();
}

function revealForm() {
  const revealPoint = getRevealPoint();
  settlingUntil = 0;
  if (window.scrollY < revealPoint) window.scrollTo(0, revealPoint);
  previousScroll = window.scrollY;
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

window.addEventListener('scroll', stopAtRevealPoint, { passive: true });
window.addEventListener('resize', scheduleUpdate);
window.addEventListener('pageshow', scheduleUpdate);
reducedMotion.addEventListener('change', syncMotionPreference);
syncMotionPreference();
if (!reducedMotion.matches && location.hash === '#contenu') revealForm();
