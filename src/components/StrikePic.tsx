/* Card picture of a strike: a grey render plus a mask of the working muscles, coloured with the theme's accent. */
const files = import.meta.glob('../assets/strikes/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>;
const at = (n: string) => files[`../assets/strikes/${n}.webp`];

export default function StrikePic({ id, className = '', label }: { id: string; className?: string; label?: string }) {
  const src = at(id), m = at(`${id}-m`);
  if (!src) return null;
  const mask = `url("${m}") center / 100% 100% no-repeat`;
  return (
    <span className={`strike-pic ${className}`}>
      <img src={src} alt={label ?? ''} width={340} height={380} loading="lazy" decoding="async" draggable={false} />
      <span aria-hidden style={{ WebkitMask: mask, mask }} />
    </span>
  );
}
