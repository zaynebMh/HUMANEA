import { useCallback, type PointerEvent } from 'react';
import { useMuseumStore } from '../store/useMuseumStore';

/**
 * Inclinaison 3D d'une carte qui suit la souris, avec un reflet lumineux.
 * Pose des variables CSS lues par l'utilitaire `tilt` (voir index.css).
 * Désactivée si les animations sont réduites ou si l'écran est tactile.
 */
export function useTilt(max = 7) {
  const reduce = useMuseumStore((s) => s.settings.reduceMotion);

  const onPointerMove = useCallback(
    (e: PointerEvent<HTMLElement>) => {
      if (reduce || e.pointerType !== 'mouse') return;
      const el = e.currentTarget;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      el.style.setProperty('--ry', `${((px - 0.5) * 2 * max).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${((0.5 - py) * 2 * max).toFixed(2)}deg`);
      el.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
      el.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
      el.style.setProperty('--lift', '-4px');
      el.dataset.tilting = 'true';
    },
    [reduce, max],
  );

  const onPointerLeave = useCallback((e: PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    el.style.setProperty('--rx', '0deg');
    el.style.setProperty('--ry', '0deg');
    el.style.setProperty('--lift', '0px');
    el.dataset.tilting = 'false';
  }, []);

  return { onPointerMove, onPointerLeave };
}

export const useTheme = () => useMuseumStore((s) => s.settings.theme);

/** Mélange une couleur avec de la transparence (fonctionne aussi avec var(--…)). */
export const mix = (color: string, percent: number) => `color-mix(in srgb, ${color} ${percent}%, transparent)`;
