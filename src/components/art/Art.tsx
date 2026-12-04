import { useMemo, useRef, type CSSProperties, type ReactNode } from 'react';
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Container } from '../layout/Page';
import { useMuseumStore } from '../../store/useMuseumStore';
import { cn, hashString, seededRandom } from '../../lib/utils';
import type { Photo } from '../../data/photos';

/**
 * Les briques du style « galerie Renaissance » : chefs-d'œuvre en plein écran qui bougent lentement,
 * bords de papier déchiré, photographies réelles posées en collage et grandes lettrines italiques.
 */

const useReduce = () => useMuseumStore((s) => s.settings.reduceMotion);

/** Une image qui « respire » : lent zoom et glissement façon documentaire (Ken Burns). */
export function MovingImage({
  photo,
  alt,
  className,
  imgClassName,
  position = 'center',
  variant = 'a',
  priority = false,
  still = false,
}: {
  photo: Photo;
  alt: string;
  className?: string;
  imgClassName?: string;
  position?: string;
  variant?: 'a' | 'b' | 'c';
  priority?: boolean;
  still?: boolean;
}) {
  return (
    <div className={cn('overflow-hidden', className)}>
      <img
        src={photo.src}
        alt={alt}
        width={photo.width}
        height={photo.height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        draggable={false}
        className={cn('size-full object-cover select-none', !still && `kenburns kenburns-${variant}`, imgClassName)}
        style={{ objectPosition: position }}
      />
    </div>
  );
}

/** Bord de papier déchiré, avec ses fibres claires, pour passer d'un tableau à la page. */
export function TornEdge({
  side = 'bottom',
  seed = 'edge',
  className,
}: {
  side?: 'top' | 'bottom';
  seed?: string;
  className?: string;
}) {
  const paths = useMemo(() => {
    const rand = seededRandom(hashString(seed));
    const W = 1440;
    const pts: [number, number][] = [];
    for (let x = 0; x <= W; x += 9 + rand() * 16) pts.push([x, 14 + rand() * 20 + Math.sin(x / 90) * 6]);
    pts.push([W, 22]);
    const line = pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L');
    const fibre = pts.map(([x, y]) => `${x.toFixed(1)} ${(y - 4 - rand() * 5).toFixed(1)}`).join(' L');
    return { paper: `M0 60 L0 ${pts[0][1]} L${line} L${W} 60 Z`, fibre: `M0 60 L0 ${pts[0][1] - 5} L${fibre} L${W} 60 Z` };
  }, [seed]);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 60"
      preserveAspectRatio="none"
      className={cn(
        'pointer-events-none absolute inset-x-0 z-10 h-[clamp(1.6rem,3.2vw,3.2rem)] w-full',
        side === 'bottom' ? '-bottom-px' : '-top-px rotate-180',
        className,
      )}
    >
      <path d={paths.fibre} fill="#fbf6ea" opacity="0.75" />
      <path d={paths.paper} fill="var(--page-paper)" />
    </svg>
  );
}

/** Lettrine italique, comme dans les livres d'heures : la première lettre s'envole. */
export function Swash({ children, className, size }: { children: string; className?: string; size?: string }) {
  const [first, ...rest] = children;
  return (
    <span className={className}>
      <span aria-hidden="true" className="swash" style={size ? { fontSize: size } : undefined}>
        {first}
      </span>
      <span className="sr-only">{first}</span>
      {rest.join('')}
    </span>
  );
}

/** Mention de l'œuvre peinte qui sert de décor. */
export function ArtCredit({ photo, className }: { photo: Photo; className?: string }) {
  return (
    <p className={cn('text-[0.72rem] leading-snug text-[#fffaf0]/75 italic [text-shadow:0_1px_6px_rgb(0_0_0/0.6)]', className)}>
      {photo.caption} ·{' '}
      <Link to="/credits" className="underline decoration-[#fffaf0]/40 underline-offset-2 hover:text-[#fffaf0]">
        {photo.license.toLowerCase()}
      </Link>
    </p>
  );
}

/**
 * Un chapitre : un chef-d'œuvre en plein écran, qui glisse plus lentement que la page (parallaxe)
 * et zoome doucement, avec un voile sombre pour que le texte reste lisible.
 */
export function ArtChapter({
  art,
  children,
  id,
  labelledBy,
  className,
  containerClassName,
  position = 'center',
  veil = 'left',
  tornTop = false,
  tornBottom = true,
  credit = true,
  variant = 'a',
  priority = false,
  seed,
}: {
  art: Photo;
  children: ReactNode;
  id?: string;
  labelledBy?: string;
  className?: string;
  containerClassName?: string;
  position?: string;
  veil?: 'left' | 'right' | 'bottom' | 'full';
  tornTop?: boolean;
  tornBottom?: boolean;
  credit?: boolean;
  variant?: 'a' | 'b' | 'c';
  priority?: boolean;
  seed?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReduce();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y = useTransform(scrollYProgress, [0, 1], reduce ? ['0%', '0%'] : ['-7%', '7%']);
  // Le contenu glisse un peu plus vite que le tableau et s'allume en entrant, comme un calque au-dessus.
  const contentY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [70, -70]);
  const contentOpacity = useTransform(scrollYProgress, [0, 0.2, 0.85, 1], reduce ? [1, 1, 1, 1] : [0.3, 1, 1, 0.6]);
  const veils: Record<string, string> = {
    left: 'linear-gradient(90deg, rgb(8 13 24 / 0.82) 0%, rgb(8 13 24 / 0.55) 42%, rgb(8 13 24 / 0.12) 75%), linear-gradient(0deg, rgb(8 13 24 / 0.55), transparent 40%)',
    right: 'linear-gradient(270deg, rgb(8 13 24 / 0.82) 0%, rgb(8 13 24 / 0.55) 42%, rgb(8 13 24 / 0.12) 75%), linear-gradient(0deg, rgb(8 13 24 / 0.55), transparent 40%)',
    bottom: 'linear-gradient(0deg, rgb(8 13 24 / 0.85) 0%, rgb(8 13 24 / 0.35) 45%, rgb(8 13 24 / 0.1) 100%)',
    full: 'linear-gradient(0deg, rgb(8 13 24 / 0.72), rgb(8 13 24 / 0.5))',
  };
  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={labelledBy}
      className={cn('theme-dark relative isolate overflow-hidden bg-[#0b1220] text-[#fffaf0]', className)}
    >
      <motion.div aria-hidden="true" className="absolute -inset-y-[9%] inset-x-0 -z-20" style={{ y }}>
        <MovingImage photo={art} alt="" position={position} variant={variant} priority={priority} className="size-full" />
      </motion.div>
      <div aria-hidden="true" className="absolute inset-0 -z-10" style={{ background: veils[veil] }} />
      {tornTop && <TornEdge side="top" seed={`${seed ?? art.key}-top`} />}
      <motion.div style={{ y: contentY, opacity: contentOpacity }}>
        <Container className={cn('relative', containerClassName)}>{children}</Container>
      </motion.div>
      {credit && (
        <Container className="pointer-events-none absolute inset-x-0 bottom-[clamp(2rem,4vw,3.8rem)] flex justify-end [&_a]:pointer-events-auto">
          <ArtCredit photo={art} className="max-w-xs text-right" />
        </Container>
      )}
      {tornBottom && <TornEdge side="bottom" seed={`${seed ?? art.key}-bottom`} />}
    </section>
  );
}

/** Un élément qui défile à sa propre vitesse (profondeur), verticalement ou horizontalement. */
export function Parallax({
  children,
  depth = 1,
  axis = 'y',
  className,
}: {
  children: ReactNode;
  depth?: number;
  axis?: 'x' | 'y';
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReduce();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const move = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [60 * depth, -60 * depth]);
  return (
    <motion.div ref={ref} className={className} style={axis === 'x' ? { x: move } : { y: move }}>
      {children}
    </motion.div>
  );
}

/**
 * Photographie posée en collage sur un tableau : tirage à bord crème, légèrement de travers,
 * qui flotte et glisse à sa propre vitesse quand on fait défiler la page.
 */
export function FloatingPhoto({
  photo,
  label,
  progress,
  depth = 1,
  rotate = 0,
  delay = 0,
  className,
  style,
  to,
}: {
  photo: Photo;
  label: string;
  progress?: MotionValue<number>;
  depth?: number;
  rotate?: number;
  delay?: number;
  className?: string;
  style?: CSSProperties;
  to?: string;
}) {
  const reduce = useReduce();
  const fallback = useScroll().scrollYProgress;
  const y = useTransform(progress ?? fallback, [0, 1], reduce ? [0, 0] : [0, -140 * depth]);
  const body = (
    <>
      <div className="overflow-hidden bg-black">
        <img
          src={photo.src}
          alt={photo.caption}
          width={photo.width}
          height={photo.height}
          loading="eager"
          decoding="async"
          draggable={false}
          className="kenburns kenburns-c aspect-[4/3] w-full object-cover"
        />
      </div>
      <p className="mt-1.5 px-0.5 font-display text-[0.86rem] leading-tight text-[#1b2333] italic">{label}</p>
    </>
  );
  return (
    <motion.div
      initial={{ opacity: 0, y: 30, rotate: rotate * 1.6 }}
      animate={{ opacity: 1, y: 0, rotate }}
      transition={{ duration: 1.1, delay, ease: [0.16, 1, 0.3, 1] }}
      className={cn('absolute', className)}
      style={style}
    >
      <motion.div style={{ y }}>
        <div className="float-idle bg-[#fbf6ea] p-1.5 pb-2 shadow-[0_30px_60px_-20px_rgb(0_0_0/0.75),0_0_0_1px_rgb(0_0_0/0.08)]" style={{ animationDelay: `${-delay * 3}s` }}>
          {to ? (
            <Link to={to} className="block focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-gold">
              {body}
            </Link>
          ) : (
            body
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
