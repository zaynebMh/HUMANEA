import { useEffect, useState } from 'react';
import { animate, motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useMuseumStore } from '../../store/useMuseumStore';

const TICKS = Array.from({ length: 80 }, (_, i) => i);

/**
 * Le portail temporel : le seul grand moment animé du site.
 * À l'ouverture, les anneaux s'écartent et l'année défile de 2026 à 2046.
 */
export function Portal() {
  const reduceMotion = useMuseumStore((s) => s.settings.reduceMotion);
  const [year, setYear] = useState(reduceMotion ? 2046 : 2026);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rx = useSpring(useTransform(my, [-1, 1], [8, -8]), { stiffness: 60, damping: 20 });
  const ry = useSpring(useTransform(mx, [-1, 1], [-10, 10]), { stiffness: 60, damping: 20 });

  useEffect(() => {
    if (reduceMotion) {
      setYear(2046);
      return;
    }
    const controls = animate(2026, 2046, {
      duration: 2.2,
      delay: 0.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setYear(Math.round(v)),
    });
    return () => controls.stop();
  }, [reduceMotion]);

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1);
    my.set(((e.clientY - r.top) / r.height) * 2 - 1);
  };

  const ring = (delay: number) => ({
    initial: { opacity: 0, scale: 0.55 },
    animate: { opacity: 1, scale: 1 },
    transition: { duration: 1.6, delay, ease: [0.16, 1, 0.3, 1] as const },
  });

  return (
    <div
      className="relative aspect-square w-full max-w-[34rem] [perspective:900px]"
      onPointerMove={onPointerMove}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
      <motion.div style={{ rotateX: rx, rotateY: ry }} className="absolute inset-0">
        <svg viewBox="0 0 600 600" className="size-full overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="portal-stroke" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#f1dc9e" />
              <stop offset="0.55" stopColor="#c9a24a" />
              <stop offset="1" stopColor="#8a6420" />
            </linearGradient>
            <radialGradient id="portal-core">
              <stop offset="0" stopColor="#f1dc9e" stopOpacity="0.5" />
              <stop offset="0.55" stopColor="#c9a24a" stopOpacity="0.22" />
              <stop offset="1" stopColor="#04050b" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="portal-halo">
              <stop offset="0.55" stopColor="#c9a24a" stopOpacity="0" />
              <stop offset="0.75" stopColor="#c9a24a" stopOpacity="0.16" />
              <stop offset="1" stopColor="#04050b" stopOpacity="0" />
            </radialGradient>
          </defs>

          <circle cx="300" cy="300" r="300" fill="url(#portal-halo)" />

          <motion.g {...ring(0.1)} style={{ transformOrigin: '300px 300px' }}>
            <circle
              className="portal-ring portal-ring--a"
              cx="300"
              cy="300"
              r="282"
              fill="none"
              stroke="url(#portal-stroke)"
              strokeWidth="1"
              strokeDasharray="2 10"
              opacity="0.8"
            />
          </motion.g>

          <motion.g {...ring(0.25)} style={{ transformOrigin: '300px 300px' }}>
            <circle
              className="portal-ring portal-ring--b"
              cx="300"
              cy="300"
              r="240"
              fill="none"
              stroke="url(#portal-stroke)"
              strokeWidth="3"
              strokeDasharray="220 60 40 60"
              strokeLinecap="round"
            />
          </motion.g>

          <motion.g {...ring(0.4)} style={{ transformOrigin: '300px 300px' }}>
            <g className="portal-ring portal-ring--c">
              {TICKS.map((i) => {
                const a = (i / TICKS.length) * Math.PI * 2;
                const long = i % 10 === 0;
                const r1 = long ? 186 : 194;
                return (
                  <line
                    key={i}
                    x1={300 + Math.cos(a) * r1}
                    y1={300 + Math.sin(a) * r1}
                    x2={300 + Math.cos(a) * 204}
                    y2={300 + Math.sin(a) * 204}
                    style={{ stroke: long ? 'var(--color-ink)' : 'var(--color-gold)' }}
                    strokeOpacity={long ? 0.9 : 0.45}
                    strokeWidth={long ? 2 : 1}
                  />
                );
              })}
            </g>
          </motion.g>

          <motion.g {...ring(0.55)} style={{ transformOrigin: '300px 300px' }}>
            <circle cx="300" cy="300" r="150" fill="none" stroke="url(#portal-stroke)" strokeWidth="1.5" />
            <circle className="portal-core" cx="300" cy="300" r="148" fill="url(#portal-core)" />
          </motion.g>
        </svg>
      </motion.div>

      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="sr-only">Arrivée en 2046</span>
        <span
          aria-hidden="true"
          className="font-display text-[clamp(2.5rem,7vw,4.25rem)] leading-none font-semibold tabular-nums text-ink [text-shadow:0_2px_24px_rgb(4_5_11/0.9)]"
        >
          {year}
        </span>
        <span aria-hidden="true" className="mt-2 text-sm font-semibold text-ink [text-shadow:0_1px_12px_rgb(4_5_11/0.9)]">
          {year === 2046 ? 'vous êtes arrivés' : 'saut temporel'}
        </span>
      </div>
    </div>
  );
}
