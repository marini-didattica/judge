export type ThemeName = 'light' | 'sepia' | 'dark';
export type FontName = 'officina' | 'atkinson' | 'dyslexic' | 'system';
export type SizeName = 1 | 2 | 3 | 4;
export type SpacingName = 'normal' | 'wide' | 'extra';
export type AlignName = 'left' | 'justify';
export type LayoutName = 'wide' | 'column';

export interface Settings {
  theme: ThemeName;
  font: FontName;
  size: SizeName;
  spacing: SpacingName;
  align: AlignName;
  layout: LayoutName;
}

const STORAGE_KEY = 'officina3-settings';
const DEFAULTS: Settings = {
  theme: 'dark',
  font: 'officina',
  size: 2,
  spacing: 'normal',
  align: 'left',
  layout: 'wide',
};
const THEMES: ThemeName[] = ['light', 'sepia', 'dark'];
const FONTS: FontName[] = ['officina', 'atkinson', 'dyslexic', 'system'];
const SIZES: SizeName[] = [1, 2, 3, 4];
const SPACINGS: SpacingName[] = ['normal', 'wide', 'extra'];
const ALIGNS: AlignName[] = ['left', 'justify'];
const LAYOUTS: LayoutName[] = ['wide', 'column'];
const THEME_LABELS: Record<ThemeName, string> = {
  light: 'Giorno',
  sepia: 'Seppia',
  dark: 'Notte',
};

let current: Settings = loadSettings();

function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULTS };
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      theme: THEMES.includes(parsed.theme as ThemeName) ? (parsed.theme as ThemeName) : DEFAULTS.theme,
      font: FONTS.includes(parsed.font as FontName) ? (parsed.font as FontName) : DEFAULTS.font,
      size: SIZES.includes(parsed.size as SizeName) ? (parsed.size as SizeName) : DEFAULTS.size,
      spacing: SPACINGS.includes(parsed.spacing as SpacingName)
        ? (parsed.spacing as SpacingName)
        : DEFAULTS.spacing,
      align: ALIGNS.includes(parsed.align as AlignName) ? (parsed.align as AlignName) : DEFAULTS.align,
      layout: LAYOUTS.includes(parsed.layout as LayoutName)
        ? (parsed.layout as LayoutName)
        : DEFAULTS.layout,
    };
  } catch {
    return { ...DEFAULTS };
  }
}

export function applySettings(value: Settings): void {
  const html = document.documentElement;
  html.dataset.theme = value.theme;
  html.dataset.font = value.font;
  html.dataset.size = String(value.size);
  html.dataset.spacing = value.spacing;
  html.dataset.align = value.align;
  html.dataset.layout = value.layout;
  // Legacy .dark class: keeps Tailwind dark: selectors and Monaco in sync.
  html.classList.toggle('dark', value.theme === 'dark');
  html.style.colorScheme = value.theme === 'dark' ? 'dark' : 'light';
}

function persist(): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(current));
  } catch {
    // Storage can be unavailable in some private contexts.
  }
}

function themeIcon(theme: ThemeName): string {
  if (theme === 'dark') {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  }
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 15.5A8.5 8.5 0 0 1 8.5 4 8.5 8.5 0 1 0 20 15.5z"/></svg>';
}

function layoutIcon(layout: LayoutName): string {
  if (layout === 'wide') {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="7" height="16" rx="1"/><rect x="13" y="4" width="8" height="7" rx="1"/><rect x="13" y="13" width="8" height="7" rx="1"/></svg>';
  }
  return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="6" height="16" rx="1"/><rect x="12" y="4" width="9" height="16" rx="1"/></svg>';
}

const LAYOUT_LABELS: Record<LayoutName, string> = {
  wide: 'Vista larga',
  column: 'Colonna singola',
};

function syncLayoutButton(): void {
  const button = document.querySelector<HTMLButtonElement>('[data-layout-toggle]');
  if (!button) return;
  const layout = current.layout;
  const next: LayoutName = layout === 'wide' ? 'column' : 'wide';
  const icon = button.querySelector<HTMLElement>('[data-layout-icon]');
  const label = button.querySelector<HTMLElement>('.o-layout-label');
  if (icon) icon.innerHTML = layoutIcon(layout);
  if (label) label.textContent = LAYOUT_LABELS[layout];
  button.setAttribute('aria-label', `Cambia disposizione, attuale: ${LAYOUT_LABELS[layout].toLowerCase()}`);
  button.setAttribute('title', `Passa a: ${LAYOUT_LABELS[next]}`);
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
  syncLayoutButton();
  syncThemeButton();
}

function update(partial: Partial<Settings>): void {
  current = { ...current, ...partial };
  applySettings(current);
  persist();
  syncUI();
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
    applySettings(current);
    syncUI();
    return;
  }
  initialized = true;

  current = loadSettings();
  applySettings(current);
  syncUI();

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

    const layoutButton = target.closest<HTMLButtonElement>('[data-layout-toggle]');
    if (layoutButton) {
      const next: LayoutName = current.layout === 'wide' ? 'column' : 'wide';
      update({ layout: next });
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
