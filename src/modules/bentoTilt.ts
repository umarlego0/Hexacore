/**
 * Interactive Capabilities Bento Grid Module
 * - Mouse-tracking 3D perspective tilt + soft inner spotlight
 * - Wireframe ↔ Solid toggle pill for the 3D Assets card
 * - Mini live cursor-reactive button sandbox for the Websites card
 */

export function initBentoInteractions(): () => void {
  const cleanups: Array<() => void> = [];
  const cards = document.querySelectorAll<HTMLElement>('[data-tilt-card]');

  cards.forEach((card) => {
    const onPointerMove = (e: PointerEvent): void => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const px = x / Math.max(rect.width, 1);
      const py = y / Math.max(rect.height, 1);

      const rotateY = (px - 0.5) * 7;
      const rotateX = (0.5 - py) * 7;

      card.style.setProperty('--spot-x', `${x.toFixed(1)}px`);
      card.style.setProperty('--spot-y', `${y.toFixed(1)}px`);
      card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-2px)`;
    };

    const onPointerLeave = (): void => {
      card.style.transform = '';
    };

    card.addEventListener('pointermove', onPointerMove);
    card.addEventListener('pointerleave', onPointerLeave);
    cleanups.push(() => {
      card.removeEventListener('pointermove', onPointerMove);
      card.removeEventListener('pointerleave', onPointerLeave);
    });
  });

  // Wireframe ↔ Solid toggle on 3D Game Assets bento card
  const previewBox = document.getElementById('asset-preview-box');
  const modeReadout = document.getElementById('mesh-mode-readout');
  const toggleBtns = document.querySelectorAll<HTMLButtonElement>(
    '[data-mesh-mode]'
  );

  toggleBtns.forEach((btn) => {
    const handleClick = (): void => {
      const mode = btn.getAttribute('data-mesh-mode') ?? 'solid';
      toggleBtns.forEach((b) =>
        b.classList.toggle('active', b === btn)
      );
      if (previewBox) {
        previewBox.setAttribute('data-mode', mode);
      }
      if (modeReadout) {
        modeReadout.textContent =
          mode === 'wireframe'
            ? 'MODE: WIREFRAME · TOPOLOGY'
            : 'MODE: SOLID · PBR READY';
      }
    };

    btn.addEventListener('click', handleClick);
    cleanups.push(() => btn.removeEventListener('click', handleClick));
  });

  // Interactive cursor-reactive button sandbox inside Card 4
  const sandbox = document.getElementById('web-sandbox');
  const sandboxBtn = document.getElementById('web-sandbox-btn');
  const sandboxStatus = document.getElementById('web-sandbox-status');

  if (sandbox && sandboxBtn && sandboxStatus) {
    const onMove = (e: PointerEvent): void => {
      const rect = sandbox.getBoundingClientRect();
      const relX = ((e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5) * 26;
      const relY = ((e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5) * 18;
      sandboxBtn.style.transform = `translate3d(${relX.toFixed(1)}px, ${relY.toFixed(1)}px, 0)`;
      sandboxStatus.textContent = `VEC ${relX.toFixed(0)}, ${relY.toFixed(0)}`;
    };

    const onLeave = (): void => {
      sandboxBtn.style.transform = '';
      sandboxStatus.textContent = 'LIVE SANDBOX';
    };

    sandbox.addEventListener('pointermove', onMove);
    sandbox.addEventListener('pointerleave', onLeave);
    cleanups.push(() => {
      sandbox.removeEventListener('pointermove', onMove);
      sandbox.removeEventListener('pointerleave', onLeave);
    });
  }

  return () => {
    cleanups.forEach((fn) => fn());
  };
}
