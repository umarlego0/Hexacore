export type ThemeMode = 'cream' | 'obsidian';

const STORAGE_KEY = 'hexacore-theme';

type ThemeListener = (theme: ThemeMode) => void;

const listeners = new Set<ThemeListener>();

export function getCurrentTheme(): ThemeMode {
  const attr = document.documentElement.getAttribute('data-theme');
  return attr === 'obsidian' ? 'obsidian' : 'cream';
}

export function applyTheme(theme: ThemeMode, persist = true): void {
  const isObsidian = theme === 'obsidian';
  const root = document.documentElement;

  root.setAttribute('data-theme', theme);
  root.style.colorScheme = isObsidian ? 'dark' : 'light';

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', isObsidian ? '#111111' : '#faf7f2');
  }

  const metaColorScheme = document.querySelector('meta[name="color-scheme"]');
  if (metaColorScheme) {
    metaColorScheme.setAttribute('content', isObsidian ? 'dark' : 'light');
  }

  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Ignore storage quota or privacy mode errors
    }
  }

  listeners.forEach((fn) => fn(theme));
}

export function toggleTheme(): ThemeMode {
  const next: ThemeMode = getCurrentTheme() === 'cream' ? 'obsidian' : 'cream';
  applyTheme(next, true);
  return next;
}

export function onThemeChange(listener: ThemeListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function initThemeToggle(buttonEl: HTMLButtonElement): () => void {
  const syncButton = (theme: ThemeMode): void => {
    const isObsidian = theme === 'obsidian';
    buttonEl.setAttribute(
      'aria-label',
      isObsidian ? 'Switch to Cream light theme' : 'Switch to Obsidian dark theme'
    );
    buttonEl.setAttribute('aria-pressed', isObsidian ? 'true' : 'false');
    buttonEl.setAttribute('title', isObsidian ? 'Cream Mode' : 'Obsidian Mode');
    buttonEl.innerHTML = isObsidian
      ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4"/>
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>
        </svg>`
      : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>`;
  };

  // Sync explicit color-scheme and button state immediately on load
  applyTheme(getCurrentTheme(), false);
  syncButton(getCurrentTheme());

  const handleClick = (e: Event): void => {
    e.stopPropagation();
    toggleTheme();
  };

  buttonEl.addEventListener('click', handleClick);
  const unsubscribe = onThemeChange(syncButton);

  return () => {
    buttonEl.removeEventListener('click', handleClick);
    unsubscribe();
  };
}
