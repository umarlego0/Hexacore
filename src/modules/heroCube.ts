import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { HERO_CUBE_CONFIG } from '../data/siteData';
import { getCurrentTheme, onThemeChange, type ThemeMode } from './theme';

export interface HeroCubeOptions {
  canvas: HTMLCanvasElement;
  telemetryCoordsEl?: HTMLElement | null;
  telemetryFpsEl?: HTMLElement | null;
}

/**
 * Generates a crisp high-DPI canvas texture showing our isometric
 * CHS hexagon monogram logo, cleanly inverted for Cream vs Obsidian.
 */
function createMonogramTexture(theme: ThemeMode): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const isObsidian = theme === 'obsidian';
    const bg = isObsidian ? '#faf7f2' : '#111111';
    const fg = isObsidian ? '#111111' : '#faf7f2';
    const subtle = isObsidian
      ? 'rgba(17, 17, 17, 0.22)'
      : 'rgba(250, 247, 242, 0.22)';
    const gridDot = isObsidian
      ? 'rgba(17, 17, 17, 0.1)'
      : 'rgba(250, 247, 242, 0.1)';

    // Face background
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, size, size);

    // Subtle micro dot-grid inside cube face
    ctx.fillStyle = gridDot;
    const step = 32;
    for (let x = step; x < size; x += step) {
      for (let y = step; y < size; y += step) {
        ctx.beginPath();
        ctx.arc(x, y, 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Crisp inner registration frame
    ctx.strokeStyle = subtle;
    ctx.lineWidth = 2;
    ctx.strokeRect(28, 28, size - 56, size - 56);

    // Corner L-ticks
    ctx.strokeStyle = fg;
    ctx.lineWidth = 4;
    const t = 22;
    const p = 28;
    const corners: Array<[number, number, number, number]> = [
      [p, p, 1, 1],
      [size - p, p, -1, 1],
      [p, size - p, 1, -1],
      [size - p, size - p, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * t);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * t, cy);
      ctx.stroke();
    }

    // Isometric hexagon mark
    const centerX = size / 2;
    const centerY = size / 2 - 12;
    const radius = 128;

    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 2;
      const vx = centerX + radius * Math.cos(angle);
      const vy = centerY + radius * Math.sin(angle);
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.strokeStyle = fg;
    ctx.lineWidth = 10;
    ctx.lineJoin = 'round';
    ctx.stroke();

    // Faint isometric inner Y-edges
    ctx.beginPath();
    ctx.moveTo(centerX, centerY - radius);
    ctx.lineTo(centerX, centerY);
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(
      centerX + radius * Math.cos(-Math.PI / 6),
      centerY + radius * Math.sin(-Math.PI / 6)
    );
    ctx.moveTo(centerX, centerY);
    ctx.lineTo(
      centerX + radius * Math.cos((-5 * Math.PI) / 6),
      centerY + radius * Math.sin((-5 * Math.PI) / 6)
    );
    ctx.strokeStyle = subtle;
    ctx.lineWidth = 4;
    ctx.stroke();

    // Inner small hexagon ring
    ctx.beginPath();
    const innerR = 96;
    for (let i = 0; i < 6; i++) {
      const angle = (Math.PI / 3) * i - Math.PI / 2;
      const vx = centerX + innerR * Math.cos(angle);
      const vy = centerY + innerR * Math.sin(angle);
      if (i === 0) ctx.moveTo(vx, vy);
      else ctx.lineTo(vx, vy);
    }
    ctx.closePath();
    ctx.strokeStyle = subtle;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // Centered CHS monogram typography
    ctx.fillStyle = fg;
    ctx.font = '700 84px "Space Grotesk", "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(HERO_CUBE_CONFIG.monogram, centerX, centerY + 6);

    // Bottom caption stamp
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillStyle = subtle;
    ctx.fillText(HERO_CUBE_CONFIG.faceCaption, centerX, size - 68);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Lightweight Centered 3D Logo Cube (Inspired by hubtown.co.in)
 * - Continuous idle rotation
 * - Drag to spin 360° with smooth inertia/damping
 * - Mouse parallax gently tilts cube & shifts rim light
 * - Scroll-linked scale & rotation depth
 * - Automatic Cream ↔ Obsidian material inversion
 */
export function initHeroCube(options: HeroCubeOptions): () => void {
  const { canvas, telemetryCoordsEl, telemetryFpsEl } = options;

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
  } catch {
    // Graceful exit if WebGL is unavailable
    return () => {};
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
  camera.position.set(0, 0, 6.2);

  // Subtle balanced studio lighting (no heavy post-processing)
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.15);
  keyLight.position.set(4, 5, 6);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 0.65);
  rimLight.position.set(-4, -2, 3);
  scene.add(rimLight);

  // Group hierarchy: scrollGroup -> parallaxGroup -> spinGroup
  const scrollGroup = new THREE.Group();
  const parallaxGroup = new THREE.Group();
  const spinGroup = new THREE.Group();
  scrollGroup.add(parallaxGroup);
  parallaxGroup.add(spinGroup);
  scene.add(scrollGroup);

  // Primary lightweight isometric cube
  const cubeGeo = new THREE.BoxGeometry(2.05, 2.05, 2.05);
  let activeTexture: THREE.Texture = createMonogramTexture(getCurrentTheme());

  const cubeMat = new THREE.MeshStandardMaterial({
    map: activeTexture,
    roughness: 0.38,
    metalness: 0.14,
  });

  const cubeMesh = new THREE.Mesh(cubeGeo, cubeMat);
  spinGroup.add(cubeMesh);

  // Crisp edge wireframe accent matching hubtown editorial crispness
  const edgesGeo = new THREE.EdgesGeometry(cubeGeo);
  const edgesMat = new THREE.LineBasicMaterial({
    color: getCurrentTheme() === 'obsidian' ? 0x111111 : 0xfaf7f2,
    transparent: true,
    opacity: 0.45,
  });
  const edgesLines = new THREE.LineSegments(edgesGeo, edgesMat);
  edgesLines.scale.setScalar(1.003);
  spinGroup.add(edgesLines);

  // Minimal floating outer wireframe cage for 3D depth
  const cageGeo = new THREE.BoxGeometry(2.42, 2.42, 2.42);
  const cageEdgesGeo = new THREE.EdgesGeometry(cageGeo);
  const cageMat = new THREE.LineBasicMaterial({
    color: getCurrentTheme() === 'obsidian' ? 0xfaf7f2 : 0x111111,
    transparent: true,
    opacity: 0.14,
  });
  const cageLines = new THREE.LineSegments(cageEdgesGeo, cageMat);
  parallaxGroup.add(cageLines);

  // Track loaded custom GLB model so we can dispose and theme-sync it cleanly
  let glbRoot: THREE.Object3D | null = null;
  let glbMaterials: THREE.MeshStandardMaterial[] = [];
  let glbLoaded = false;

  const syncGlbTheme = (theme: ThemeMode): void => {
    const isObsidian = theme === 'obsidian';
    for (const mat of glbMaterials) {
      // Preserve authored PBR textures if present; tint untextured solid logo meshes
      if (!mat.map) {
        mat.color.setHex(isObsidian ? 0xfaf7f2 : 0x161618);
        mat.roughness = isObsidian ? 0.34 : 0.4;
        mat.metalness = isObsidian ? 0.18 : 0.14;
      }
      mat.needsUpdate = true;
    }
  };

  // Optional custom image texture URL override for fallback cube faces
  if (HERO_CUBE_CONFIG.customTextureUrl) {
    const texLoader = new THREE.TextureLoader();
    texLoader.load(HERO_CUBE_CONFIG.customTextureUrl, (loaded) => {
      if (glbLoaded) {
        loaded.dispose();
        return;
      }
      loaded.colorSpace = THREE.SRGBColorSpace;
      loaded.anisotropy = 4;
      activeTexture.dispose();
      activeTexture = loaded;
      cubeMat.map = loaded;
      cubeMat.needsUpdate = true;
    });
  }

  // Load real 3D GLB logo when configured in siteData.ts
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
        const targetSize = 2.65;
        const scaleFactor = targetSize / maxDim;

        model.scale.setScalar(scaleFactor);
        model.position.sub(center.multiplyScalar(scaleFactor));

        // Collect standard materials for clean theme adaptation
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

        // Replace procedural fallback cube cleanly once GLB is ready
        spinGroup.remove(cubeMesh);
        spinGroup.remove(edgesLines);
        spinGroup.add(model);
        cageLines.visible = false;

        glbRoot = model;
        glbLoaded = true;
      },
      undefined,
      (error) => {
        console.warn('Failed to load GLB hero logo, keeping fallback cube.', error);
      }
    );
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
    // Scale slightly smaller on narrow portrait screens so typography has breathing room
    const baseDist = width < 520 ? 8.2 : width < 820 ? 7.2 : 6.5;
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
    if (glbLoaded) {
      syncGlbTheme(theme);
    } else if (!HERO_CUBE_CONFIG.customTextureUrl) {
      const nextTex = createMonogramTexture(theme);
      activeTexture.dispose();
      activeTexture = nextTex;
      cubeMat.map = nextTex;
      cubeMat.needsUpdate = true;
    }
    edgesMat.color.setHex(theme === 'obsidian' ? 0x111111 : 0xfaf7f2);
    cageMat.color.setHex(theme === 'obsidian' ? 0xfaf7f2 : 0x111111);
  });

  // Interaction state
  let isDragging = false;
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

  const onPointerDown = (e: PointerEvent): void => {
    isDragging = true;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent): void => {
    // Update normalized mouse parallax target across viewport
    parallaxTargetX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    parallaxTargetY = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;

    if (!isDragging) return;
    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;

    const sensitivity = 0.0085;
    velY = dx * sensitivity;
    velX = dy * sensitivity;
    spinGroup.rotation.y += velY;
    spinGroup.rotation.x += velX;
  };

  const onPointerUp = (e: PointerEvent): void => {
    if (!isDragging) return;
    isDragging = false;
    if (canvas.hasPointerCapture(e.pointerId)) {
      canvas.releasePointerCapture(e.pointerId);
    }
  };

  const onScroll = (): void => {
    const heroH = Math.max(window.innerHeight, 1);
    scrollProgress = Math.min(Math.max(window.scrollY / heroH, 0), 1.4);
  };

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

    // Shift rim light with cursor
    rimLight.position.x = -3.5 + parallaxX * 4;
    rimLight.position.y = -1.5 - parallaxY * 3;

    // Counter-rotating outer cage
    cageLines.rotation.y = -spinGroup.rotation.y * 0.25;
    cageLines.rotation.x = spinGroup.rotation.x * 0.2;

    // Scroll-linked depth: scale & rotate away cleanly
    smoothScroll += (scrollProgress - smoothScroll) * 0.1;
    const scale = Math.max(0.55, 1 - smoothScroll * 0.38);
    scrollGroup.scale.setScalar(scale);
    scrollGroup.position.y = smoothScroll * 0.65;
    scrollGroup.rotation.y = smoothScroll * 0.85;

    // Gentle floating breath when idle
    if (!prefersReducedMotion) {
      parallaxGroup.position.y = Math.sin(now * 0.0014) * 0.08;
    }

    renderer.render(scene, camera);

    // Lightweight throttled telemetry updates
    frames += 1;
    if (telemetryFpsEl && now - lastFpsSample >= 600) {
      const fps = Math.round((frames * 1000) / (now - lastFpsSample));
      telemetryFpsEl.textContent = `${Math.min(Math.max(fps, 1), 144)} FPS`;
      frames = 0;
      lastFpsSample = now;
    }

    if (telemetryCoordsEl && now - lastTelemetryUpdate >= 80) {
      const rx = (((spinGroup.rotation.x % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / Math.PI;
      const ry = (((spinGroup.rotation.y % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / Math.PI;
      telemetryCoordsEl.textContent = `X: ${rx.toFixed(2)} / Y: ${ry.toFixed(2)}`;
      lastTelemetryUpdate = now;
    }
  };

  rafId = requestAnimationFrame(animate);

  return () => {
    cancelAnimationFrame(rafId);
    unsubscribeTheme();
    resizeObserver.disconnect();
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

    cubeGeo.dispose();
    cubeMat.dispose();
    activeTexture.dispose();
    edgesGeo.dispose();
    edgesMat.dispose();
    cageGeo.dispose();
    cageEdgesGeo.dispose();
    cageMat.dispose();
    renderer.dispose();
  };
}
