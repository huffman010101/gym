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
  return plain() ? 'cobalt' : 'arc';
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
  // Summit and Clean have no Bat, Cave or Aura.
  if (plain()) return false;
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
 * Look: 'summit' (the default since v119 — the mountain on Home, extra-wide
 * titles, charcoal cards, muscle figures, a tinted picture per section),
 * 'clean' (flat black and grey, no art), 'modern' (glass cards, the Bat, Cave
 * and Aura skins, a floating dock) or 'hud' (the original J.A.R.V.I.S. grid).
 * Summit is built on Clean: it sets html[data-look="clean"] plus
 * html[data-summit], so it inherits every clean rule and index.css only adds
 * what differs. The key is new on purpose, so an older choice does not hide it.
 */
const LOOK_KEY = 'gymforge_look3';
export type Look = 'summit' | 'clean' | 'modern' | 'hud';
export function currentLook(): Look {
  try { const l = localStorage.getItem(LOOK_KEY); return l === 'hud' || l === 'modern' || l === 'clean' ? l : 'summit'; } catch { return 'summit'; }
}
/** Summit or Clean: the two that share one simple layout (sentence case, full-width tab bar, no skins, no boot screen). */
export const plain = () => { const l = currentLook(); return l === 'summit' || l === 'clean'; };
export const summit = () => currentLook() === 'summit';
function applyLook(l: Look) {
  const d = document.documentElement.dataset;
  d.look = l === 'summit' ? 'clean' : l;
  if (l === 'summit') d.summit = ''; else delete d.summit;
}
export function setLook(l: Look) {
  try { localStorage.setItem(LOOK_KEY, l); } catch { /* quota */ }
  applyLook(l);
  applyTheme(currentTheme()); // the default colour depends on the look
}

/** Apply the saved theme and look now, and again whenever sync pulls another device's choice. */
export function startTheme() {
  const apply = () => { applyTheme(currentTheme()); applyLook(currentLook()); };
  apply();
  window.addEventListener('gymforge-synced', apply);
}
