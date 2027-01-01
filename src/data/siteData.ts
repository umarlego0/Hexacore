/**
 * HEXACORE.STUDIO — Centralized Site Data
 * ------------------------------------------------------------
 * Edit copy, metrics, portfolio entries, contact details, and
 * optional 3D hero logo asset paths right here.
 */

export type ProjectCategory =
  | 'All'
  | 'Games'
  | '3D Assets'
  | 'WebAR & 3D'
  | 'Web & Software';

export interface StudioMetric {
  value: string;
  label: string;
  sublabel?: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  category: Exclude<ProjectCategory, 'All'>;
  year: string;
  status: string;
  summary: string;
  description: string;
  techStack: string[];
  deliverables: string[];
  accentTag: string;
  liveUrl?: string;
  liveLabel?: string;
  /** Optional future thumbnail image path (e.g. "/images/kagebound.webp") */
  imageUrl?: string;
  /** Flags entries with placeholder stats/copy meant to be swapped later */
  isPlaceholder?: boolean;
  /** Visual pattern variant rendered in the card preview when no imageUrl is set */
  previewVariant:
    | 'webar-dish'
    | 'stealth-alley'
    | 'vehicle-sim'
    | 'asset-pack'
    | 'storefront-3d'
    | 'trivia-app'
    | 'night-clinic';
  /** Optional short stat line displayed cleanly on the card */
  metaStat?: string;
}

export interface ProcessStage {
  index: string;
  title: string;
  subtitle: string;
  description: string;
  outputs: string[];
}

export interface HeroCubeConfig {
  /** Monogram letters drawn on the procedural 3D cube canvas texture */
  monogram: string;
  /** Subtitle stamped cleanly on the cube faces */
  faceCaption: string;
  /**
   * Optional custom image URL to replace the procedural canvas logo on cube faces.
   * Leave empty string '' to use the crisp built-in procedural CHS hexagon canvas texture.
   */
  customTextureUrl: string;
  /**
   * Optional path to a future .glb model (hooked cleanly in heroCube.ts docs).
   * Leave empty string '' to render the lightweight procedural isometric cube.
   */
  customGlbUrl: string;
}

export const SITE_CONFIG = {
  brandName: 'HEXACORE.STUDIO',
  brandMarkSubtitle: 'GAMES · 3D ASSETS · WEBAR · SOFTWARE',
  tagline: 'Interactive by Core',
  logoUrl: `${import.meta.env.BASE_URL}logo.jpg`,
  location: 'Gujranwala & Lahore, Pakistan · Working Worldwide',
  copyrightYear: 2026,
  phoneDisplay: '+92 321 6421292',
  phoneRaw: '923216421292',
  phoneSecondaryDisplay: '+92 310 7227522',
  phoneSecondaryRaw: '923107227522',
  email: 'info@hexacore.studio',
  whatsappDefaultMessage:
    "Hi Hexacore Studio! I'd like to discuss a project.",
  webarDemoUrl: 'https://3drestaurant.hexacore.studio/',
} as const;

export function buildWhatsAppUrl(customMessage?: string): string {
  const text = encodeURIComponent(
    customMessage ?? SITE_CONFIG.whatsappDefaultMessage
  );
  return `https://wa.me/${SITE_CONFIG.phoneRaw}?text=${text}`;
}

export const HERO_CUBE_CONFIG: HeroCubeConfig = {
  monogram: 'CHS',
  faceCaption: 'HEXACORE.STUDIO',
  customTextureUrl: `${import.meta.env.BASE_URL}logo.jpg`,
  customGlbUrl: `${import.meta.env.BASE_URL}logo.glb`,
};

export const HERO_CONTENT = {
  eyebrow: '10+ YEARS · GAME ASSETS & FULL-CYCLE DEVELOPMENT',
  headline: 'We turn ideas into playable worlds.',
  subheadline:
    'From indie niche gems to AAA-scale game assets, WebAR experiences, and custom software — built Interactive by Core.',
  primaryCta: 'CHAT ON WHATSAPP ↗',
  secondaryCta: 'EXPLORE WORK',
};

export const MARQUEE_ITEMS: string[] = [
  'GAME DEVELOPMENT',
  '10+ YRS 3D ASSETS',
  'INDIE TO AAA PIPELINES',
  'WEBAR & 3D MENUS',
  'INTERACTIVE WEBSITES',
  'CUSTOM SOFTWARE',
];

export const STUDIO_METRICS: StudioMetric[] = [
  {
    value: '10+',
    label: 'Years crafting game assets',
    sublabel: 'Production-tested pipelines',
  },
  {
    value: 'INDIE → AAA',
    label: 'Pipeline scalability',
    sublabel: 'Stylized to photoreal PBR',
  },
  {
    value: 'MULTI-PLATFORM',
    label: 'PC, Mobile, Web & AR',
    sublabel: 'Unity · Unreal · Three.js',
  },
  {
    value: '60 FPS',
    label: 'Performance-first delivery',
    sublabel: 'LODs, draw calls & optimization',
  },
];

export const PORTFOLIO_CATEGORIES: ProjectCategory[] = [
  'All',
  'Games',
  '3D Assets',
  'WebAR & 3D',
  'Web & Software',
];

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: '3d-restaurant-ar-menu',
    title: '3D Restaurant AR Menu',
    category: 'WebAR & 3D',
    year: '2025',
    status: 'LIVE DEMO',
    accentTag: 'FLAGSHIP WEBAR',
    metaStat: '1:1 SCALE · QR INSTANT',
    summary:
      '1:1 scale WebAR dining menu with QR integration, iOS Quick Look & Android WebXR.',
    description:
      'A zero-app-install dining experience that lets guests scan a table QR code, inspect dishes in crisp real-time 3D, and drop 1:1 true-scale plates directly onto their table via iOS Quick Look and Android WebXR.',
    techStack: ['Three.js', 'WebXR', 'iOS Quick Look', 'GLB / USDZ', 'HTML5'],
    deliverables: [
      'Photogrammetry & optimized PBR food models',
      'Dual GLB + USDZ asset pipeline for cross-OS AR',
      'Fast-loading QR-driven mobile web viewer',
      'Custom table-scale lighting and soft ground shadows',
    ],
    liveUrl: 'https://3drestaurant.hexacore.studio/',
    liveLabel: 'Launch Live Demo ↗',
    previewVariant: 'webar-dish',
  },
  {
    id: 'kagebound',
    title: 'Kagebound',
    category: 'Games',
    year: '2025',
    status: 'IN DEVELOPMENT',
    accentTag: 'STEALTH ACTION',
    metaStat: 'UNITY · LIGHT & SHADOW',
    summary:
      'Midnight back-alley stealth game in Unity where light and shadow dictate survival.',
    description:
      'An atmospheric third-person stealth experience built in Unity. Players read dynamic streetlamp cones, wet asphalt reflections, and guard sightlines to slip unseen through tight neon-lit back alleys.',
    techStack: ['Unity', 'C#', 'URP', 'Shader Graph', 'AI State Machines'],
    deliverables: [
      'Real-time light/shadow detection stealth loop',
      'Modular midnight alley environment kit',
      'Guard patrol, suspicion, and alert AI states',
      'Tuned lighting mood & zero-alloc gameplay core',
    ],
    previewVariant: 'stealth-alley',
  },
  {
    id: 'commercial-vehicle-simulators',
    title: 'Commercial 3D Bus & Truck Simulators',
    category: 'Games',
    year: '2022–2024',
    status: 'SHIPPED',
    accentTag: 'COMMERCIAL RELEASE',
    metaStat: 'PC & MOBILE · PHYSX',
    summary:
      'Shipped 3D vehicle simulation titles built for commercial release.',
    description:
      'End-to-end vehicle simulation titles engineered for smooth physics, believable cab interiors, route progression, and rock-solid frame rates across mid-tier mobile and desktop hardware.',
    techStack: ['Unity', 'C#', 'Vehicle Physics', 'LOD Groups', 'Mobile Optimization'],
    deliverables: [
      'Multi-vehicle suspension & torque tuning',
      'Optimized city road networks & traffic AI',
      'Detailed interior cockpits & instrument clusters',
      'Store-ready commercial builds & QA passes',
    ],
    previewVariant: 'vehicle-sim',
  },
  {
    id: 'aaa-environment-prop-packs',
    title: 'AAA-Ready Environment & Prop Asset Packs',
    category: '3D Assets',
    year: '10+ YRS',
    status: 'CATALOG · EDITABLE',
    accentTag: 'MODULAR 3D PIPELINE',
    metaStat: 'PLACEHOLDER · SWAP STATS',
    summary:
      'Modular 3D environments, vehicles, and props built to indie-to-AAA production specs.',
    description:
      'Placeholder catalog entry representing HEXACORE.STUDIO’s 10+ years of hard-surface, architectural, vehicle, and prop modeling. Easily swap this block in src/data/siteData.ts with final pack names, triangle counts, and showcase renders.',
    techStack: ['Blender', 'Substance 3D Painter', 'Unreal Engine', 'Unity', 'PBR'],
    deliverables: [
      'Clean quad/tri topology with custom LOD chains',
      'Non-overlapping UV atlases & 2K/4K PBR texture sets',
      'Grid-snapped modular architecture & prop kits',
      'Collision meshes, pivot discipline & engine-ready exports',
    ],
    isPlaceholder: true,
    previewVariant: 'asset-pack',
  },
  {
    id: '3d-virtual-storefront',
    title: '3D Virtual Storefront Prototype',
    category: 'WebAR & 3D',
    year: '2025',
    status: 'PROTOTYPE',
    accentTag: 'INTERACTIVE RETAIL',
    metaStat: 'VANILLA THREE.JS · 360°',
    summary:
      'Vanilla Three.js scroll-driven retail aisle with 360° product inspection.',
    description:
      'A lightweight browser storefront where scroll position smoothly glides visitors down a curated retail aisle. Selecting any product pulls it forward into an interactive 360° inspection camera with material highlights.',
    techStack: ['Three.js', 'TypeScript', 'Vite', 'GLTF Compression'],
    deliverables: [
      'Scroll-choreographed camera rail down the aisle',
      'Click-to-focus 360° turntable product inspection',
      'Minimal bundle size with fast first-frame paint',
      'Responsive touch & desktop orbit controls',
    ],
    previewVariant: 'storefront-3d',
  },
  {
    id: 'bingus-trivia-app',
    title: 'Bingus! Trivia App',
    category: 'Web & Software',
    year: '2024',
    status: 'WEB APP',
    accentTag: 'API-DRIVEN WEB',
    metaStat: 'TMDB POWERED · FAST UI',
    summary:
      'Interactive cinema & TV trivia web app powered by TMDB.',
    description:
      'A snappy, replayable film and television trivia game built around live TMDB metadata. Engineered for instant round transitions, responsive mobile play, and clean score streaks.',
    techStack: ['TypeScript', 'REST APIs', 'TMDB API', 'Responsive Web'],
    deliverables: [
      'Live TMDB movie & TV query integration',
      'Dynamic question generation & streak logic',
      'Crisp feedback animations & keyboard shortcuts',
      'Mobile-first layout with zero visual bloat',
    ],
    previewVariant: 'trivia-app',
  },
  {
    id: 'underground-night-clinic',
    title: 'Underground Night-Clinic Concept',
    category: 'Games',
    year: '2025',
    status: 'CONCEPT PROTOTYPE',
    accentTag: 'STEALTH & TRIAGE',
    metaStat: 'UNITY · SYSTEM DESIGN',
    summary:
      'Stealth and triage management game prototype in Unity.',
    description:
      'A moody systems-driven prototype blending tense stealth logistics with late-night clinic triage decisions. Balancing limited supplies, power fluctuations, and patient stability drives every shift.',
    techStack: ['Unity', 'C#', 'ScriptableObjects', 'UI Toolkit'],
    deliverables: [
      'Core triage priority & resource decay loop',
      'Atmospheric subterranean clinic blockout',
      'Modular event & shift-escalation architecture',
      'Clean diegetic status feedback & audio cues',
    ],
    previewVariant: 'night-clinic',
  },
];

export const PROCESS_STAGES: ProcessStage[] = [
  {
    index: '01',
    title: 'CONCEPT & SCOPE',
    subtitle: 'Align the target before a pixel moves',
    description:
      'We break down your game loop, asset specs, or software architecture — locking platform targets, art direction, polygon budgets, and clear milestones.',
    outputs: ['Technical Brief', 'Art & Spec Sheet', 'Milestone Map'],
  },
  {
    index: '02',
    title: 'BLOCKOUT & PROTOTYPE',
    subtitle: 'Prove the feel early',
    description:
      'Greybox levels, playable core mechanics, or interactive 3D wireframes come together fast so you can test pacing, scale, and interaction firsthand.',
    outputs: ['Playable Vertical Slice', 'Camera & Feel Pass', 'UX Wireframes'],
  },
  {
    index: '03',
    title: '3D ASSETS & BUILD',
    subtitle: 'Craft at full production fidelity',
    description:
      '10+ years of hard-surface, environment, and PBR mastery merge with clean Unity, Unreal, Three.js, or full-stack engineering under strict frame budgets.',
    outputs: ['PBR Assets & LODs', 'Production Codebase', 'Live Staging Builds'],
  },
  {
    index: '04',
    title: 'POLISH & LAUNCH',
    subtitle: 'Ship smooth across every screen',
    description:
      'Profiling, lighting refinement, draw-call tightening, cross-device QA, and deployment support ensure a crisp 60fps launch that holds up in the wild.',
    outputs: ['60 FPS Optimization', 'Cross-Device QA', 'Store / Web Release'],
  },
];
