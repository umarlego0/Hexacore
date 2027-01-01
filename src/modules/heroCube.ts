import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { HERO_CUBE_CONFIG } from '../data/siteData';
import { getCurrentTheme, onThemeChange, type ThemeMode } from './theme';

export interface HeroCubeOptions {
  canvas: HTMLCanvasElement;
  loaderEl?: HTMLElement | null;
  touchPillBtn?: HTMLButtonElement | null;
  touchExitBtn?: HTMLButtonElement | null;
  touchBarEl?: HTMLElement | null;
  telemetryCoordsEl?: HTMLElement | null;
  telemetryFpsEl?: HTMLElement | null;
  onModelReady?: () => void;
}

/**
 * Lightweight Centered 3D GLB Logo Stage
 * - Renders ONLY the real `/logo.glb` model once loaded (no fallback cube)
 * - Studio PBR lighting rig + RoomEnvironment reflections + ACES tone mapping
 * - Continuous idle rotation with 360° drag inertia/damping
 * - Touch-safe mobile dragging: vertical swipes always scroll the page natively
 * - Mouse parallax gently tilts logo & shifts rim light
 * - Scroll-linked scale & rotation depth
 */
export function initHeroCube(options: HeroCubeOptions): () => void {
  const {
    canvas,
    loaderEl,
    touchPillBtn,
    touchExitBtn,
    touchBarEl,
    telemetryCoordsEl,
    telemetryFpsEl,
    onModelReady,
  } = options;

  let readyNotified = false;
  const notifyReady = (): void => {
    if (readyNotified) return;
    readyNotified = true;
    onModelReady?.();
  };

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    if (loaderEl) loaderEl.classList.add('hidden');
    notifyReady();
    return () => {};
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure =
    getCurrentTheme() === 'obsidian' ? 1.1 : 1.0;

  const scene = new THREE.Scene();

  // Lightweight procedural studio environment for subtle metallic bevel reflections
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envRenderTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRenderTarget.texture;
  pmremGenerator.dispose();

  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(0, 0, 6.5);

  // Balanced, moody studio lighting rig with 3/4 angled key & rim contrast
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.35);
  scene.add(ambientLight);

  const hemiLight = new THREE.HemisphereLight(0xf8f6f2, 0x3b3834, 0.45);
  hemiLight.position.set(0, 8, 0);
  scene.add(hemiLight);

  // 3/4 angled high front-right key light to carve crisp bevel highlights & shadows
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.5);
  keyLight.position.set(6.5, 5.5, 3.2);
  scene.add(keyLight);

  // Soft opposite-side fill kept restrained so shadow planes stay rich
  const fillLight = new THREE.DirectionalLight(0xf0ece6, 0.42);
  fillLight.position.set(-5.5, 1.2, 2.5);
  scene.add(fillLight);

  // Back/opposite rim light for clean silhouette separation
  const rimLight = new THREE.DirectionalLight(0xffffff, 1.0);
  rimLight.position.set(-5.5, 3.8, -5.2);
  scene.add(rimLight);

  // Group hierarchy: scrollGroup -> parallaxGroup -> spinGroup
  const scrollGroup = new THREE.Group();
  const parallaxGroup = new THREE.Group();
  const spinGroup = new THREE.Group();
  scrollGroup.add(parallaxGroup);
  parallaxGroup.add(spinGroup);
  scene.add(scrollGroup);

  // Track loaded custom GLB model so we can fade in, theme-sync, and dispose cleanly
  let glbRoot: THREE.Object3D | null = null;
  let glbMaterials: THREE.MeshStandardMaterial[] = [];
  let glbLoaded = false;
  let revealProgress = 0;

  const syncGlbTheme = (theme: ThemeMode): void => {
    const isObsidian = theme === 'obsidian';
    renderer.toneMappingExposure = isObsidian ? 1.1 : 1.0;
    hemiLight.groundColor.setHex(isObsidian ? 0x262421 : 0x5c574f);
    ambientLight.intensity = isObsidian ? 0.4 : 0.35;

    for (const mat of glbMaterials) {
      if (!mat.map) {
        mat.color.setHex(isObsidian ? 0xfaf7f2 : 0x1a1a1d);
        mat.roughness = isObsidian ? 0.3 : 0.36;
        mat.metalness = isObsidian ? 0.25 : 0.2;
      }
      mat.envMapIntensity = isObsidian ? 0.65 : 0.55;
      mat.needsUpdate = true;
    }
  };

  // Start hidden until GLB loads
  canvas.style.opacity = '0';
  canvas.style.transition = 'opacity 0.55s ease';

  if (HERO_CUBE_CONFIG.customGlbUrl) {
    const gltfLoader = new GLTFLoader();
    gltfLoader.setMeshoptDecoder(MeshoptDecoder);
    gltfLoader.load(
      HERO_CUBE_CONFIG.customGlbUrl,
      (gltf) => {
        const model = gltf.scene;

        // Compute bounds, center at origin, and scale uniformly to hero stage
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxDim = Math.max(size.x, size.y, size.z, 0.001);
        const targetSize = 2.2; // 20% smaller than 2.75 for better hero breathing room
        const scaleFactor = targetSize / maxDim;

        model.scale.setScalar(scaleFactor);
        model.position.sub(center.multiplyScalar(scaleFactor));

        // Collect PBR materials for lighting/theme adaptation
        model.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const mesh = child as THREE.Mesh;
            const mats = Array.isArray(mesh.material)
              ? mesh.material
              : [mesh.material];
            for (const m of mats) {
              if (m instanceof THREE.MeshStandardMaterial) {
                glbMaterials.push(m);
              }
            }
          }
        });

        syncGlbTheme(getCurrentTheme());

        spinGroup.add(model);
        glbRoot = model;
        glbLoaded = true;
        revealProgress = 0.86;

        // Smooth reveal and hide loader
        canvas.style.opacity = '1';
        if (loaderEl) loaderEl.classList.add('hidden');
        notifyReady();
      },
      undefined,
      (error) => {
        console.warn('Failed to load GLB hero logo.', error);
        if (loaderEl) loaderEl.textContent = '3D MODEL UNAVAILABLE';
        notifyReady();
      }
    );
  } else {
    if (loaderEl) loaderEl.classList.add('hidden');
    notifyReady();
  }

  // Initial isometric resting angle
  spinGroup.rotation.set(0.32, -0.52, 0);

  // Resize handler
  const resize = (): void => {
    const parent = canvas.parentElement;
    if (!parent) return;
    const width = parent.clientWidth || 1;
    const height = parent.clientHeight || 1;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const baseDist = width < 480 ? 8.6 : width < 820 ? 7.4 : 6.4;
    camera.position.z = baseDist;
    camera.updateProjectionMatrix();
  };
  resize();

  const resizeObserver = new ResizeObserver(resize);
  if (canvas.parentElement) {
    resizeObserver.observe(canvas.parentElement);
  }

  // Theme reactivity
  const unsubscribeTheme = onThemeChange((theme) => {
    syncGlbTheme(theme);
  });

  // Interaction state
  // Desktop: immediate drag-to-spin + hover tilt
  // Mobile/Touch: locked for scrolling by default; "Tap to interact" unlocks full 360° touch spin
  const canvasLayer = canvas.parentElement;
  let isTouchInteractActive = false;
  let isDragging = false;
  let activePointerId: number | null = null;
  let activePointerType = 'mouse';
  let tapStartX = 0;
  let tapStartY = 0;
  let tapMoved = false;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let velX = 0;
  let velY = 0;
  let parallaxTargetX = 0;
  let parallaxTargetY = 0;
  let parallaxX = 0;
  let parallaxY = 0;
  let scrollProgress = 0;
  let smoothScroll = 0;

  const setTouchInteract = (active: boolean): void => {
    isTouchInteractActive = active;
    canvas.classList.toggle('touch-interact-active', active);
    canvasLayer?.classList.toggle('touch-interact-active', active);
    touchBarEl?.classList.toggle('active', active);
    if (!active) {
      isDragging = false;
      activePointerId = null;
    }
  };

  const onTouchPillClick = (e: Event): void => {
    e.stopPropagation();
    setTouchInteract(true);
  };

  const onTouchExitClick = (e: Event): void => {
    e.stopPropagation();
    setTouchInteract(false);
  };

  const onDocumentPointerDown = (e: PointerEvent): void => {
    if (!isTouchInteractActive || e.pointerType !== 'touch') return;
    const target = e.target as Node | null;
    if (canvasLayer && target && !canvasLayer.contains(target)) {
      setTouchInteract(false);
    }
  };

  const onPointerDown = (e: PointerEvent): void => {
    if (!glbLoaded) return;
    activePointerId = e.pointerId;
    activePointerType = e.pointerType;
    tapStartX = e.clientX;
    tapStartY = e.clientY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    tapMoved = false;

    if (e.pointerType === 'touch') {
      if (isTouchInteractActive) {
        // Unlocked: full unrestricted 360° touch drag
        isDragging = true;
        canvas.setPointerCapture(e.pointerId);
      } else {
        // Locked: let browser scroll freely; detect quick tap to unlock
        isDragging = false;
      }
    } else {
      // Desktop mouse/pen: immediate drag-to-spin (unchanged)
      isDragging = true;
      canvas.setPointerCapture(e.pointerId);
    }
  };

  const onPointerMove = (e: PointerEvent): void => {
    if (e.pointerType !== 'touch') {
      parallaxTargetX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      parallaxTargetY = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
    }

    if (activePointerId !== e.pointerId) return;

    if (activePointerType === 'touch' && !isTouchInteractActive) {
      if (
        Math.abs(e.clientX - tapStartX) > 10 ||
        Math.abs(e.clientY - tapStartY) > 10
      ) {
        tapMoved = true;
      }
      return;
    }

    if (!isDragging) return;

    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;

    const sensitivity = activePointerType === 'touch' ? 0.01 : 0.0085;
    velY = dx * sensitivity;
    velX = dy * sensitivity;
    spinGroup.rotation.y += velY;
    spinGroup.rotation.x += velX;
  };

  const onPointerUp = (e: PointerEvent): void => {
    if (activePointerId !== e.pointerId) return;

    // Quick tap on locked 3D logo unlocks interactive mode on mobile
    if (activePointerType === 'touch' && !isTouchInteractActive && !tapMoved) {
      setTouchInteract(true);
    }

    isDragging = false;
    activePointerId = null;
    if (canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
  };

  const onScroll = (): void => {
    const heroH = Math.max(window.innerHeight, 1);
    scrollProgress = Math.min(Math.max(window.scrollY / heroH, 0), 1.4);
  };

  touchPillBtn?.addEventListener('click', onTouchPillClick);
  touchExitBtn?.addEventListener('click', onTouchExitClick);
  document.addEventListener('pointerdown', onDocumentPointerDown);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp);
  window.addEventListener('pointercancel', onPointerUp);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Telemetry FPS tracking
  let frames = 0;
  let lastFpsSample = performance.now();
  let lastTime = performance.now();
  let lastTelemetryUpdate = 0;
  let rafId = 0;

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const animate = (now: number): void => {
    rafId = requestAnimationFrame(animate);

    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    if (glbLoaded) {
      // Smooth scale-in reveal on first load
      if (revealProgress < 1) {
        revealProgress = Math.min(1, revealProgress + dt * 2.2);
      }

      // Inertia & smooth idle spin
      if (!isDragging) {
        spinGroup.rotation.y += velY;
        spinGroup.rotation.x += velX;
        velY *= 0.93;
        velX *= 0.93;

        if (!prefersReducedMotion) {
          spinGroup.rotation.y += 0.34 * dt;
          spinGroup.rotation.x += Math.sin(now * 0.00055) * 0.08 * dt;
        }
      }

      // Mouse parallax smoothing
      parallaxX += (parallaxTargetX - parallaxX) * 0.06;
      parallaxY += (parallaxTargetY - parallaxY) * 0.06;

      parallaxGroup.rotation.y = parallaxX * 0.24;
      parallaxGroup.rotation.x = parallaxY * 0.16;

      // Shift rim light subtly with cursor while preserving angled separation
      rimLight.position.x = -5.5 + parallaxX * 3.0;
      rimLight.position.y = 3.8 - parallaxY * 2.0;

      // Scroll-linked depth: scale & rotate away cleanly
      smoothScroll += (scrollProgress - smoothScroll) * 0.1;
      const scale = Math.max(0.55, 1 - smoothScroll * 0.38) * revealProgress;
      scrollGroup.scale.setScalar(scale);
      scrollGroup.position.y = smoothScroll * 0.65;
      scrollGroup.rotation.y = smoothScroll * 0.85;

      if (!prefersReducedMotion) {
        parallaxGroup.position.y = Math.sin(now * 0.0014) * 0.08;
      }

      renderer.render(scene, camera);
    }

    // Lightweight throttled telemetry updates
    frames += 1;
    if (telemetryFpsEl && now - lastFpsSample >= 600) {
      const fps = Math.round((frames * 1000) / (now - lastFpsSample));
      telemetryFpsEl.textContent = `${Math.min(Math.max(fps, 1), 144)} FPS`;
      frames = 0;
      lastFpsSample = now;
    }

    if (telemetryCoordsEl && now - lastTelemetryUpdate >= 80) {
      const rx =
        (((spinGroup.rotation.x % (Math.PI * 2)) + Math.PI * 2) %
          (Math.PI * 2)) /
        Math.PI;
      const ry =
        (((spinGroup.rotation.y % (Math.PI * 2)) + Math.PI * 2) %
          (Math.PI * 2)) /
        Math.PI;
      telemetryCoordsEl.textContent = `X: ${rx.toFixed(2)} / Y: ${ry.toFixed(2)}`;
      lastTelemetryUpdate = now;
    }
  };

  rafId = requestAnimationFrame(animate);

  return () => {
    cancelAnimationFrame(rafId);
    unsubscribeTheme();
    resizeObserver.disconnect();
    touchPillBtn?.removeEventListener('click', onTouchPillClick);
    touchExitBtn?.removeEventListener('click', onTouchExitClick);
    document.removeEventListener('pointerdown', onDocumentPointerDown);
    canvas.removeEventListener('pointerdown', onPointerDown);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    window.removeEventListener('scroll', onScroll);

    if (glbRoot) {
      glbRoot.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          const mesh = child as THREE.Mesh;
          mesh.geometry.dispose();
          const mats = Array.isArray(mesh.material)
            ? mesh.material
            : [mesh.material];
          mats.forEach((m) => m.dispose());
        }
      });
    }

    envRenderTarget.dispose();
    renderer.dispose();
  };
}
