// Shared: pause button and a canvas loop that stops when paused, hidden or off screen.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const Motion = { on: !calm, subs: [] };
function setMotion(on) {
  Motion.on = on;
  document.documentElement.classList.toggle('still', !on);
  document.querySelectorAll('.pause').forEach(b => { b.textContent = on ? 'Pause motion' : 'Play motion'; });
  Motion.subs.forEach(f => f());
}
document.querySelectorAll('.pause').forEach(b => b.addEventListener('click', () => setMotion(!Motion.on)));
function stage(canvas, { size, draw }) {
  const g = canvas.getContext('2d');
  let w = 0, h = 0, raf = 0, last = 0, t = 0, seen = true;
  function fit() {
    const r = canvas.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
    if (!r.width || (r.width === w && r.height === h)) return;
    w = r.width; h = r.height;
    canvas.width = w * d; canvas.height = h * d;
    g.setTransform(d, 0, 0, d, 0, 0);
    size(w, h); draw(g, w, h, t, 0);
  }
  function tick(now) {
    const dt = Math.min((now - last) / 1000, .04); last = now; t += dt;
    draw(g, w, h, t, dt);
    raf = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(raf);
    if (Motion.on && seen && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(tick); }
    else if (w) draw(g, w, h, t, 0);
  }
  new ResizeObserver(fit).observe(canvas);
  new IntersectionObserver(e => { seen = e[0].isIntersecting; sync(); }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
  Motion.subs.push(sync); fit(); sync();
}
if (calm) setMotion(false);
