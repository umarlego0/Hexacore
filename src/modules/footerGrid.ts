import { getCurrentTheme, onThemeChange } from './theme';

/**
 * Interactive Dot-Grid Footer Canvas
 * Mouse-reactive HTML5 canvas where dots gently ripple and repel
 * from the pointer while adapting seamlessly to Cream / Obsidian themes.
 */
export function initFooterDotGrid(canvas: HTMLCanvasElement): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return () => {};

  const parent = canvas.parentElement;
  if (!parent) return () => {};

  const spacing = 28;
  const maxRadius = 140;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let dotColor = getCurrentTheme() === 'obsidian' ? '250, 247, 242' : '17, 17, 17';

  const pointer = {
    x: -9999,
    y: -9999,
    active: false,
  };

  let rafId = 0;

  const resize = (): void => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = parent.clientWidth || 1;
    height = parent.clientHeight || 1;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  resize();
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(parent);

  const unsubscribeTheme = onThemeChange((theme) => {
    dotColor = theme === 'obsidian' ? '250, 247, 242' : '17, 17, 17';
  });

  const onPointerMove = (e: PointerEvent): void => {
    const rect = parent.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    pointer.active = true;
  };

  const onPointerLeave = (): void => {
    pointer.active = false;
    pointer.x = -9999;
    pointer.y = -9999;
  };

  parent.addEventListener('pointermove', onPointerMove, { passive: true });
  parent.addEventListener('pointerleave', onPointerLeave);

  const render = (): void => {
    rafId = requestAnimationFrame(render);
    ctx.clearRect(0, 0, width, height);

    const cols = Math.ceil(width / spacing) + 1;
    const rows = Math.ceil(height / spacing) + 1;

    for (let r = 0; r < rows; r++) {
      const baseY = r * spacing + 14;
      for (let c = 0; c < cols; c++) {
        const baseX = c * spacing + 14;
        let x = baseX;
        let y = baseY;
        let radius = 1.25;
        let alpha = 0.16;

        if (pointer.active) {
          const dx = baseX - pointer.x;
          const dy = baseY - pointer.y;
          const dist = Math.hypot(dx, dy);

          if (dist < maxRadius && dist > 0.001) {
            const force = (1 - dist / maxRadius);
            const push = force * force * 16;
            x += (dx / dist) * push;
            y += (dy / dist) * push;
            radius = 1.25 + force * 1.4;
            alpha = 0.16 + force * 0.34;
          }
        }

        ctx.fillStyle = `rgba(${dotColor}, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  rafId = requestAnimationFrame(render);

  return () => {
    cancelAnimationFrame(rafId);
    resizeObserver.disconnect();
    unsubscribeTheme();
    parent.removeEventListener('pointermove', onPointerMove);
    parent.removeEventListener('pointerleave', onPointerLeave);
  };
}
