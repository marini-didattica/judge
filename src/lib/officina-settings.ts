export type ThemeName = 'light' | 'sepia' | 'dark';
export type FontName = 'officina' | 'atkinson' | 'dyslexic' | 'system';
export type SizeName = 1 | 2 | 3 | 4;
export type SpacingName = 'normal' | 'wide' | 'extra';
export type AlignName = 'left' | 'justify';

export interface Settings {
  theme: ThemeName;
  font: FontName;
  size: SizeName;
  spacing: SpacingName;
  align: AlignName;
}

const STORAGE_KEY = 'officina3-settings';
const SHARED_COOKIE_NAME = 'officina3-settings';
const SHARED_COOKIE_DOMAIN = '.didattica.mattia-marini.com';
const SHARED_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;
const DEFAULTS: Settings = {
  theme: 'dark',
  font: 'officina',
  size: 2,
  spacing: 'normal',
  align: 'left',
};
const THEMES: ThemeName[] = ['light', 'sepia', 'dark'];
const FONTS: FontName[] = ['officina', 'atkinson', 'dyslexic', 'system'];
const SIZES: SizeName[] = [1, 2, 3, 4];
const SPACINGS: SpacingName[] = ['normal', 'wide', 'extra'];
const ALIGNS: AlignName[] = ['left', 'justify'];
const THEME_LABELS: Record<ThemeName, string> = {
  light: 'Giorno',
  sepia: 'Seppia',
  dark: 'Notte',
};

function normalizeSettings(value: unknown): Settings {
  const parsed = (value && typeof value === 'object' ? value : {}) as Partial<Settings>;
  return {
    theme: THEMES.includes(parsed.theme as ThemeName) ? (parsed.theme as ThemeName) : DEFAULTS.theme,
    font: FONTS.includes(parsed.font as FontName) ? (parsed.font as FontName) : DEFAULTS.font,
    size: SIZES.includes(parsed.size as SizeName) ? (parsed.size as SizeName) : DEFAULTS.size,
    spacing: SPACINGS.includes(parsed.spacing as SpacingName)
      ? (parsed.spacing as SpacingName)
      : DEFAULTS.spacing,
    align: ALIGNS.includes(parsed.align as AlignName) ? (parsed.align as AlignName) : DEFAULTS.align,
  };
}

function isSharedHost(): boolean {
  if (typeof window === 'undefined') return false;
  const host = window.location.hostname;
  return host === 'didattica.mattia-marini.com' || host.endsWith('.didattica.mattia-marini.com');
}

function readSharedSettings(): Settings | null {
  if (!isSharedHost()) return null;
  try {
    const prefix = `${SHARED_COOKIE_NAME}=`;
    for (const part of document.cookie.split(';')) {
      const entry = part.trim();
      if (!entry.startsWith(prefix)) continue;
      return normalizeSettings(JSON.parse(decodeURIComponent(entry.slice(prefix.length))));
    }
  } catch {
    // Ignore malformed cookies and fall back to localStorage.
  }
  return null;
}

function readLocalSettings(): Settings | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return normalizeSettings(JSON.parse(raw));
  } catch {
    return null;
  }
}

function writeLocalSettings(value: Settings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage can be unavailable in some private contexts.
  }
}

function writeSharedSettings(value: Settings): void {
  if (!isSharedHost()) return;
  try {
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    const encoded = encodeURIComponent(JSON.stringify(value));
    document.cookie = `${SHARED_COOKIE_NAME}=${encoded}; Domain=${SHARED_COOKIE_DOMAIN}; Path=/; Max-Age=${SHARED_COOKIE_MAX_AGE}; SameSite=Lax${secure}`;
  } catch {
    // Cookies can be unavailable in restricted browsing contexts.
  }
}

function sameSettings(a: Settings, b: Settings): boolean {
  return (
    a.theme === b.theme &&
    a.font === b.font &&
    a.size === b.size &&
    a.spacing === b.spacing &&
    a.align === b.align
  );
}

function loadSettings(): Settings {
  const shared = readSharedSettings();
  if (shared) return shared;
  const local = readLocalSettings();
  if (local) {
    // Migrate settings saved before cross-site sync existed.
    writeSharedSettings(local);
    return local;
  }
  return { ...DEFAULTS };
}

let current: Settings = loadSettings();

export function applySettings(value: Settings): void {
  const html = document.documentElement;
  html.dataset.theme = value.theme;
  html.dataset.font = value.font;
  html.dataset.size = String(value.size);
  html.dataset.spacing = value.spacing;
  html.dataset.align = value.align;
  // Legacy .dark class: keeps Tailwind dark: selectors and Monaco in sync.
  html.classList.toggle('dark', value.theme === 'dark');
  html.style.colorScheme = value.theme === 'dark' ? 'dark' : 'light';
}

function persist(): void {
  writeLocalSettings(current);
  writeSharedSettings(current);
}

function themeIcon(theme: ThemeName): string {
  if (theme === 'dark') {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  }
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5z"/></svg>';
}

function syncThemeButton(): void {
  const button = document.querySelector<HTMLButtonElement>('[data-theme-toggle]');
  if (!button) return;
  const theme = current.theme;
  button.innerHTML = `${themeIcon(theme)}<span class="o-theme-label">${THEME_LABELS[theme]}</span>`;
  button.setAttribute('aria-label', `Cambia tema, attuale: ${THEME_LABELS[theme].toLowerCase()}`);
}

function syncUI(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-setting]').forEach((button) => {
    const key = button.dataset.setting as keyof Settings;
    const active = String(current[key]) === button.dataset.value;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  const panel = document.querySelector<HTMLElement>('[data-settings-panel]');
  const trigger = document.querySelector<HTMLElement>('[data-settings-open]');
  if (panel && trigger) trigger.setAttribute('aria-expanded', String(!panel.hidden));
  syncThemeButton();
}

function update(partial: Partial<Settings>): void {
  current = { ...current, ...partial };
  applySettings(current);
  persist();
  syncUI();
}

function syncFromSharedSettings(): void {
  const shared = readSharedSettings();
  if (!shared || sameSettings(shared, current)) return;
  current = shared;
  applySettings(current);
  writeLocalSettings(current);
  syncUI();
}

function syncFromLocalSettings(): void {
  const local = readLocalSettings();
  if (!local || sameSettings(local, current)) return;
  current = local;
  applySettings(current);
  syncUI();
}

function registerSharedSync(): void {
  window.addEventListener('focus', syncFromSharedSettings);
  window.addEventListener('pageshow', syncFromSharedSettings);
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') syncFromSharedSettings();
  });
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY) return;
    if (readSharedSettings()) syncFromSharedSettings();
    else syncFromLocalSettings();
  });
}

function openPanel(): void {
  const backdrop = document.querySelector<HTMLElement>('.o-settings-backdrop');
  const panel = document.querySelector<HTMLElement>('.o-settings-panel');
  const trigger = document.querySelector<HTMLElement>('[data-settings-open]');
  if (!backdrop || !panel) return;
  backdrop.hidden = false;
  panel.hidden = false;
  trigger?.setAttribute('aria-expanded', 'true');
  panel.querySelector<HTMLElement>('.o-icon-btn')?.focus();
}

function closePanel(): void {
  const backdrop = document.querySelector<HTMLElement>('.o-settings-backdrop');
  const panel = document.querySelector<HTMLElement>('.o-settings-panel');
  const trigger = document.querySelector<HTMLElement>('[data-settings-open]');
  if (!backdrop || !panel) return;
  backdrop.hidden = true;
  panel.hidden = true;
  trigger?.setAttribute('aria-expanded', 'false');
  trigger?.focus();
}

let initialized = false;

export function initOfficinaSettings(): void {
  if (initialized) {
    syncFromSharedSettings();
    applySettings(current);
    syncUI();
    return;
  }
  initialized = true;

  current = loadSettings();
  applySettings(current);
  syncUI();
  registerSharedSync();

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;

    if (target.closest('[data-settings-open]')) {
      openPanel();
      return;
    }
    if (target.closest('[data-settings-close]')) {
      closePanel();
      return;
    }

    const settingButton = target.closest<HTMLButtonElement>('[data-setting]');
    if (settingButton) {
      const key = settingButton.dataset.setting as keyof Settings;
      const raw = settingButton.dataset.value ?? '';
      const value = key === 'size' ? Number(raw) : raw;
      update({ [key]: value } as unknown as Partial<Settings>);
      return;
    }

    if (target.closest('[data-settings-reset]')) {
      update({ ...DEFAULTS });
      return;
    }

    const themeButton = target.closest<HTMLButtonElement>('[data-theme-toggle]');
    if (themeButton) {
      const next = THEMES[(THEMES.indexOf(current.theme) + 1) % THEMES.length];
      update({ theme: next });
    }
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const panel = document.querySelector<HTMLElement>('[data-settings-panel]');
    if (panel && !panel.hidden) closePanel();
  });
}
