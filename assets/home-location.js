const line = document.querySelector('.home-location');
const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

if (line && !motion.matches && !document.hidden) {
  const overlay = line.querySelector('.home-location-animation');
  const finalCopy = line.querySelector('.home-location-copy').textContent.trim();
  const places = [
    { name: 'À Lyon', duration: 660 },
    { name: 'à Paris', duration: 555 },
    { name: 'à Bordeaux', duration: 485 },
    { name: 'à Marseille', duration: 415 },
    { name: 'à Pau', duration: 350 },
    { name: 'à Bayonne', duration: 305 },
    { name: 'à Dijon', duration: 270 },
    { name: 'à Caen', duration: 240 },
    { name: 'à Baigts-de-Béarn', duration: 220 },
  ];
  const totalDuration = 4000;
  const frames = [];
  let time = 0;

  function addFrame(text, hold) {
    frames.push({ text, time });
    time += hold;
  }

  for (const { name, duration } of places) {
    const letters = Array.from(name);
    const steps = letters.length - 1;
    for (let count = 1; count <= steps; count++) {
      addFrame(letters.slice(0, count).join(''), duration * 0.4 / steps);
    }
    addFrame(name, duration * 0.36);
    for (let count = steps; count > 0; count--) {
      addFrame(letters.slice(0, count).join(''), duration * 0.2 / steps);
    }
    addFrame('', duration * 0.04);
  }

  const finalLetters = Array.from(finalCopy);
  const finalDuration = totalDuration - time;
  for (let count = 1; count < finalLetters.length; count++) {
    addFrame(finalLetters.slice(0, count).join(''), finalDuration * 0.68 / (finalLetters.length - 1));
  }
  addFrame(finalCopy, finalDuration * 0.32);

  let frame = 0;
  let request = 0;
  const started = performance.now();

  function finish() {
    cancelAnimationFrame(request);
    line.classList.remove('is-typing');
    overlay.textContent = '';
    document.removeEventListener('visibilitychange', finish);
    motion.removeEventListener('change', finish);
  }

  function render(now) {
    const elapsed = now - started;
    if (elapsed >= totalDuration) {
      finish();
      return;
    }
    while (frame + 1 < frames.length && frames[frame + 1].time <= elapsed) frame++;
    if (overlay.textContent !== frames[frame].text) overlay.textContent = frames[frame].text;
    request = requestAnimationFrame(render);
  }

  document.addEventListener('visibilitychange', finish);
  motion.addEventListener('change', finish);
  line.classList.add('is-typing');
  render(started);
}
