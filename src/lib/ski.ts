/** The temporary Skiing section can be taken off Home (it stays in search). */
export const skiHidden = () => { try { return localStorage.getItem('gymforge_ski') === 'off'; } catch { return false; } };
export const setSkiHidden = (off: boolean) => { try { if (off) localStorage.setItem('gymforge_ski', 'off'); else localStorage.removeItem('gymforge_ski'); } catch { /* private mode */ } };
