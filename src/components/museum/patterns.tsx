import type { ReactNode } from 'react';
import type { RoomPatternKind } from '../../types';

/**
 * Motifs génératifs propres à chaque salle (déterministes : même graine = même dessin).
 * circuit = technologie, cells = santé, contour = planète, orbits = espace, network = société.
 */
export function renderPattern(
  kind: RoomPatternKind,
  rand: () => number,
  accent: string,
  w: number,
  h: number,
  star = '#ffffff',
): ReactNode {
  switch (kind) {
    case 'circuit': {
      const paths = Array.from({ length: 9 }, (_, i) => {
        let x = Math.round(rand() * w);
        let y = Math.round(rand() * h);
        let d = `M${x} ${y}`;
        for (let s = 0; s < 4; s++) {
          if (s % 2 === 0) x = Math.round(Math.max(0, Math.min(w, x + (rand() - 0.5) * w * 0.6)));
          else y = Math.round(Math.max(0, Math.min(h, y + (rand() - 0.5) * h * 0.6)));
          d += ` L${x} ${y}`;
        }
        return (
          <g key={i}>
            <path d={d} fill="none" stroke={accent} strokeWidth="1.2" strokeOpacity="0.45" />
            <circle cx={x} cy={y} r="3" fill={accent} fillOpacity="0.8" />
          </g>
        );
      });
      return <g>{paths}</g>;
    }
    case 'cells': {
      const cells = Array.from({ length: 14 }, (_, i) => {
        const cx = rand() * w;
        const cy = rand() * h;
        const r = 8 + rand() * 34;
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r={r} fill={accent} fillOpacity="0.06" stroke={accent} strokeOpacity="0.4" />
            <circle cx={cx + r * 0.2} cy={cy - r * 0.15} r={r * 0.28} fill={accent} fillOpacity="0.35" />
          </g>
        );
      });
      return <g>{cells}</g>;
    }
    case 'contour': {
      const lines = Array.from({ length: 9 }, (_, i) => {
        const baseY = (h / 9) * i + rand() * 12;
        const amp = 8 + rand() * 18;
        const freq = 1.5 + rand() * 2;
        const phase = rand() * Math.PI * 2;
        let d = '';
        for (let x = 0; x <= w; x += 10) {
          const y = baseY + Math.sin((x / w) * Math.PI * freq + phase) * amp;
          d += `${x === 0 ? 'M' : ' L'}${x} ${y.toFixed(1)}`;
        }
        return <path key={i} d={d} fill="none" stroke={accent} strokeOpacity={0.18 + (i % 3) * 0.1} strokeWidth="1.2" />;
      });
      return <g>{lines}</g>;
    }
    case 'orbits': {
      const cx = w * (0.3 + rand() * 0.4);
      const cy = h * (0.35 + rand() * 0.3);
      const rings = Array.from({ length: 5 }, (_, i) => {
        const rx = 40 + i * 42;
        const ry = rx * (0.35 + rand() * 0.15);
        const rot = -20 + rand() * 40;
        const t = rand() * Math.PI * 2;
        return (
          <g key={i} transform={`rotate(${rot.toFixed(1)} ${cx} ${cy})`}>
            <ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={accent} strokeOpacity="0.35" />
            <circle cx={cx + Math.cos(t) * rx} cy={cy + Math.sin(t) * ry} r={2 + rand() * 3} fill={accent} />
          </g>
        );
      });
      const stars = Array.from({ length: 40 }, (_, i) => (
        <circle key={`s${i}`} cx={rand() * w} cy={rand() * h} r={rand() * 1.2 + 0.2} fill={star} fillOpacity={0.3 + rand() * 0.5} />
      ));
      return (
        <g>
          {stars}
          {rings}
        </g>
      );
    }
    case 'network': {
      const nodes = Array.from({ length: 16 }, () => ({ x: rand() * w, y: rand() * h }));
      const links: ReactNode[] = [];
      nodes.forEach((a, i) => {
        nodes.slice(i + 1).forEach((b, j) => {
          const dist = Math.hypot(a.x - b.x, a.y - b.y);
          if (dist < w * 0.24) {
            links.push(
              <line key={`${i}-${j}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={accent} strokeOpacity="0.3" />,
            );
          }
        });
      });
      return (
        <g>
          {links}
          {nodes.map((n, i) => (
            <circle key={i} cx={n.x} cy={n.y} r={2.5 + (i % 3)} fill={accent} fillOpacity="0.85" />
          ))}
        </g>
      );
    }
  }
}
