import {
  buildWhatsAppUrl,
  PORTFOLIO_CATEGORIES,
  PORTFOLIO_PROJECTS,
  type PortfolioProject,
  type ProjectCategory,
} from '../data/siteData';

/**
 * Crisp minimal architectural SVG line-art previews used when
 * a project entry does not yet specify an external `imageUrl`.
 */
function renderPreviewArtwork(variant: PortfolioProject['previewVariant']): string {
  switch (variant) {
    case 'webar-dish':
      return `<svg class="project-preview-svg" viewBox="0 0 240 140" fill="none" stroke="currentColor" stroke-width="1.6">
        <ellipse cx="120" cy="86" rx="68" ry="24" opacity="0.9"/>
        <ellipse cx="120" cy="82" rx="44" ry="15" opacity="0.45"/>
        <path d="M90 80c0-18 14-28 30-28s30 10 30 28" stroke-width="1.8"/>
        <path d="M40 32h18M40 32v18M200 32h-18M200 32v18M40 112h18M40 112V94M200 112h-18M200 112V94" opacity="0.55" stroke-width="1.4"/>
        <circle cx="120" cy="54" r="4" fill="currentColor"/>
      </svg>`;
    case 'stealth-alley':
      return `<svg class="project-preview-svg" viewBox="0 0 240 140" fill="none" stroke="currentColor" stroke-width="1.5">
        <path d="M24 118V22l68 24v56L24 118z" opacity="0.45"/>
        <path d="M216 118V22l-68 24v56l68 16z" opacity="0.45"/>
        <polygon points="120,24 166,118 74,118" fill="currentColor" fill-opacity="0.1" stroke-dasharray="4 3"/>
        <circle cx="120" cy="24" r="5" fill="currentColor"/>
        <path d="M120 96v18M112 104h16" stroke-width="1.8"/>
      </svg>`;
    case 'vehicle-sim':
      return `<svg class="project-preview-svg" viewBox="0 0 240 140" fill="none" stroke="currentColor" stroke-width="1.6">
        <rect x="44" y="42" width="152" height="54" rx="8"/>
        <line x1="88" y1="42" x2="88" y2="96" opacity="0.45"/>
        <rect x="52" y="50" width="28" height="22" rx="3" opacity="0.5"/>
        <rect x="96" y="50" width="90" height="22" rx="3" opacity="0.35"/>
        <circle cx="78" cy="96" r="13" fill="var(--bg-pill)"/>
        <circle cx="164" cy="96" r="13" fill="var(--bg-pill)"/>
        <line x1="20" y1="112" x2="220" y2="112" stroke-dasharray="8 6" opacity="0.55"/>
      </svg>`;
    case 'asset-pack':
      return `<svg class="project-preview-svg" viewBox="0 0 240 140" fill="none" stroke="currentColor" stroke-width="1.5">
        <polygon points="120,18 168,44 168,94 120,120 72,94 72,44"/>
        <polyline points="72,44 120,70 168,44"/>
        <line x1="120" y1="70" x2="120" y2="120"/>
        <polygon points="120,34 152,51 120,68 88,51" stroke-dasharray="3 3" opacity="0.5"/>
        <line x1="36" y1="70" x2="62" y2="70" opacity="0.4"/>
        <line x1="178" y1="70" x2="204" y2="70" opacity="0.4"/>
      </svg>`;
    case 'storefront-3d':
      return `<svg class="project-preview-svg" viewBox="0 0 240 140" fill="none" stroke="currentColor" stroke-width="1.5">
        <line x1="24" y1="118" x2="96" y2="56" opacity="0.45"/>
        <line x1="216" y1="118" x2="144" y2="56" opacity="0.45"/>
        <rect x="96" y="34" width="48" height="44" rx="4"/>
        <rect x="46" y="54" width="32" height="34" rx="4" opacity="0.6"/>
        <rect x="162" y="54" width="32" height="34" rx="4" opacity="0.6"/>
        <ellipse cx="120" cy="108" rx="40" ry="10" stroke-dasharray="4 3"/>
      </svg>`;
    case 'trivia-app':
      return `<svg class="project-preview-svg" viewBox="0 0 240 140" fill="none" stroke="currentColor" stroke-width="1.6">
        <rect x="48" y="28" width="144" height="84" rx="10" opacity="0.85"/>
        <path d="M96 54l32 16-32 16V54z" fill="currentColor" fill-opacity="0.16"/>
        <line x1="142" y1="58" x2="174" y2="58" opacity="0.6"/>
        <line x1="142" y1="70" x2="168" y2="70" opacity="0.45"/>
        <line x1="142" y1="82" x2="172" y2="82" opacity="0.45"/>
      </svg>`;
    case 'night-clinic':
    default:
      return `<svg class="project-preview-svg" viewBox="0 0 240 140" fill="none" stroke="currentColor" stroke-width="1.6">
        <rect x="42" y="26" width="156" height="88" rx="10" opacity="0.5"/>
        <polyline points="56,74 84,74 96,50 110,96 124,62 134,74 184,74" stroke-width="2"/>
        <circle cx="172" cy="44" r="5" fill="currentColor" opacity="0.7"/>
      </svg>`;
  }
}

export function initPortfolio(): () => void {
  const filterContainer = document.getElementById('portfolio-filters');
  const gridContainer = document.getElementById('portfolio-grid');
  if (!filterContainer || !gridContainer) {
    return () => {};
  }

  let activeCategory: ProjectCategory = 'All';

  // Render category filter pills
  filterContainer.innerHTML = PORTFOLIO_CATEGORIES.map(
    (category) => `
      <button
        type="button"
        class="filter-pill ${category === activeCategory ? 'active' : ''}"
        data-category="${category}"
        aria-pressed="${category === activeCategory ? 'true' : 'false'}"
      >${category}</button>
    `
  ).join('');

  // Create slide-up inspect modal in document body
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.id = 'project-modal-backdrop';
  backdrop.setAttribute('role', 'dialog');
  backdrop.setAttribute('aria-modal', 'true');
  backdrop.setAttribute('aria-hidden', 'true');
  backdrop.innerHTML = `<div class="modal-sheet" id="project-modal-sheet"></div>`;
  document.body.appendChild(backdrop);

  const sheet = backdrop.querySelector<HTMLElement>('#project-modal-sheet')!;

  const closeModal = (): void => {
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  const openModal = (project: PortfolioProject): void => {
    const whatsappMsg = `Hi Hexacore Studio! I'd like to discuss a project similar to "${project.title}" (${project.category}).`;
    const waUrl = buildWhatsAppUrl(whatsappMsg);

    sheet.innerHTML = `
      <div class="modal-header">
        <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
          <span class="bento-tag">${project.category}</span>
          <span class="mono" style="font-size:10.5px;color:var(--ink-muted);">${project.status} · ${project.year}</span>
        </div>
        <button type="button" class="modal-close-btn" id="modal-close-btn" aria-label="Close project details">×</button>
      </div>
      <div class="modal-body">
        <div class="modal-hero-visual dot-grid-dense">
          ${
            project.imageUrl
              ? `<img src="${project.imageUrl}" alt="${project.title}" style="width:100%;height:100%;object-fit:cover;" />`
              : renderPreviewArtwork(project.previewVariant)
          }
          <span class="project-status-badge">${project.accentTag}</span>
        </div>

        <div>
          <h3 class="modal-title">${project.title}</h3>
          <p class="modal-description" style="margin-top:12px;">${project.description}</p>
        </div>

        ${
          project.isPlaceholder
            ? `<div class="modal-placeholder-note">NOTE: Editable placeholder entry — swap final pack names, triangle counts, and showcase images inside src/data/siteData.ts.</div>`
            : ''
        }

        <div class="modal-columns">
          <div class="modal-box">
            <div class="modal-box-label">Key Deliverables</div>
            <ul class="modal-list">
              ${project.deliverables.map((d) => `<li>${d}</li>`).join('')}
            </ul>
          </div>
          <div class="modal-box">
            <div class="modal-box-label">Tech Stack & Pipeline</div>
            <div style="display:flex;flex-wrap:wrap;gap:7px;">
              ${project.techStack.map((t) => `<span class="spec-pill">${t}</span>`).join('')}
            </div>
            ${
              project.metaStat
                ? `<div style="margin-top:16px;padding-top:12px;border-top:1px solid var(--border-color);font-family:var(--font-mono);font-size:10.5px;color:var(--ink-muted);">${project.metaStat}</div>`
                : ''
            }
          </div>
        </div>

        <div class="modal-actions">
          <a
            href="${waUrl}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn-primary"
            data-cursor="OPEN WHATSAPP"
          >Discuss a Similar Build on WhatsApp ↗</a>
          ${
            project.liveUrl
              ? `<a
                  href="${project.liveUrl}"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="btn btn-secondary"
                  data-cursor="INSPECT ↗"
                >${project.liveLabel ?? 'Open Live Demo ↗'}</a>`
              : ''
          }
        </div>
      </div>
    `;

    backdrop.classList.add('open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    const closeBtn = sheet.querySelector<HTMLButtonElement>('#modal-close-btn');
    closeBtn?.addEventListener('click', closeModal, { once: true });
    closeBtn?.focus();
  };

  const renderCards = (category: ProjectCategory): void => {
    const filtered =
      category === 'All'
        ? PORTFOLIO_PROJECTS
        : PORTFOLIO_PROJECTS.filter((p) => p.category === category);

    gridContainer.innerHTML = filtered
      .map(
        (project) => `
          <button
            type="button"
            class="project-card"
            data-project-id="${project.id}"
            data-cursor="INSPECT ↗"
          >
            <div class="project-preview dot-grid-dense">
              ${
                project.imageUrl
                  ? `<img src="${project.imageUrl}" alt="${project.title}" loading="lazy" />`
                  : renderPreviewArtwork(project.previewVariant)
              }
              <span class="project-status-badge">${project.status}</span>
              <span class="project-year-badge">${project.year}</span>
            </div>
            <div class="project-body">
              <div class="project-meta-row">
                <span>${project.category}</span>
                <span>${project.accentTag}</span>
              </div>
              <h3 class="project-title">${project.title}</h3>
              <p class="project-summary">${project.summary}</p>
              <div class="project-card-footer">
                <span style="color:var(--ink-muted);">${project.metaStat ?? project.techStack.slice(0, 2).join(' · ')}</span>
                <span class="inspect-cue">INSPECT ↗</span>
              </div>
            </div>
          </button>
        `
      )
      .join('');
  };

  renderCards(activeCategory);

  const onFilterClick = (e: Event): void => {
    const btn = (e.target as HTMLElement | null)?.closest<HTMLButtonElement>(
      '[data-category]'
    );
    if (!btn) return;
    const nextCategory = btn.getAttribute('data-category') as ProjectCategory;
    if (nextCategory === activeCategory) return;

    activeCategory = nextCategory;
    filterContainer
      .querySelectorAll<HTMLButtonElement>('.filter-pill')
      .forEach((pill) => {
        const isActive = pill.getAttribute('data-category') === activeCategory;
        pill.classList.toggle('active', isActive);
        pill.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });

    // Smooth animated transition
    const existingCards =
      gridContainer.querySelectorAll<HTMLElement>('.project-card');
    existingCards.forEach((card) => card.classList.add('filtering-out'));

    window.setTimeout(() => {
      renderCards(activeCategory);
    }, 150);
  };

  const onCardClick = (e: Event): void => {
    const card = (e.target as HTMLElement | null)?.closest<HTMLElement>(
      '[data-project-id]'
    );
    if (!card) return;
    const id = card.getAttribute('data-project-id');
    const project = PORTFOLIO_PROJECTS.find((p) => p.id === id);
    if (project) {
      openModal(project);
    }
  };

  const onBackdropClick = (e: MouseEvent): void => {
    if (e.target === backdrop) {
      closeModal();
    }
  };

  const onKeyDown = (e: KeyboardEvent): void => {
    if (e.key === 'Escape' && backdrop.classList.contains('open')) {
      closeModal();
    }
  };

  filterContainer.addEventListener('click', onFilterClick);
  gridContainer.addEventListener('click', onCardClick);
  backdrop.addEventListener('click', onBackdropClick);
  document.addEventListener('keydown', onKeyDown);

  return () => {
    filterContainer.removeEventListener('click', onFilterClick);
    gridContainer.removeEventListener('click', onCardClick);
    backdrop.removeEventListener('click', onBackdropClick);
    document.removeEventListener('keydown', onKeyDown);
    backdrop.remove();
  };
}
