/**
 * Custom Magnetic Cursor (Desktop Only)
 * - Uses `mix-blend-mode: difference` on ring/dot so it NEVER disappears on dark or light surfaces
 * - Expands into crisp, high-contrast monospace pills via [data-cursor="LABEL"]
 * - Supports contextual states:
 *   - Default: minimal hollow ring + center dot
 *   - Hero 3D Logo: `DRAG 360°` (switches to `DRAGGING` while held)
 *   - Portfolio Cards: `INSPECT ↗`
 *   - Capabilities Bento Cards: square technical crosshair/focus frame (`data-cursor-mode="crosshair"`)
 *   - Links & Buttons: crisp magnetic dot snap
 *   - Copy Buttons: `COPY` (flashes `COPIED ✓` on click)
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
  let isHoldingHero = false;
  let copyFlashUntil = 0;
  let copyFlashTimer = 0;
  let activeMagnetEl: HTMLElement | null = null;
  let rafId = 0;

  const isOnDarkSurface = (target: HTMLElement | null): boolean => {
    if (!target) return false;
    const isObsidian =
      document.documentElement.getAttribute('data-theme') === 'obsidian';

    if (target.closest('.btn-inverted')) {
      return isObsidian; // inverted button is light in cream, dark in obsidian
    }
    if (target.closest('.footer-cta-card') || target.closest('.btn-primary')) {
      return !isObsidian; // dark in cream mode, light in obsidian mode
    }
    return isObsidian;
  };

  const setRingState = (
    label: string | null,
    mode: 'default' | 'crosshair' | 'interactive',
    onDark: boolean,
    dragging: boolean
  ): void => {
    ring.classList.toggle('is-inverted', onDark);
    ring.classList.toggle('is-crosshair', mode === 'crosshair' && !label);
    ring.classList.toggle('is-interactive', mode === 'interactive' && !label);
    ring.classList.toggle('is-dragging', dragging);
    dot.classList.toggle('is-interactive', mode === 'interactive' && !label);
    dot.classList.toggle('is-crosshair', mode === 'crosshair' && !label);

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

  const evaluateTarget = (target: HTMLElement | null): void => {
    if (!target) {
      setRingState(null, 'default', isOnDarkSurface(null), false);
      resetMagnet();
      return;
    }

    const onDark = isOnDarkSurface(target);

    // Override label while flashing COPIED ✓
    if (performance.now() < copyFlashUntil) {
      setRingState('COPIED ✓', 'default', onDark, false);
      return;
    }

    const labeled = target.closest<HTMLElement>('[data-cursor]');
    let label = labeled?.getAttribute('data-cursor') ?? null;

    if (isHoldingHero && target.closest('.hero-canvas-layer')) {
      label = 'DRAGGING';
    }

    const inCrosshair = Boolean(target.closest('[data-cursor-mode="crosshair"]'));
    const isInteractive = Boolean(target.closest('a, button, [role="button"]'));

    let mode: 'default' | 'crosshair' | 'interactive' = 'default';
    if (!label) {
      if (isInteractive) {
        mode = 'interactive';
      } else if (inCrosshair) {
        mode = 'crosshair';
      }
    }

    setRingState(label, mode, onDark, isHoldingHero && label === 'DRAGGING');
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
    evaluateTarget(target);

    // Magnetic button pull
    const magnet = target?.closest<HTMLElement>('[data-magnetic]') ?? null;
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

  const onPointerDown = (e: PointerEvent): void => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('.hero-canvas-layer') && !target.closest('button, a')) {
      isHoldingHero = true;
      evaluateTarget(target);
    }
  };

  const onPointerUp = (): void => {
    if (isHoldingHero) {
      isHoldingHero = false;
      refreshHoverState();
    }
  };

  const onPointerLeave = (): void => {
    visible = false;
    isHoldingHero = false;
    ring.classList.remove('visible');
    dot.classList.remove('visible');
    setRingState(null, 'default', false, false);
    resetMagnet();
  };

  const refreshHoverState = (): void => {
    if (!visible) return;
    const el = document.elementFromPoint(mouseX, mouseY) as HTMLElement | null;
    evaluateTarget(el);
    if (!el?.closest('[data-magnetic]')) {
      resetMagnet();
    }
  };

  const onClick = (e: MouseEvent): void => {
    const target = e.target as HTMLElement | null;
    if (target?.closest('[data-copy-value]')) {
      copyFlashUntil = performance.now() + 1200;
      setRingState('COPIED ✓', 'default', isOnDarkSurface(target), false);
      window.clearTimeout(copyFlashTimer);
      copyFlashTimer = window.setTimeout(() => {
        copyFlashUntil = 0;
        refreshHoverState();
      }, 1220);
      return;
    }

    resetMagnet();
    window.setTimeout(refreshHoverState, 40);
  };

  const onKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape') {
      resetMagnet();
      window.setTimeout(refreshHoverState, 40);
    }
  };

  const tick = (): void => {
    const lerp = isHoldingHero ? 0.28 : 0.16;
    ringX += (targetX - ringX) * lerp;
    ringY += (targetY - ringY) * lerp;

    ring.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0) translate(-50%, -50%)`;
    dot.style.transform = `translate3d(${mouseX.toFixed(2)}px, ${mouseY.toFixed(2)}px, 0) translate(-50%, -50%)`;

    rafId = requestAnimationFrame(tick);
  };

  window.addEventListener('pointermove', onPointerMove, { passive: true });
  document.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  document.addEventListener('pointerleave', onPointerLeave);
  window.addEventListener('scroll', refreshHoverState, { passive: true });
  document.addEventListener('click', onClick);
  document.addEventListener('keydown', onKeyDown);
  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    window.clearTimeout(copyFlashTimer);
    window.removeEventListener('pointermove', onPointerMove);
    document.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    document.removeEventListener('pointerleave', onPointerLeave);
    window.removeEventListener('scroll', refreshHoverState);
    document.removeEventListener('click', onClick);
    document.removeEventListener('keydown', onKeyDown);
    resetMagnet();
    document.body.classList.remove('custom-cursor-active');
    ring.remove();
    dot.remove();
  };
}
