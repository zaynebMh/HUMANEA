import { useEffect, useRef } from 'react';
import { useMuseumStore } from '../../store/useMuseumStore';

interface Star {
  x: number;
  y: number;
  z: number;
}

/** Champ d'étoiles qui dérive lentement vers le portail. Statique si les animations sont réduites. */
export function Starfield({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const reduceMotion = useMuseumStore((s) => s.settings.reduceMotion);
  const dark = useMuseumStore((s) => s.settings.theme === 'dark');

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    const stars: Star[] = Array.from({ length: 160 }, () => ({
      x: Math.random() * 2 - 1,
      y: Math.random() * 2 - 1,
      z: Math.random(),
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (move: boolean) => {
      ctx.clearRect(0, 0, width, height);
      const cx = width * 0.5;
      const cy = height * 0.5;
      for (const s of stars) {
        if (move) {
          s.z -= 0.0012;
          if (s.z <= 0.02) {
            s.x = Math.random() * 2 - 1;
            s.y = Math.random() * 2 - 1;
            s.z = 1;
          }
        }
        const k = 0.35 / s.z;
        const px = cx + s.x * width * k * 0.5;
        const py = cy + s.y * height * k * 0.5;
        if (px < 0 || px > width || py < 0 || py > height) continue;
        const size = Math.max(0.3, (1 - s.z) * 1.8);
        ctx.globalAlpha = Math.min(1, (1 - s.z) * 1.2);
        ctx.fillStyle = dark ? (s.z < 0.3 ? '#f1dc9e' : '#f1e9d6') : s.z < 0.3 ? '#8a6420' : '#c9a24a';
        ctx.beginPath();
        ctx.arc(px, py, size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const loop = () => {
      if (!document.hidden) draw(true);
      frame = requestAnimationFrame(loop);
    };

    resize();
    window.addEventListener('resize', resize);
    if (reduceMotion) draw(false);
    else frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, [reduceMotion, dark]);

  return <canvas ref={ref} aria-hidden="true" className={className} />;
}
