import './styles/main.css';
import {
  buildWhatsAppUrl,
  HERO_CONTENT,
  MARQUEE_ITEMS,
  PROCESS_STAGES,
  SITE_CONFIG,
  STUDIO_METRICS,
} from './data/siteData';
import { initThemeToggle } from './modules/theme';
import { initMagneticCursor } from './modules/cursor';
import { initHeroCube } from './modules/heroCube';
import { initBentoInteractions } from './modules/bentoTilt';
import { initPortfolio } from './modules/portfolio';
import { initFooterDotGrid } from './modules/footerGrid';

function renderBrandLogoMark(): string {
  return `
    <span class="brand-logo-wrap" aria-hidden="true">
      <img
        src="${SITE_CONFIG.logoUrl}"
        alt=""
        class="brand-logo-img"
        width="36"
        height="36"
        decoding="async"
      />
    </span>
  `;
}

function renderApp(): void {
  const app = document.getElementById('app');
  if (!app) return;

  const waDefaultUrl = buildWhatsAppUrl();
  const waFooterUrl = `https://wa.me/${SITE_CONFIG.phoneRaw}`;

  const marqueeGroupHtml = MARQUEE_ITEMS.map(
    (item) =>
      `<span class="marquee-item">${item}<span class="marquee-star" aria-hidden="true">✦</span></span>`
  ).join('');

  app.innerHTML = `
    <!-- A. Floating Pill Navbar -->
    <div class="navbar-wrap">
      <header class="navbar" role="banner">
        <a href="#top" class="brand-link" aria-label="${SITE_CONFIG.brandName} Home">
          ${renderBrandLogoMark()}
          <span class="brand-text">
            <span class="brand-name">${SITE_CONFIG.brandName}</span>
            <span class="brand-sub">${SITE_CONFIG.brandMarkSubtitle}</span>
          </span>
        </a>

        <nav aria-label="Primary Navigation">
          <ul class="nav-links">
            <li><a href="#capabilities">Capabilities</a></li>
            <li><a href="#work">Work</a></li>
            <li><a href="#process">Process</a></li>
            <li><a href="#studio">Studio</a></li>
          </ul>
        </nav>

        <div class="nav-actions">
          <button
            type="button"
            class="theme-toggle"
            id="theme-toggle-btn"
            aria-label="Toggle color theme"
          ></button>

          <a
            href="${waDefaultUrl}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-primary nav-cta"
            data-magnetic
            data-cursor="OPEN WHATSAPP"
          >START A PROJECT ↗</a>

          <button
            type="button"
            class="mobile-menu-btn"
            id="mobile-menu-btn"
            aria-label="Toggle menu"
            aria-expanded="false"
            aria-controls="mobile-drawer"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
              <line x1="4" y1="7" x2="20" y2="7"/>
              <line x1="4" y1="12" x2="20" y2="12"/>
              <line x1="4" y1="17" x2="20" y2="17"/>
            </svg>
          </button>
        </div>
      </header>
    </div>

    <nav class="mobile-drawer" id="mobile-drawer" aria-label="Mobile Navigation">
      <a href="#capabilities">Capabilities</a>
      <a href="#work">Work</a>
      <a href="#process">Process</a>
      <a href="#studio">Studio</a>
      <a
        href="${waDefaultUrl}"
        target="_blank"
        rel="noopener noreferrer"
        class="btn btn-primary"
        style="margin-top:8px;"
      >START A PROJECT ↗</a>
    </nav>

    <main id="top">
      <!-- B. Hero Section — Centered Lightweight 3D Logo Cube -->
      <section class="hero-section" aria-label="Hero">
        <div class="hero-stage dot-grid">
          <div class="hero-crosshair" aria-hidden="true"></div>

          <!-- Centered Interactive Three.js GLB Logo Canvas -->
          <div class="hero-canvas-layer" data-cursor="DRAG 360°">
            <canvas id="hero-cube-canvas" aria-label="Interactive 3D HEXACORE.STUDIO CHS logo"></canvas>
            <div class="hero-cube-loader" id="hero-cube-loader" aria-hidden="true">
              <span class="loader-dot"></span>
              <span>LOADING 3D</span>
            </div>
            <div class="hero-touch-bar" id="hero-touch-bar">
              <button type="button" class="hero-touch-pill" id="hero-touch-pill">
                Tap to interact
              </button>
              <div class="hero-touch-active-badge" aria-live="polite">
                <span>Dragging 3D</span>
                <button type="button" class="hero-touch-exit-btn" id="hero-touch-exit-btn">
                  Done
                </button>
              </div>
            </div>
          </div>

          <!-- Top Row: Eyebrow + Telemetry -->
          <div class="hero-top-row">
            <div class="hero-eyebrow">
              <span class="live-dot" aria-hidden="true"></span>
              <span>${HERO_CONTENT.eyebrow}</span>
            </div>

            <div class="hero-telemetry" aria-label="3D viewport telemetry">
              <span id="telemetry-coords">X: 0.00 / Y: 0.00</span>
              <span class="telemetry-divider" aria-hidden="true"></span>
              <span>DRAG CUBE 360°</span>
              <span class="telemetry-divider" aria-hidden="true"></span>
              <span class="telemetry-fps" id="telemetry-fps">60 FPS</span>
            </div>
          </div>

          <!-- Center breathing space for the 3D Cube -->
          <div class="hero-cube-spacer" aria-hidden="true"></div>

          <div class="hero-drag-hint" aria-hidden="true">
            <span class="tagline-chip">${SITE_CONFIG.tagline}</span>
            <span>DRAG TO SPIN · 360°</span>
          </div>

          <!-- Bottom Editorial Framing -->
          <div class="hero-bottom-grid">
            <div class="hero-headline-block">
              <h1 class="hero-headline">${HERO_CONTENT.headline}</h1>
            </div>
            <div class="hero-copy-block">
              <p class="hero-subheadline">${HERO_CONTENT.subheadline}</p>
              <div class="hero-ctas">
                <a
                  href="${waDefaultUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-primary"
                  data-magnetic
                  data-cursor="OPEN WHATSAPP"
                >${HERO_CONTENT.primaryCta}</a>
                <a
                  href="#work"
                  class="btn btn-secondary"
                  data-magnetic
                >${HERO_CONTENT.secondaryCta}</a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- D. Infinite Kinetic Marquee -->
      <div class="marquee-band" id="marquee-band" aria-label="Studio capabilities ticker">
        <div class="marquee-track" id="marquee-track">
          <div class="marquee-group">${marqueeGroupHtml}</div>
          <div class="marquee-group" aria-hidden="true">${marqueeGroupHtml}</div>
          <div class="marquee-group" aria-hidden="true">${marqueeGroupHtml}</div>
        </div>
      </div>

      <!-- E. Studio Proof Strip -->
      <section class="proof-section" id="studio" aria-label="Studio credentials">
        <div class="container" style="padding-inline:0;">
          <div class="proof-grid">
            ${STUDIO_METRICS.map(
              (m) => `
                <div class="proof-cell">
                  <div class="proof-value">${m.value}</div>
                  <div class="proof-label">${m.label}</div>
                  ${m.sublabel ? `<div class="proof-sublabel">${m.sublabel}</div>` : ''}
                </div>
              `
            ).join('')}
          </div>
        </div>
      </section>

      <!-- F. Interactive Capabilities Bento Grid -->
      <section class="section" id="capabilities">
        <div class="container">
          <div class="section-header">
            <span class="section-eyebrow">● Capabilities</span>
            <h2 class="section-title">Built for depth, speed, and real-world play.</h2>
            <p class="section-desc">
              A multidisciplinary studio combining 10+ years of game asset craft with full-cycle game development, browser-native 3D/WebAR, and custom software engineering.
            </p>
          </div>

          <div class="bento-grid">
            <!-- Card 1: Game Development -->
            <article class="bento-card bento-span-7" data-tilt-card data-cursor-mode="crosshair">
              <div>
                <div class="bento-top">
                  <span class="bento-tag">Full-Cycle Engines</span>
                  <span class="bento-index">01</span>
                </div>
                <h3 class="bento-title" style="margin-top:18px;">Game Development (Unity & Unreal)</h3>
                <p class="bento-desc">
                  End-to-end production for indie concepts, commercial vehicle simulators, stealth experiences, and multi-platform launches — engineered around crisp game feel, clean architecture, and reliable 60fps delivery.
                </p>
                <div class="bento-pills">
                  <span class="spec-pill">Unity / C#</span>
                  <span class="spec-pill">Unreal Engine</span>
                  <span class="spec-pill">PC & Mobile</span>
                  <span class="spec-pill">Performance Profiling</span>
                </div>
              </div>
              <div class="gamedev-visual">
                <div class="gamedev-stat">
                  <span>Scope</span>
                  <span>Indie → AA / AAA</span>
                </div>
                <div class="gamedev-stat">
                  <span>Architecture</span>
                  <span>Decoupled & Clean</span>
                </div>
                <div class="gamedev-stat">
                  <span>Target</span>
                  <span>Stable 60 FPS</span>
                </div>
              </div>
            </article>

            <!-- Card 2: 3D Game Assets with Interactive Wireframe ↔ Solid Toggle -->
            <article class="bento-card bento-span-5" data-tilt-card data-cursor-mode="crosshair">
              <div>
                <div class="bento-top">
                  <span class="bento-tag">10+ Years Craft</span>
                  <div class="asset-toggle-bar" role="group" aria-label="Mesh display mode">
                    <button type="button" class="asset-toggle-btn active" data-mesh-mode="solid">Solid</button>
                    <button type="button" class="asset-toggle-btn" data-mesh-mode="wireframe">Wireframe</button>
                  </div>
                </div>
                <h3 class="bento-title" style="margin-top:18px;">3D Game Assets (Indie → AAA)</h3>
                <p class="bento-desc">
                  Hard-surface vehicles, modular environments, and hero props built with clean topology, UV discipline, LOD chains, and engine-ready PBR maps.
                </p>
              </div>
              <div class="asset-preview-box dot-grid-dense" id="asset-preview-box" data-mode="solid">
                <svg class="iso-mesh-svg" viewBox="0 0 120 110" fill="none" aria-hidden="true">
                  <polygon class="mesh-face-top" points="60,12 104,36 60,60 16,36"/>
                  <polygon class="mesh-face-left" points="16,36 60,60 60,98 16,74"/>
                  <polygon class="mesh-face-right" points="104,36 60,60 60,98 104,74"/>
                  <line class="mesh-wire-inner" x1="38" y1="24" x2="82" y2="48"/>
                  <line class="mesh-wire-inner" x1="82" y1="24" x2="38" y2="48"/>
                  <line class="mesh-wire-inner" x1="16" y1="55" x2="60" y2="79"/>
                  <line class="mesh-wire-inner" x1="104" y1="55" x2="60" y2="79"/>
                  <line class="mesh-wire-inner" x1="38" y1="48" x2="38" y2="86"/>
                  <line class="mesh-wire-inner" x1="82" y1="48" x2="82" y2="86"/>
                </svg>
                <div class="mesh-readout">
                  <span id="mesh-mode-readout">MODE: SOLID · PBR READY</span>
                  <span>LOD0–LOD3</span>
                </div>
              </div>
            </article>

            <!-- Card 3: 3D & WebAR Experiences -->
            <article class="bento-card bento-span-4" data-tilt-card data-cursor-mode="crosshair">
              <div>
                <div class="bento-top">
                  <span class="bento-tag">Browser-Native 3D</span>
                  <span class="bento-index">03</span>
                </div>
                <h3 class="bento-title" style="margin-top:18px;">3D & WebAR Experiences</h3>
                <p class="bento-desc">
                  Zero-install WebXR, iOS Quick Look, and Three.js product viewers that turn real spaces and menus into interactive 1:1 previews.
                </p>
              </div>
              <div>
                <a
                  href="${SITE_CONFIG.webarDemoUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-secondary btn-sm"
                  data-magnetic
                  data-cursor="INSPECT ↗"
                >Open 3D Restaurant AR ↗</a>
              </div>
            </article>

            <!-- Card 4: Interactive Websites with Mini Live Sandbox -->
            <article class="bento-card bento-span-4" data-tilt-card data-cursor-mode="crosshair">
              <div>
                <div class="bento-top">
                  <span class="bento-tag">Motion & Feel</span>
                  <span class="bento-index">04</span>
                </div>
                <h3 class="bento-title" style="margin-top:18px;">Interactive Websites</h3>
                <p class="bento-desc">
                  Fast, tactile editorial sites driven by micro-interactions, scroll choreography, and clean TypeScript engineering.
                </p>
              </div>
              <div class="web-sandbox dot-grid-dense" id="web-sandbox">
                <button type="button" class="sandbox-btn" id="web-sandbox-btn">MOVE HERE</button>
                <span class="sandbox-status" id="web-sandbox-status">LIVE SANDBOX</span>
              </div>
            </article>

            <!-- Card 5: Custom Software & Tools -->
            <article class="bento-card bento-span-4" data-tilt-card data-cursor-mode="crosshair">
              <div>
                <div class="bento-top">
                  <span class="bento-tag">Systems & Apps</span>
                  <span class="bento-index">05</span>
                </div>
                <h3 class="bento-title" style="margin-top:18px;">Custom Software & Tools</h3>
                <p class="bento-desc">
                  Tailored web apps, API-driven platforms, and internal production tooling designed for speed and maintainability.
                </p>
              </div>
              <div class="node-visual dot-grid-dense" aria-hidden="true">
                <svg class="node-svg" viewBox="0 0 260 80" fill="none">
                  <line class="node-flow-line" x1="40" y1="40" x2="130" y2="20" stroke="var(--ink-muted)" stroke-width="1.4"/>
                  <line class="node-flow-line" x1="40" y1="40" x2="130" y2="60" stroke="var(--ink-muted)" stroke-width="1.4"/>
                  <line class="node-flow-line" x1="130" y1="20" x2="220" y2="40" stroke="var(--ink-muted)" stroke-width="1.4"/>
                  <line class="node-flow-line" x1="130" y1="60" x2="220" y2="40" stroke="var(--ink-muted)" stroke-width="1.4"/>

                  <circle class="node-pulse-ring" cx="40" cy="40" r="8" stroke="var(--ink-primary)"/>
                  <circle class="node-pulse-ring delay-1" cx="130" cy="20" r="7" stroke="var(--ink-primary)"/>
                  <circle class="node-pulse-ring delay-2" cx="220" cy="40" r="8" stroke="var(--ink-primary)"/>

                  <circle cx="40" cy="40" r="5" fill="var(--ink-primary)"/>
                  <circle cx="130" cy="20" r="5" fill="var(--ink-primary)"/>
                  <circle cx="130" cy="60" r="5" fill="var(--ink-primary)"/>
                  <circle cx="220" cy="40" r="5" fill="var(--ink-primary)"/>
                </svg>
              </div>
            </article>
          </div>
        </div>
      </section>

      <!-- G. Filterable Portfolio Showcase -->
      <section class="section portfolio-section" id="work">
        <div class="container">
          <div class="portfolio-toolbar">
            <div class="section-header" style="margin-bottom:0;">
              <span class="section-eyebrow">● Selected Work</span>
              <h2 class="section-title">Craft across games, 3D & web.</h2>
              <p class="section-desc">
                Filter by discipline and inspect any project for pipeline details, deliverables, and live demos.
              </p>
            </div>
            <div class="filter-bar" id="portfolio-filters" role="group" aria-label="Filter projects by category"></div>
          </div>

          <div class="portfolio-grid" id="portfolio-grid"></div>
        </div>
      </section>

      <!-- H. Scroll-Driven Build Process Rail -->
      <section class="section process-section" id="process">
        <div class="container">
          <div class="section-header">
            <span class="section-eyebrow">● Process</span>
            <h2 class="section-title">From rough concept to 60fps launch.</h2>
            <p class="section-desc">
              Four focused production stages built to keep momentum sharp and quality unmistakable from day one.
            </p>
          </div>

          <div class="process-rail-wrap">
            <div class="process-track-bg" aria-hidden="true">
              <div class="process-track-fill" id="process-track-fill"></div>
            </div>

            <div class="process-grid" id="process-grid">
              ${PROCESS_STAGES.map(
                (stage, idx) => `
                  <article class="process-card" data-process-index="${idx}">
                    <span class="process-num">${stage.index}</span>
                    <h3 class="process-title">${stage.title}</h3>
                    <div class="process-subtitle">${stage.subtitle}</div>
                    <p class="process-desc">${stage.description}</p>
                    <div class="process-outputs">
                      ${stage.outputs.map((o) => `<span class="spec-pill">${o}</span>`).join('')}
                    </div>
                  </article>
                `
              ).join('')}
            </div>
          </div>
        </div>
      </section>
    </main>

    <!-- I. Interactive Dot-Grid Footer & Direct WhatsApp Console -->
    <footer class="footer-section" id="contact">
      <canvas id="footer-dot-canvas" aria-hidden="true"></canvas>
      <div class="container footer-inner">
        <div class="footer-cta-card">
          <div class="footer-cta-left">
            <span class="footer-cta-eyebrow">${SITE_CONFIG.brandName} · ${SITE_CONFIG.tagline}</span>
            <h2 class="footer-cta-title">Have an idea worth building?</h2>
            <a
              href="${waFooterUrl}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-inverted"
              data-magnetic
              data-cursor="OPEN WHATSAPP"
            >MESSAGE ON WHATSAPP ↗</a>
          </div>

          <div class="footer-cta-right">
            <div class="footer-contact-group">
              <span class="footer-contact-label">EMAIL</span>
              <div class="footer-contact-row">
                <a
                  href="mailto:${SITE_CONFIG.email}"
                  class="footer-contact-link"
                  data-cursor="OPEN MAIL"
                >${SITE_CONFIG.email}</a>
                <button
                  type="button"
                  class="copy-icon-btn"
                  id="copy-email-btn"
                  data-copy-value="${SITE_CONFIG.email}"
                  data-cursor="COPY"
                  aria-label="Copy email address"
                  title="Copy email"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                  </svg>
                </button>
              </div>
            </div>

            <div class="footer-contact-group">
              <span class="footer-contact-label">PHONE / WHATSAPP</span>
              <div class="footer-contact-row">
                <a
                  href="${waFooterUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="footer-contact-link"
                  data-cursor="OPEN WHATSAPP"
                >${SITE_CONFIG.phoneDisplay}</a>
                <button
                  type="button"
                  class="copy-icon-btn"
                  id="copy-phone-btn"
                  data-copy-value="${SITE_CONFIG.phoneDisplay}"
                  data-cursor="COPY"
                  aria-label="Copy primary phone number"
                  title="Copy phone number"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                  </svg>
                </button>
              </div>
              <div class="footer-contact-row">
                <a
                  href="https://wa.me/${SITE_CONFIG.phoneSecondaryRaw}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="footer-contact-link"
                  data-cursor="OPEN WHATSAPP"
                >${SITE_CONFIG.phoneSecondaryDisplay}</a>
                <button
                  type="button"
                  class="copy-icon-btn"
                  id="copy-phone-secondary-btn"
                  data-copy-value="${SITE_CONFIG.phoneSecondaryDisplay}"
                  data-cursor="COPY"
                  aria-label="Copy secondary phone number"
                  title="Copy phone number"
                >
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        <div class="footer-bottom-bar">
          <span>${SITE_CONFIG.location}</span>
          <div class="footer-bottom-links">
            <a href="#capabilities">Capabilities</a>
            <a href="#work">Work</a>
            <a href="#process">Process</a>
            <span>© ${SITE_CONFIG.copyrightYear} ${SITE_CONFIG.brandName}</span>
          </div>
        </div>
      </div>
    </footer>

    <div class="toast" id="toast" role="status" aria-live="polite">COPIED ✓</div>
  `;
}

/**
 * Infinite Kinetic Marquee with pause-on-hover and scroll-velocity boost.
 */
function initKineticMarquee(): () => void {
  const band = document.getElementById('marquee-band');
  const track = document.getElementById('marquee-track');
  if (!band || !track) return () => {};

  const firstGroup = track.querySelector<HTMLElement>('.marquee-group');
  if (!firstGroup) return () => {};

  let offset = 0;
  let paused = false;
  let lastScrollY = window.scrollY;
  let velocityBoost = 0;
  let lastTime = performance.now();
  let rafId = 0;

  const prefersReducedMotion = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
  ).matches;

  const onEnter = (): void => {
    paused = true;
  };
  const onLeave = (): void => {
    paused = false;
  };
  const onScroll = (): void => {
    const dy = Math.abs(window.scrollY - lastScrollY);
    lastScrollY = window.scrollY;
    velocityBoost = Math.min(velocityBoost + dy * 0.45, 220);
  };

  band.addEventListener('pointerenter', onEnter);
  band.addEventListener('pointerleave', onLeave);
  window.addEventListener('scroll', onScroll, { passive: true });

  const tick = (now: number): void => {
    rafId = requestAnimationFrame(tick);
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    const groupWidth = firstGroup.offsetWidth || 1;
    if (!paused && !prefersReducedMotion) {
      const speed = 44 + velocityBoost;
      offset += speed * dt;
      if (offset >= groupWidth) {
        offset -= groupWidth;
      }
      track.style.transform = `translate3d(-${offset.toFixed(2)}px, 0, 0)`;
    }
    velocityBoost *= 0.92;
  };

  rafId = requestAnimationFrame(tick);

  return () => {
    cancelAnimationFrame(rafId);
    band.removeEventListener('pointerenter', onEnter);
    band.removeEventListener('pointerleave', onLeave);
    window.removeEventListener('scroll', onScroll);
  };
}

/**
 * Scroll-driven progress rail illuminating the 4 build process stages.
 */
function initProcessRail(): () => void {
  const section = document.getElementById('process');
  const fill = document.getElementById('process-track-fill');
  const cards = document.querySelectorAll<HTMLElement>('[data-process-index]');
  if (!section || !fill || cards.length === 0) return () => {};

  const update = (): void => {
    const rect = section.getBoundingClientRect();
    const viewH = window.innerHeight || 1;
    const start = viewH * 0.85;
    const total = Math.max(rect.height * 0.72, 1);
    const raw = (start - rect.top) / total;
    const progress = Math.min(Math.max(raw, 0), 1);

    fill.style.width = `${(progress * 100).toFixed(1)}%`;

    cards.forEach((card, idx) => {
      const threshold = idx / cards.length;
      card.classList.toggle('active', progress >= threshold + 0.04);
    });
  };

  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();

  return () => {
    window.removeEventListener('scroll', update);
    window.removeEventListener('resize', update);
  };
}

/**
 * Copy-to-clipboard pills with instant toast notification.
 */
function initCopyToasts(): () => void {
  const toast = document.getElementById('toast');
  const buttons = document.querySelectorAll<HTMLButtonElement>('[data-copy-value]');
  let hideTimer = 0;

  const showToast = (msg: string): void => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    window.clearTimeout(hideTimer);
    hideTimer = window.setTimeout(() => {
      toast.classList.remove('show');
    }, 2100);
  };

  const cleanups: Array<() => void> = [];

  buttons.forEach((btn) => {
    const handleClick = async (): Promise<void> => {
      const val = btn.getAttribute('data-copy-value') ?? '';
      if (!val) return;
      try {
        await navigator.clipboard.writeText(val);
        showToast(`COPIED ✓  ${val}`);
      } catch {
        const helper = document.createElement('textarea');
        helper.value = val;
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        document.execCommand('copy');
        helper.remove();
        showToast(`COPIED ✓  ${val}`);
      }
    };

    btn.addEventListener('click', handleClick);
    cleanups.push(() => btn.removeEventListener('click', handleClick));
  });

  return () => {
    window.clearTimeout(hideTimer);
    cleanups.forEach((fn) => fn());
  };
}

/**
 * Mobile drawer toggle.
 */
function initMobileMenu(): () => void {
  const btn = document.getElementById('mobile-menu-btn');
  const drawer = document.getElementById('mobile-drawer');
  if (!btn || !drawer) return () => {};

  const setOpen = (open: boolean): void => {
    drawer.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
  };

  const onBtnClick = (): void => {
    setOpen(!drawer.classList.contains('open'));
  };

  const onLinkClick = (e: Event): void => {
    if ((e.target as HTMLElement | null)?.closest('a')) {
      setOpen(false);
    }
  };

  btn.addEventListener('click', onBtnClick);
  drawer.addEventListener('click', onLinkClick);

  return () => {
    btn.removeEventListener('click', onBtnClick);
    drawer.removeEventListener('click', onLinkClick);
  };
}

/**
 * Dismisses the branded #site-preloader immediately when the hero GLB is ready
 * (or errors), with a safe 2.5s max timeout so it never hangs.
 */
function initSitePreloader(): () => void {
  const preloader = document.getElementById('site-preloader');
  if (!preloader) return () => {};

  let dismissed = false;

  const dismiss = (): void => {
    if (dismissed) return;
    dismissed = true;
    window.clearTimeout(safetyTimer);
    preloader.classList.add('fade-out');
    preloader.style.opacity = '0';
    preloader.style.pointerEvents = 'none';
    window.setTimeout(() => {
      preloader.remove();
    }, 480);
  };

  // Safe max timeout (~2.5s) so slow networks never stall on the splash screen
  const safetyTimer = window.setTimeout(dismiss, 2500);

  return dismiss;
}

// Bootstrap application
renderApp();

const markHeroModelReady = initSitePreloader();

const themeBtn = document.getElementById('theme-toggle-btn') as HTMLButtonElement | null;
if (themeBtn) initThemeToggle(themeBtn);

initMobileMenu();
initMagneticCursor();

const heroCanvas = document.getElementById('hero-cube-canvas') as HTMLCanvasElement | null;
if (heroCanvas) {
  initHeroCube({
    canvas: heroCanvas,
    loaderEl: document.getElementById('hero-cube-loader'),
    touchPillBtn: document.getElementById('hero-touch-pill') as HTMLButtonElement | null,
    touchExitBtn: document.getElementById('hero-touch-exit-btn') as HTMLButtonElement | null,
    touchBarEl: document.getElementById('hero-touch-bar'),
    telemetryCoordsEl: document.getElementById('telemetry-coords'),
    telemetryFpsEl: document.getElementById('telemetry-fps'),
    onModelReady: markHeroModelReady,
  });
} else {
  markHeroModelReady();
}

initKineticMarquee();
initBentoInteractions();
initPortfolio();
initProcessRail();
initCopyToasts();

const footerCanvas = document.getElementById('footer-dot-canvas') as HTMLCanvasElement | null;
if (footerCanvas) {
  initFooterDotGrid(footerCanvas);
}
