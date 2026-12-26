import { HashRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useState, useEffect, Fragment, lazy, Suspense, type ComponentType } from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import Home from './pages/Home';
import ApiKeySetup from './components/ApiKeySetup';
import { JarvisBoot } from './components/Jarvis';
import { getApiKey } from './lib/anthropic';

/*
 * Home is in the first download; every other section is its own file, fetched when the app is idle (see preload).
 * All of them are precached, so they still open offline. If a file has gone because a new version was just released,
 * reload once to pick up the new one instead of showing an error.
 */
const LOADERS: (() => Promise<{ default: ComponentType }>)[] = [];
function page(load: () => Promise<{ default: ComponentType }>) {
  LOADERS.push(load);
  return lazy(() => load().catch(e => {
    const last = Number(sessionStorage.getItem('gymforge_chunk_reload') ?? 0);
    if (!navigator.onLine || Date.now() - last < 60_000) throw e;
    sessionStorage.setItem('gymforge_chunk_reload', String(Date.now()));
    window.location.reload();
    return new Promise<never>(() => {});
  }));
}
const Quiz = page(() => import('./pages/Quiz'));
const Programs = page(() => import('./pages/Programs'));
const LooksMax = page(() => import('./pages/LooksMax'));
const Combat = page(() => import('./pages/Combat'));
const Mind = page(() => import('./pages/Mind'));
const Football = page(() => import('./pages/Football'));
const Padel = page(() => import('./pages/Padel'));
const Ski = page(() => import('./pages/Ski')); // temporary
const Money = page(() => import('./pages/Money'));
const Uni = page(() => import('./pages/Uni'));
const Knowledge = page(() => import('./pages/Knowledge'));
const CheatSheet = page(() => import('./pages/CheatSheet'));
const Backtest = page(() => import('./pages/Backtest'));
const VideoNotes = page(() => import('./pages/VideoNotes'));

/** Fetch the other sections once Home is up, so tapping one is instant. */
function usePreload() {
  useEffect(() => {
    const t = setTimeout(() => { LOADERS.forEach(l => { l().catch(() => {}); }); }, 1500);
    return () => clearTimeout(t);
  }, []);
}

// Opening a section should start at its top, not wherever the last screen was scrolled.
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

function OfflineBanner() {
  const [offline, setOffline] = useState(!navigator.onLine);
  useEffect(() => {
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, []);
  if (!offline) return null;
  return (
    <div className="fixed top-0 left-0 right-0 z-[100] bg-amber-500 text-black text-center text-[12px] font-bold py-1.5 px-4">
      Offline — guides, workouts and your logs all work. AI features need signal.
    </div>
  );
}

// When another device's changes land, remount the pages so they re-read
// storage — but never while you are typing, and keep the scroll position.
function useSyncEpoch() {
  const [epoch, setEpoch] = useState(0);
  useEffect(() => {
    const bump = () => {
      const el = document.activeElement;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT')) {
        el.addEventListener('blur', bump, { once: true });
        return;
      }
      const y = window.scrollY;
      setEpoch(e => e + 1);
      requestAnimationFrame(() => window.scrollTo(0, y));
    };
    window.addEventListener('gymforge-synced', bump);
    return () => window.removeEventListener('gymforge-synced', bump);
  }, []);
  return epoch;
}

export default function App() {
  const [hasKey, setHasKey] = useState(false);
  const epoch = useSyncEpoch();
  usePreload();

  useEffect(() => {
    setHasKey(!!getApiKey());
  }, []);

  return (
    <ErrorBoundary>
      <HashRouter>
      <ScrollToTop />
      <OfflineBanner />
      <JarvisBoot />
      {!hasKey && <ApiKeySetup onSet={() => setHasKey(true)} />}
      <Fragment key={epoch}>
      <Suspense fallback={<div className="min-h-screen" aria-busy="true" />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/quiz" element={<Quiz />} />
        {/* AI Plan, Food Log and Physique are tabs of Gym now; old links still land. */}
        <Route path="/plan" element={<Navigate to="/programs?tab=ai" replace />} />
        <Route path="/programs" element={<Programs />} />
        <Route path="/food" element={<Navigate to="/programs?tab=food" replace />} />
        <Route path="/physique" element={<Navigate to="/programs?tab=physique" replace />} />
        <Route path="/looksmax" element={<LooksMax />} />
        <Route path="/combat" element={<Combat />} />
        <Route path="/mind" element={<Mind />} />
        <Route path="/football" element={<Football />} />
        <Route path="/padel" element={<Padel />} />
        <Route path="/ski" element={<Ski />} />
        <Route path="/money" element={<Money />} />
        <Route path="/uni" element={<Uni />} />
        <Route path="/feed" element={<Navigate to="/" replace />} />
        <Route path="/knowledge" element={<Knowledge />} />
        <Route path="/cheatsheet" element={<CheatSheet />} />
        <Route path="/backtest" element={<Backtest />} />
        <Route path="/videonotes" element={<VideoNotes />} />
      </Routes>
      </Suspense>
      </Fragment>
    </HashRouter>
    </ErrorBoundary>
  );
}
