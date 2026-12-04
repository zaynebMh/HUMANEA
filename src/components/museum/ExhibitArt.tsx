import { useId, useMemo } from 'react';
import { ROOM_BY_ID } from '../../data/rooms';
import { hashString, seededRandom, cn } from '../../lib/utils';
import { useTheme } from '../../hooks/useTilt';
import type { Exhibit, Room } from '../../types';
import { renderPattern } from './patterns';

const W = 400;
const H = 250;

/** Pigment de chaque salle en hexadécimal (les attributs SVG n'acceptent pas les variables CSS partout). */
export const INK: Record<'light' | 'dark', Record<string, string>> = {
  light: { tech: '#2b5594', health: '#9a3442', planet: '#2c6b5b', space: '#4448a8', society: '#7d5a12' },
  dark: { tech: '#9cbcf0', health: '#eda3ad', planet: '#8fd1bf', space: '#b9bcf4', society: '#e8c87a' },
};

/**
 * Illustration de chaque œuvre, à la manière d'une gravure encadrée :
 * motif de la salle à l'encre de son pigment, médaille dorée frappée de l'emblème.
 * Le futur imaginé est une esquisse : papier quadrillé et cercle en pointillés.
 * Au survol de la carte, la médaille pivote et la gravure s'anime.
 */
export function ExhibitArt({
  exhibit,
  className,
  forceTheme,
}: {
  exhibit: Exhibit;
  className?: string;
  /** Impose un thème (utile pour les textures de la visite 3D). */
  forceTheme?: 'light' | 'dark';
}) {
  const room = ROOM_BY_ID[exhibit.room];
  const storeTheme = useTheme();
  const theme = forceTheme ?? storeTheme;
  const dark = theme === 'dark';
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const Icon = exhibit.icon;
  const imagined = exhibit.status === 'imagined';
  const ink = INK[theme][room.id];

  const art = useMemo(() => {
    const rand = seededRandom(hashString(exhibit.id));
    const glowX = 80 + rand() * 240;
    const glowY = 40 + rand() * 170;
    const pattern = renderPattern(room.pattern, rand, ink, W, H, ink);
    return { glowX, glowY, pattern };
  }, [exhibit.id, room, ink]);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="xMidYMid slice"
      role="img"
      aria-label={`Illustration : ${exhibit.title} (${exhibit.year})`}
      className={cn('block', className)}
    >
      <defs>
        <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={dark ? '#13203a' : '#fffaf0'} />
          <stop offset="1" stopColor={room.accent2} stopOpacity={dark ? 0.4 : 0.14} />
        </linearGradient>
        <radialGradient id={`glow-${uid}`}>
          <stop offset="0" stopColor="#c9a24a" stopOpacity={dark ? 0.28 : 0.3} />
          <stop offset="1" stopColor="#c9a24a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f1dc9e" />
          <stop offset="0.5" stopColor="#c9a24a" />
          <stop offset="1" stopColor="#8a6420" />
        </linearGradient>
        <radialGradient id={`pig-${uid}`} cx="0.35" cy="0.3" r="0.85">
          <stop offset="0" stopColor={room.accent} />
          <stop offset="1" stopColor={room.accent2} />
        </radialGradient>
        {imagined && (
          <pattern id={`grid-${uid}`} width="16" height="16" patternUnits="userSpaceOnUse">
            <path d="M16 0H0V16" fill="none" stroke={dark ? '#c3bdf5' : '#4f3f9a'} strokeOpacity={dark ? 0.14 : 0.12} />
          </pattern>
        )}
      </defs>
      <rect width={W} height={H} fill={`url(#bg-${uid})`} />
      {imagined && <rect width={W} height={H} fill={`url(#grid-${uid})`} />}
      <circle cx={art.glowX} cy={art.glowY} r="170" fill={`url(#glow-${uid})`} />
      <g className="art-pattern" opacity={dark ? 0.7 : 0.55}>
        {art.pattern}
      </g>
      {/* liseré doré du cadre */}
      <rect x="9" y="9" width={W - 18} height={H - 18} fill="none" stroke="#c9a24a" strokeOpacity={dark ? 0.45 : 0.55} />
      <g className="art-emblem">
        {imagined && (
          <circle cx={W / 2} cy={H / 2} r="64" fill="none" stroke={dark ? '#c3bdf5' : '#4f3f9a'} strokeDasharray="3 7" strokeOpacity="0.9" />
        )}
        <circle cx={W / 2} cy={H / 2 + 5} r="50" fill="#000" fillOpacity={dark ? 0.35 : 0.12} />
        <circle cx={W / 2} cy={H / 2} r="50" fill={`url(#gold-${uid})`} />
        <circle cx={W / 2} cy={H / 2} r="42" fill={`url(#pig-${uid})`} />
        <circle cx={W / 2} cy={H / 2} r="38" fill="none" stroke="#f1dc9e" strokeOpacity="0.7" />
        <Icon x={W / 2 - 22} y={H / 2 - 22} size={44} weight="fill" color="#fffaf0" aria-hidden="true" />
      </g>
    </svg>
  );
}

/** Fond gravé d'une salle (même famille de motifs, plus large). */
export function RoomPattern({ room, className, seed = 'room' }: { room: Room; className?: string; seed?: string }) {
  const theme = useTheme();
  const color = INK[theme][room.id];
  const pattern = useMemo(
    () => renderPattern(room.pattern, seededRandom(hashString(`${seed}-${room.id}`)), color, 800, 600, color),
    [room, seed, color],
  );
  return (
    <svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={className}>
      {pattern}
    </svg>
  );
}
