// Move the three planes at different speeds, without following touch scroll.
(() => {
  const stack = document.querySelector('.blend-space');
  if (!stack) return;
  const motion = matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)');
  let frame, x = 0, y = 0;
  function render() {
    frame = 0;
    stack.style.setProperty('--mx', x);
    stack.style.setProperty('--my', y);
  }
  function reset() {
    cancelAnimationFrame(frame);
    x = y = 0;
    render();
  }
  stack.addEventListener('pointermove', event => {
    if (!motion.matches || event.pointerType === 'touch') return;
    const bounds = stack.getBoundingClientRect();
    x = (event.clientX - bounds.left) / bounds.width * 2 - 1;
    y = (event.clientY - bounds.top) / bounds.height * 2 - 1;
    if (!frame) frame = requestAnimationFrame(render);
  });
  stack.addEventListener('pointerleave', reset);
  stack.addEventListener('pointercancel', reset);
  motion.addEventListener('change', reset);
})();
