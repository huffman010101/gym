/*
 * J.A.R.V.I.S. colour schemes. The palettes themselves are generated as CSS
 * variables by tailwind.config.js (THEMES there — keep the ids in step); this
 * file names them, holds the preview swatches and applies the choice by
 * setting html[data-theme]. The choice is a gymforge_* key, so it syncs.
 */

export interface Theme { id: string; name: string; line: string; a: string; g: string; bg: string }

export const THEMES: Theme[] = [
  { id: 'cobalt', name: 'Clean Blue', line: 'One clear blue on black. The default.', a: '#2f9bff', g: '#2f9bff', bg: '#000000' },
  { id: 'arc', name: 'Arc Reactor', line: 'The original. Reactor cyan with Stark gold.', a: '#22d3ee', g: '#eab308', bg: '#04121a' },
  { id: 'mark3', name: 'Mark III', line: 'Hot-rod orange and gold — the suit itself.', a: '#fb923c', g: '#facc15', bg: '#180c04' },
  { id: 'vibranium', name: 'Vibranium', line: 'Royal violet with brushed silver.', a: '#a78bfa', g: '#cbd5e1', bg: '#0e0a1c' },
  { id: 'gamma', name: 'Gamma', line: 'Radioactive lime with purple. Loud.', a: '#a3e635', g: '#a78bfa', bg: '#0b1404' },
  { id: 'stealth', name: 'Stealth', line: 'Silver and ice blue. Quiet, serious, night mode.', a: '#94a3b8', g: '#38bdf8', bg: '#0a0d12' },
  { id: 'ultraviolet', name: 'Ultraviolet', line: 'Magenta with cyan — synthwave HUD.', a: '#e879f9', g: '#22d3ee', bg: '#160a1a' },
  { id: 'deepsea', name: 'Deep Sea', line: 'Electric blue with teal. Calm focus.', a: '#60a5fa', g: '#2dd4bf', bg: '#050c1c' },
];

const KEY = 'gymforge_theme';

export function currentTheme(): string {
  try {
    const t = localStorage.getItem(KEY);
    if (t && THEMES.some(x => x.id === t)) return t;
  } catch { /* ignore */ }
  return currentLook() === 'clean' ? 'cobalt' : 'arc';
}

export function applyTheme(id: string) {
  document.documentElement.dataset.theme = id;
}

export function setTheme(id: string) {
  try { localStorage.setItem(KEY, id); } catch { /* quota */ }
  applyTheme(id);
}

/*
 * Section skins — Gym (bat), Mind (cave), Looks (aura). On by default; the
 * theme picker can turn them off so every section follows the chosen theme.
 */
const SKINS_KEY = 'gymforge_skins';
export function skinsOn(): boolean {
  // The clean look is plain everywhere: no section art.
  if (currentLook() === 'clean') return false;
  try { return localStorage.getItem(SKINS_KEY) !== 'off'; } catch { return true; }
}
export function setSkins(on: boolean) {
  try { localStorage.setItem(SKINS_KEY, on ? 'on' : 'off'); } catch { /* quota */ }
}
/** The data-skin value a page root sets to wear its skin, or undefined when skins are off. */
export function skin(id: 'bat' | 'cave' | 'aura'): string | undefined {
  return skinsOn() ? id : undefined;
}

/*
 * Look: 'clean' (the default since v116 — flat black and grey, one accent,
 * the phone's own font, no section art), 'modern' (glass cards, the Bat, Cave
 * and Aura skins, a floating dock) or 'hud' (the original J.A.R.V.I.S. grid).
 * Set as html[data-look]; the styling lives in index.css. The key is new on
 * purpose, so a choice made before 'clean' existed does not hide it.
 */
const LOOK_KEY = 'gymforge_look2';
export type Look = 'clean' | 'modern' | 'hud';
export function currentLook(): Look {
  try { const l = localStorage.getItem(LOOK_KEY); return l === 'hud' || l === 'modern' ? l : 'clean'; } catch { return 'clean'; }
}
export function setLook(l: Look) {
  try { localStorage.setItem(LOOK_KEY, l); } catch { /* quota */ }
  document.documentElement.dataset.look = l;
  applyTheme(currentTheme()); // the default colour depends on the look
}

/** Apply the saved theme and look now, and again whenever sync pulls another device's choice. */
export function startTheme() {
  const apply = () => { applyTheme(currentTheme()); document.documentElement.dataset.look = currentLook(); };
  apply();
  window.addEventListener('gymforge-synced', apply);
}
