(() => {
  const stack = document.querySelector('.blend-space');
  if (!stack) return;
  const motion = matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)');
  let frame = 0, previous = 0, x = 0, y = 0, goalX = 0, goalY = 0;
  function render(time) {
    const elapsed = previous ? Math.min(48, time - previous) : 16;
    previous = time;
    const ease = 1 - Math.exp(-elapsed / 145);
    x += (goalX - x) * ease;
    y += (goalY - y) * ease;
    const done = Math.abs(goalX - x) + Math.abs(goalY - y) < .001;
    if (done) { x = goalX; y = goalY; previous = 0; }
    stack.style.setProperty('--mx', x.toFixed(4));
    stack.style.setProperty('--my', y.toFixed(4));
    frame = done ? 0 : requestAnimationFrame(render);
  }
  function aim(a, b) {
    goalX = a;
    goalY = b;
    if (!frame) frame = requestAnimationFrame(render);
  }
  stack.addEventListener('pointermove', event => {
    if (!motion.matches || event.pointerType === 'touch') return;
    const rect = stack.getBoundingClientRect();
    aim((event.clientX - rect.left) / rect.width * 2 - 1,
        (event.clientY - rect.top) / rect.height * 2 - 1);
  }, {passive:true});
  const reset = () => aim(0, 0);
  stack.addEventListener('pointerleave', reset);
  stack.addEventListener('pointercancel', reset);
  motion.addEventListener('change', reset);
})();
