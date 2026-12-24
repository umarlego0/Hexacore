/**
 * Custom Magnetic Cursor (Desktop Only)
 * Smooth trailing ring that snaps subtly toward interactive elements
 * and expands into contextual monospace pills via [data-cursor="LABEL"].
 */

export function initMagneticCursor(): () => void {
  const finePointerQuery = window.matchMedia(
    '(hover: hover) and (pointer: fine)'
  );
  if (!finePointerQuery.matches) {
    return () => {};
  }

  const ring = document.createElement('div');
  ring.className = 'cursor-ring';
  ring.setAttribute('aria-hidden', 'true');

  const dot = document.createElement('div');
  dot.className = 'cursor-dot';
  dot.setAttribute('aria-hidden', 'true');

  document.body.appendChild(ring);
  document.body.appendChild(dot);
  document.body.classList.add('custom-cursor-active');

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;
  let targetX = mouseX;
  let targetY = mouseY;
  let visible = false;
  let expanded = false;
  let activeMagnetEl: HTMLElement | null = null;
  let rafId = 0;

  const setRingLabel = (label: string | null): void => {
    if (label && label.trim().length > 0) {
      if (!expanded || ring.textContent !== label) {
        ring.textContent = label;
        ring.classList.add('expanded');
        dot.classList.add('hidden');
        expanded = true;
      }
    } else if (expanded) {
      ring.textContent = '';
      ring.classList.remove('expanded');
      dot.classList.remove('hidden');
      expanded = false;
    }
  };

  const resetMagnet = (): void => {
    if (activeMagnetEl) {
      activeMagnetEl.style.transform = '';
      activeMagnetEl = null;
    }
  };

  const onPointerMove = (e: PointerEvent): void => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    targetX = mouseX;
    targetY = mouseY;

    if (!visible) {
      visible = true;
      ring.classList.add('visible');
      dot.classList.add('visible');
      ringX = mouseX;
      ringY = mouseY;
    }

    const target = e.target as HTMLElement | null;
    if (!target) {
      setRingLabel(null);
      resetMagnet();
      return;
    }

    // Contextual pill label lookup
    const labeled = target.closest<HTMLElement>('[data-cursor]');
    const label = labeled?.getAttribute('data-cursor') ?? null;
    setRingLabel(label);

    // Magnetic button pull
    const magnet = target.closest<HTMLElement>('[data-magnetic]');
    if (magnet) {
      if (activeMagnetEl && activeMagnetEl !== magnet) {
        activeMagnetEl.style.transform = '';
      }
      activeMagnetEl = magnet;
      const rect = magnet.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = (mouseX - centerX) * 0.22;
      const dy = (mouseY - centerY) * 0.22;
      magnet.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
      targetX = centerX + dx * 0.35;
      targetY = centerY + dy * 0.35;
    } else {
      resetMagnet();
    }
  };

  const onPointerLeave = (): void => {
    visible = false;
    ring.classList.remove('visible');
    dot.classList.remove('visible');
    setRingLabel(null);
    resetMagnet();
  };

  const refreshHoverState = (): void => {
    if (!visible) return;
    const el = document.elementFromPoint(mouseX, mouseY) as HTMLElement | null;
    const labeled = el?.closest<HTMLElement>('[data-cursor]');
    setRingLabel(labeled?.getAttribute('data-cursor') ?? null);
    if (!el?.closest('[data-magnetic]')) {
      resetMagnet();
    }
  };

  const onInteractionReset = (): void => {
    setRingLabel(null);
    resetMagnet();
    window.setTimeout(refreshHoverState, 40);
  };

  const onKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape') {
      onInteractionReset();
    }
  };

  const tick = (): void => {
    const lerp = 0.16;
    ringX += (targetX - ringX) * lerp;
    ringY += (targetY - ringY) * lerp;

    if (expanded) {
      ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0) translate(-50%, -50%)`;
    } else {
      ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0)`;
    }
    dot.style.transform = `translate3d(${mouseX.toFixed(2)}px, ${mouseY.toFixed(2)}px, 0)`;

    rafId = requestAnimationFrame(tick);
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('pointerleave', onPointerLeave);
  window.addEventListener('scroll', refreshHoverState, { passive: true });
  document.addEventListener('click', onInteractionReset);
  document.addEventListener('keydown', onKeyDown);
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerleave', onPointerLeave);
    window.removeEventListener('scroll', refreshHoverState);
    document.removeEventListener('click', onInteractionReset);
    document.removeEventListener('keydown', onKeyDown);
    resetMagnet();
    document.body.classList.remove('custom-cursor-active');
    ring.remove();
    dot.remove();
  };
}
