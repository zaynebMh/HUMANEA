import { useId } from 'react';
import { Link } from 'react-router-dom';
import logoLight from '../../assets/humanea-logo-sm.webp';
import logoDark from '../../assets/humanea-logo-dark-sm.webp';
import { useMuseumStore } from '../../store/useMuseumStore';
import { cn } from '../../lib/utils';

/** Emblème : le fronton du temple du logo, à la feuille d'or. */
export function LogoMark({ className }: { className?: string }) {
  const id = useId().replace(/:/g, '');
  const gold = `url(#gold-${id})`;
  return (
    <svg viewBox="0 0 48 48" className={cn('size-9', className)} aria-hidden="true">
      <defs>
        <linearGradient id={`gold-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f1dc9e" />
          <stop offset="0.5" stopColor="#c9a24a" />
          <stop offset="1" stopColor="#8a6420" />
        </linearGradient>
      </defs>
      <path d="M5 16.5 24 6l19 10.5Z" fill={gold} />
      <path d="M11.5 15 24 8.3 36.5 15Z" fill="#fff" fillOpacity=".22" />
      <rect x="6.5" y="17.5" width="35" height="3" rx=".6" fill={gold} />
      {[10, 18, 26, 34].map((x) => (
        <g key={x}>
          <rect x={x - 0.8} y="21.3" width="5.6" height="1.6" rx=".5" fill={gold} />
          <rect x={x} y="22.8" width="4" height="15" fill={gold} />
          <rect x={x + 1.6} y="23.5" width=".8" height="13.6" fill="#000" fillOpacity=".14" />
        </g>
      ))}
      <rect x="6" y="38.2" width="36" height="2.4" rx=".6" fill={gold} />
      <rect x="3.5" y="41.2" width="41" height="2.6" rx=".6" fill={gold} />
    </svg>
  );
}

/** Rameau de laurier, l'ornement doré du logo. */
const LEAVES = (() => {
  const leaves: { x: number; y: number; r: number }[] = [];
  // tige gauche : courbe de (31,34) vers (8,8), feuilles alternées
  for (let i = 0; i < 6; i++) {
    const t = 0.12 + i * 0.15;
    const x = (1 - t) * (1 - t) * 31 + 2 * (1 - t) * t * 10 + t * t * 9;
    const y = (1 - t) * (1 - t) * 35 + 2 * (1 - t) * t * 32 + t * t * 8;
    const dx = 2 * (1 - t) * (10 - 31) + 2 * t * (9 - 10);
    const dy = 2 * (1 - t) * (32 - 35) + 2 * t * (8 - 32);
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    leaves.push({ x, y, r: angle + 40 }, { x, y, r: angle - 40 });
  }
  return leaves;
})();

export function Laurel({ className }: { className?: string }) {
  const left = (
    <g>
      <path d="M31 35Q10 32 9 8" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
      {LEAVES.map((l, i) => (
        <ellipse key={i} cx={l.x} cy={l.y} rx="4.2" ry="1.7" transform={`rotate(${l.r} ${l.x} ${l.y}) translate(3 0)`} fill="currentColor" />
      ))}
    </g>
  );
  return (
    <svg viewBox="0 0 64 40" className={cn('h-9 w-auto text-gold', className)} aria-hidden="true">
      {left}
      <g transform="matrix(-1 0 0 1 64 0)">{left}</g>
    </svg>
  );
}

/** Filet doré avec un laurier au centre, comme sous le nom du logo. */
export function Ornament({ className }: { className?: string }) {
  return (
    <div className={cn('flex items-center gap-4', className)} aria-hidden="true">
      <span className="gold-rule flex-1" />
      <Laurel />
      <span className="gold-rule flex-1" />
    </div>
  );
}

/** Le logo HUMANÉA lui-même, lien vers l'accueil. `tone="night"` force la version aux lettres ivoire. */
export function Logo({ className, tone = 'auto' }: { className?: string; tone?: 'auto' | 'night' | 'day' }) {
  const dark = useMuseumStore((st) => st.settings.theme === 'dark');
  const night = tone === 'night' || (tone === 'auto' && dark);
  return (
    <Link
      to="/"
      className="group flex shrink-0 items-center rounded-lg"
      aria-label="HUMANÉA, le musée des grandes réussites de l’humanité : retour à l’accueil"
    >
      <img
        src={night ? logoDark : logoLight}
        alt=""
        width={480}
        height={259}
        decoding="async"
        className={cn(
          'w-auto drop-shadow-[0_6px_14px_rgb(0_0_0/0.25)] transition-[height,transform] duration-500 group-hover:-translate-y-0.5',
          className,
        )}
      />
    </Link>
  );
}
