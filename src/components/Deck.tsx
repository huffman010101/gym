import { Children, Fragment, isValidElement, useEffect, useRef, useState, type ReactElement, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, ArrowUpRight, type LucideIcon } from 'lucide-react';
import Videos from './Video';
import type { VidSet } from '../data/videos';
import Body from './Body';
import { topicLook } from './topicLook';

/*
 * The card pattern used across the app (v120): a grid of short cards, and a full-screen sheet with the detail when one is
 * tapped. Wrap <Topic>s in a <Deck>. Topics are only data there: the Deck draws them, so their sheets get previous / next.
 */

/** Full-screen page over the current one. Escape, the back gesture and ‹ all close it, and the page below keeps its place. */
export function Sheet({ title, onClose, nav, children }: { title: string; onClose: () => void; nav?: ReactNode; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null), close = useRef(onClose); close.current = onClose;
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null, over = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // One history entry, so "back" closes the sheet and not the page.
    if (!history.state?.sheet) history.pushState({ ...history.state, sheet: true }, '');
    const pop = () => close.current(), key = (e: KeyboardEvent) => { if (e.key === 'Escape') history.back(); };
    window.addEventListener('popstate', pop); window.addEventListener('keydown', key);
    box.current?.focus({ preventScroll: true });
    return () => { document.body.style.overflow = over; window.removeEventListener('popstate', pop); window.removeEventListener('keydown', key); was?.focus?.({ preventScroll: true }); };
  }, []);
  useEffect(() => { box.current?.scrollTo(0, 0); }, [title]);
  return createPortal(
    <div ref={box} tabIndex={-1} role="dialog" aria-modal="true" aria-label={title} data-testid="sheet" className="deck-sheet fixed inset-0 z-[9990] overflow-y-auto overscroll-contain text-white outline-none">
      <div className="max-w-2xl mx-auto min-h-full flex flex-col pb-[calc(env(safe-area-inset-bottom)+28px)]">
        <div className="deck-bar sticky top-0 z-20 flex items-center justify-between gap-3 px-3 pt-[calc(env(safe-area-inset-top)+6px)] pb-1.5">
          <button onClick={() => history.back()} aria-label="Close" className="h-11 pr-3 inline-flex items-center gap-0.5 text-[15px] font-semibold text-cyan-300"><ChevronLeft size={22} /> Back</button>
          {nav}
        </div>
        {children}
      </div>
    </div>, document.body);
}

export function SheetNav({ i, n, go }: { i: number; n: number; go: (i: number) => void }) {
  const b = 'w-11 h-11 inline-flex items-center justify-center rounded-full text-gray-200 disabled:opacity-25';
  return (
    <span className="flex items-center text-[13px] text-gray-400 tabular-nums">
      <button className={b} disabled={i <= 0} onClick={() => go(i - 1)} aria-label="Previous"><ChevronLeft size={20} /></button>
      {i + 1} / {n}
      <button className={b} disabled={i >= n - 1} onClick={() => go(i + 1)} aria-label="Next"><ChevronRight size={20} /></button>
    </span>
  );
}

export interface TopicProps {
  title: string; tag?: string; items?: readonly (readonly [string, string])[]; children?: ReactNode;
  vids?: VidSet; mirror?: boolean;
  icon?: LucideIcon;
  /** A picture or figure for the card, drawn bottom right. */
  art?: ReactNode;
  /** Full-width card. */
  wide?: boolean;
}

/** One card. A Deck draws the topics inside it; on its own it is a full-width card. */
export function Topic(p: TopicProps) { return <Deck><Topic {...p} wide /></Deck>; }
/** Lets a page's own helper (Fold, Block…) be a card too: give it `asTopic`, which turns its props into a topic's. */
type Helper = { asTopic?: (p: unknown) => TopicProps | TopicProps[] };
type Kid = { topic?: TopicProps; node?: ReactElement };
/** The Deck's children in order, with fragments opened up and each helper turned into the card (or cards) it stands for. */
const kidsOf = (children: ReactNode): Kid[] => (Children.toArray(children).filter(isValidElement) as ReactElement[]).flatMap((k): Kid[] => {
  if (k.type === Fragment) return kidsOf((k.props as { children?: ReactNode }).children);
  if (k.type === Topic) return [{ topic: k.props as TopicProps }];
  const as = typeof k.type === 'function' ? (k.type as Helper).asTopic : undefined;
  return as ? [as(k.props)].flat().map(topic => ({ topic })) : [{ node: k }];
});
/** "Shrimping — the escape that matters": the part before the dash is the title, the rest helps the tag. */
const up = (t: string) => t && t[0].toUpperCase() + t.slice(1);
const split = (p: TopicProps) => {
  const num = /^(?:Step )?(\d+)(?:\. | — )/.exec(p.title), name = p.title.replace(/^(Step \d+|Actually do this) — |^\d+\. /, '');
  const [h, ...r] = name.split(' — ');
  return { h: up(h), num: num?.[1], sub: [up(r.join(' — ')), p.tag].filter(Boolean).join('. ') };
};

function TopicCard({ p, n, onOpen }: { p: TopicProps; n?: number; onOpen: () => void }) {
  const { h, sub, num } = split(p), look = topicLook(p.title), I = n || num ? undefined : p.icon ?? look.icon, body = look.body;
  const art = p.art ?? (body && <Body side={body.side} crop={body.crop} sets={body.sets} className="deck-body" />), tag = p.tag || sub || p.items?.slice(0, 3).map(x => x[0].replace(/[.:]$/, '')).join(' · ');
  return (
    <button onClick={onOpen} data-topic={p.title} className={`deck-card ${p.wide ? 'col-span-2' : ''} ${art ? 'has-art' : ''}`}>
      <span className="flex items-start justify-between w-full">
        <span className="deck-mark">{I ? <I size={17} /> : num ?? n}</span>
        <ArrowUpRight size={15} className="text-gray-500 flex-shrink-0" />
      </span>
      <span className="deck-title">{h}</span>
      {tag && <span className="deck-tag">{tag}</span>}
      {art && <span className="deck-art" aria-hidden>{art}</span>}
    </button>
  );
}

export function Points({ items }: { items: readonly (readonly [string, string])[] }) {
  return (
    <div className="space-y-2.5">
      {items.map(([t, d]) => (
        <div key={t} className="deck-point">
          <p className="text-[15px] font-semibold text-white leading-snug">{t}</p>
          <p className="text-[14px] text-gray-300 leading-relaxed mt-1">{d}</p>
        </div>
      ))}
    </div>
  );
}

export default function Deck({ children, numbered = false }: { children: ReactNode; numbered?: boolean }) {
  const [open, setOpen] = useState<number | null>(null);
  const kids = kidsOf(children), asTopics = kids.map(k => k.topic), topics = asTopics.filter((t): t is TopicProps => !!t);
  const t = open !== null ? topics[open] : undefined, head = t && split(t);
  // In each run of cards an odd last one goes full width, so a row never ends on a gap.
  const wide = new Set<number>(); let run = 0;
  asTopics.forEach((x, i) => { if (!x || x.wide) { run = 0; return; } run++; const nx = asTopics[i + 1]; if (run % 2 && (!nx || nx.wide)) wide.add(i); });
  let n = -1;
  return (
    <div className="grid grid-cols-2 gap-2.5 fade-up" data-testid="deck">
      {kids.map((k, i) => {
        const p = asTopics[i];
        if (!p) return <div key={k.node!.key ?? i} className="col-span-2 min-w-0 empty:hidden">{k.node}</div>;
        const at = ++n;
        return <TopicCard key={p.title} p={wide.has(i) ? { ...p, wide: true } : p} n={numbered && topics.length > 1 ? at + 1 : undefined} onOpen={() => setOpen(at)} />;
      })}
      {t && (
        <Sheet title={t.title} onClose={() => setOpen(null)} nav={topics.length > 1 ? <SheetNav i={open!} n={topics.length} go={setOpen} /> : undefined}>
          <div className="px-5 pt-3 flex-1">
            <h2 className="deck-h">{head!.h}</h2>
            {head!.sub && <p className="text-[15px] text-gray-400 leading-snug mt-2">{head!.sub}</p>}
            <div className="mt-5 space-y-3">
              {t.vids && <Videos set={t.vids} mirror={t.mirror} />}
              {t.items && <Points items={t.items} />}
              {t.children}
            </div>
          </div>
          {open! < topics.length - 1 && (
            <button onClick={() => setOpen(open! + 1)} className="deck-next mx-5 mt-6">
              <span className="min-w-0"><span className="block text-[12px] text-gray-400">Next</span><span className="block text-[15px] font-semibold text-white leading-snug">{split(topics[open! + 1]).h}</span></span>
              <ChevronRight size={20} className="text-cyan-300 flex-shrink-0" />
            </button>
          )}
        </Sheet>
      )}
    </div>
  );
}
