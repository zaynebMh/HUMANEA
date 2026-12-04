import { useEffect, useRef, useState } from 'react';
import { motion, useScroll } from 'framer-motion';
import {
  CubeIcon as Cube,
  LightbulbIcon as Lightbulb,
  TrophyIcon as Trophy,
} from '@phosphor-icons/react';
import { Page, Container } from '../components/layout/Page';
import { ButtonLink } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { Counter } from '../components/home/Counter';
import { ExhibitTile } from '../components/museum/Cards';
import { ArtChapter, ArtCredit, FloatingPhoto, MovingImage, Parallax, Swash, TornEdge } from '../components/art/Art';
import { ROOMS } from '../data/rooms';
import { EXHIBITS, EXHIBIT_BY_ID } from '../data/exhibits';
import { photo, roomArt } from '../data/photos';
import { SEED_INVENTIONS } from '../data/seedInventions';
import { useMuseumStore } from '../store/useMuseumStore';
import { cn } from '../lib/utils';
import { Ornament } from '../components/layout/Logo';
import type { Room } from '../types';

const verifiedCount = EXHIBITS.filter((e) => e.status === 'verified').length;
const imaginedCount = EXHIBITS.length - verifiedCount;

/** Trois œuvres par salle pour le collage : deux réussites vérifiées et une vision du futur. */
const HIGHLIGHTS: Record<string, string[]> = {
  tech: ['smartphone-2007', 'alphafold-2020', 'quantique-climat-2042'],
  health: ['crispr-2012', 'arn-messager-2020', 'grippe-universelle-2032'],
  planet: ['solaire-2020', 'couche-ozone-2023', 'retour-des-coraux-2041'],
  space: ['image-trou-noir-2019', 'james-webb-2022', 'premiers-pas-mars-2046'],
  society: ['nuit-de-l-info-2007', 'notre-dame-2024', 'ecoles-connectees-2033'],
};

const reveal = (delay: number) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1, delay, ease: [0.16, 1, 0.3, 1] as const },
});

export default function Home() {
  const userInventions = useMuseumStore((s) => s.inventions.length);
  const communityCount = SEED_INVENTIONS.length + userInventions;
  const hero = useRef<HTMLElement>(null);
  const { scrollYProgress: heroProgress } = useScroll({ target: hero, offset: ['start start', 'end start'] });
  const heroArt = photo('art-hero');

  return (
    <Page title="" className="pb-0!">
      {/* ---------- HERO : la Création d'Adam, et les réussites d'aujourd'hui posées dessus ---------- */}
      <section
        ref={hero}
        aria-labelledby="hero-title"
        data-no-reveal
        className="theme-dark relative isolate overflow-hidden bg-[#0b1220] text-[#fffaf0]"
      >
        <div aria-hidden="true" className="absolute inset-0 -z-20">
          <MovingImage photo={heroArt} alt="" position="50% 42%" priority className="size-full" />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 -z-10"
          style={{
            background:
              'linear-gradient(90deg, rgb(8 13 24 / 0.86) 0%, rgb(8 13 24 / 0.6) 40%, rgb(8 13 24 / 0.2) 70%, rgb(8 13 24 / 0.35) 100%), linear-gradient(0deg, rgb(8 13 24 / 0.7), transparent 45%)',
          }}
        />
        <Container className="under-header grid min-h-[calc(100svh-6rem)] items-center gap-10 pt-14 pb-28 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:pt-10">
          <div>
            <motion.p {...reveal(0.05)} className="caps text-[0.7rem] tracking-[0.34em] text-[#e3c77f]">
              Le musée des grandes réussites · 2006 — 2046
            </motion.p>
            <motion.h1
              {...reveal(0.15)}
              id="hero-title"
              lang="en"
              className="mt-8 font-display text-[clamp(2.9rem,7.2vw,6.4rem)] leading-[0.95] font-medium tracking-[-0.01em] italic outline-none"
            >
              <span className="sr-only" lang="fr">
                HUMANÉA.{' '}
              </span>
              <Swash size="1.45em">The future is our greatest achievement.</Swash>
            </motion.h1>
            <motion.p {...reveal(0.35)} className="mt-6 max-w-xl text-[1.15rem] leading-relaxed text-[#fffaf0]/85">
              Nous sommes revenus de 2046 avec des souvenirs qui s’effacent déjà. Ce musée les rassemble : vingt ans de
              réussites vérifiées, en vraies photographies, vingt ans d’avenir imaginé, et une place pour vos idées.
            </motion.p>
            <motion.div {...reveal(0.5)} className="mt-9 flex flex-wrap gap-3">
              <ButtonLink to="/visite" variant="primary" size="lg" lang="en">
                ENTER THE MUSEUM
              </ButtonLink>
              <ButtonLink to="/museum" size="lg">
                Parcourir la collection
              </ButtonLink>
            </motion.div>
          </div>

          <div className="relative h-[22rem] sm:h-[30rem] lg:h-[36rem]" aria-label="Quelques réussites de la collection" role="group">
            <FloatingPhoto
              photo={photo('james-webb-2022')}
              label="2022 · Les premières images de Webb"
              to="/exhibit/james-webb-2022"
              progress={heroProgress}
              depth={1.3}
              rotate={-4}
              delay={0.35}
              className="top-[2%] left-[2%] w-[56%]"
            />
            <FloatingPhoto
              photo={photo('image-trou-noir-2019')}
              label="2019 · Le premier portrait d’un trou noir"
              to="/exhibit/image-trou-noir-2019"
              progress={heroProgress}
              depth={0.6}
              rotate={5}
              delay={0.55}
              className="top-[8%] right-[0%] w-[40%]"
            />
            <FloatingPhoto
              photo={photo('ingenuity-2021')}
              label="2021 · Ingenuity vole sur Mars"
              to="/exhibit/ingenuity-2021"
              progress={heroProgress}
              depth={1.8}
              rotate={3}
              delay={0.75}
              className="bottom-[4%] left-[10%] w-[46%]"
            />
            <FloatingPhoto
              photo={photo('arn-messager-2020')}
              label="2020 · Les vaccins à ARN"
              to="/exhibit/arn-messager-2020"
              progress={heroProgress}
              depth={1}
              rotate={-6}
              delay={0.95}
              className="right-[3%] bottom-[12%] w-[38%]"
            />
          </div>
        </Container>
        <Container className="pointer-events-none absolute inset-x-0 bottom-[clamp(2.2rem,4vw,3.8rem)] flex justify-end [&_a]:pointer-events-auto">
          <ArtCredit photo={heroArt} className="max-w-xs text-right" />
        </Container>
        <TornEdge seed="hero" />
      </section>

      {/* ---------- STATISTIQUES : quarante ans sur une ligne ---------- */}
      <section aria-labelledby="stats-title" className="py-20">
        <Container>
          <h2 id="stats-title" className="max-w-2xl text-[clamp(1.8rem,3.4vw,2.7rem)] leading-tight font-semibold">
            Quarante ans d’humanité, coupés en deux par aujourd’hui
          </h2>
          <Ornament className="mt-5 max-w-xs" />
          <div className="mt-12 grid gap-8 md:grid-cols-[1fr_auto_1fr] md:items-end">
            <div>
              <Counter value={verifiedCount} className="font-display text-6xl font-semibold text-cyan tabular-nums" />
              <p className="mt-2 text-lg">réussites vérifiées, de 2006 à 2026</p>
              <p className="mt-1 text-sm text-mist">Chacune est datée, sourcée et photographiée.</p>
            </div>
            <div className="text-center md:px-6">
              <p className="font-display text-xl font-semibold">2026</p>
              <p className="text-sm text-mist">notre présent</p>
            </div>
            <div className="md:text-right">
              <Counter value={imaginedCount} className="font-display text-6xl font-semibold text-violet-soft tabular-nums" />
              <p className="mt-2 text-lg">visions imaginées, de 2027 à 2046</p>
              <p className="mt-1 text-sm text-mist">Des fictions plausibles, toujours signalées.</p>
            </div>
          </div>
          <div aria-hidden="true" className="relative mt-8 h-1 rounded-full bg-linear-to-r from-cyan via-cyan to-violet">
            <span className="absolute top-1/2 left-1/2 size-5 -translate-x-1/2 -translate-y-1/2 rotate-45 border-2 border-abyss bg-gold shadow-[0_0_18px_rgb(201_162_74/0.7)]" />
            <span className="absolute -bottom-7 left-0 text-sm text-mist">2006</span>
            <span className="absolute right-0 -bottom-7 text-sm text-mist">2046</span>
          </div>
          <dl className="mt-16 grid gap-6 sm:grid-cols-3">
            <div className="border-l border-line pl-5">
              <dt className="text-sm text-mist">Salles thématiques</dt>
              <dd className="font-display text-3xl font-semibold">{ROOMS.length}</dd>
            </div>
            <div className="border-l border-line pl-5">
              <dt className="text-sm text-mist">Mini-jeux pour tester vos connaissances</dt>
              <dd className="font-display text-3xl font-semibold">3</dd>
            </div>
            <div className="border-l border-line pl-5">
              <dt className="text-sm text-mist">Inventions proposées pour 2066</dt>
              <dd className="font-display text-3xl font-semibold">{communityCount}</dd>
            </div>
          </dl>
        </Container>
      </section>

      {/* ---------- LES SALLES : un chef-d'œuvre par chapitre ---------- */}
      <section aria-labelledby="rooms-title" className="pb-14">
        <Container>
          <h2 id="rooms-title" className="max-w-3xl text-[clamp(1.8rem,3.4vw,2.7rem)] leading-tight font-semibold">
            Cinq salles, cinq chefs-d’œuvre, quarante et une réussites
          </h2>
          <Ornament className="mt-5 max-w-xs" />
          <p className="mt-3 max-w-2xl text-mist">
            Chaque salle s’ouvre sur une toile de la Renaissance ou de l’histoire de l’art. Les réussites, elles, sont de
            vraies photographies : sondes, laboratoires, vaccins, forêts et télescopes.
          </p>
        </Container>
      </section>
      <div className="relative">
        <ChapterIndex />
        {ROOMS.map((room, i) => (
          <RoomChapter key={room.id} room={room} index={i} />
        ))}
      </div>

      {/* ---------- MISSION ---------- */}
      <section aria-labelledby="mission-title" className="py-20">
        <Container className="grid gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:items-center">
          <div>
            <h2 id="mission-title" className="max-w-3xl text-[clamp(1.8rem,3.4vw,2.7rem)] leading-tight font-semibold">
              Un musée pour transmettre ce qui a marché, et donner envie de continuer
            </h2>
            <Ornament className="mt-5 max-w-xs" />
            <div className="mt-10 grid gap-8 sm:grid-cols-3">
              <div>
                <h3 className="caps text-[0.9rem] tracking-[0.2em] text-gold-ink">Transmettre</h3>
                <p className="mt-3 text-mist">
                  Rappeler que vaccins, télescopes ou accords internationaux sont des réussites récentes, obtenues par des
                  personnes et des équipes que l’on peut nommer.
                </p>
              </div>
              <div>
                <h3 className="caps text-[0.9rem] tracking-[0.2em] text-gold-ink">Inspirer</h3>
                <p className="mt-3 text-mist">
                  Montrer un futur désirable et durable, sans naïveté : chaque vision part d’un problème bien réel
                  d’aujourd’hui.
                </p>
              </div>
              <div>
                <h3 className="caps text-[0.9rem] tracking-[0.2em] text-gold-ink">Construire</h3>
                <p className="mt-3 text-mist">
                  Inviter chaque visiteur à jouer, à apprendre, puis à proposer sa propre invention pour 2066.
                </p>
              </div>
            </div>
            <div className="glass mt-12 grid gap-6 rounded-3xl p-7 md:grid-cols-[1.2fr_1fr]">
              <div>
                <h3 className="text-xl font-semibold">Le passé est vérifié. Le futur est imaginé.</h3>
                <p className="mt-3 max-w-prose text-mist">
                  Chaque œuvre porte une étiquette, et chaque photo dit ce qu’elle montre vraiment : jamais une fiction ne
                  se fait passer pour un fait.
                </p>
              </div>
              <ul className="flex flex-col justify-center gap-4">
                <li className="flex flex-wrap items-center gap-3">
                  <StatusBadge status="verified" />
                  <span className="text-sm text-mist">réelle, datée, sourcée</span>
                </li>
                <li className="flex flex-wrap items-center gap-3">
                  <StatusBadge status="imagined" />
                  <span className="text-sm text-mist">vision plausible, à construire</span>
                </li>
              </ul>
            </div>
          </div>
          <figure className="mx-auto w-full max-w-sm">
            <div className="frame overflow-hidden rounded-sm bg-[#f3e6c8] p-3 shadow-card">
              <MovingImage photo={photo('art-hero2')} alt={photo('art-hero2').caption} variant="c" className="aspect-square" />
            </div>
            <figcaption className="mt-3 text-center text-sm text-mist italic">
              {photo('art-hero2').caption} — l’humain au centre, mesure de toute chose.
            </figcaption>
          </figure>
        </Container>
      </section>

      {/* ---------- APPEL À PARTICIPER : les Piliers de la création ---------- */}
      <ArtChapter
        art={photo('art-extra2')}
        labelledBy="cta-title"
        veil="full"
        tornTop
        tornBottom={false}
        position="50% 30%"
        variant="b"
        className="mt-6"
        containerClassName="py-28 text-center sm:py-36"
      >
        <h2 id="cta-title" className="mx-auto max-w-3xl font-display text-[clamp(2.2rem,5vw,4.2rem)] leading-[1.02] italic">
          <Swash>Quelle réussite voulez-vous voir exposée en 2066 ?</Swash>
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-[#fffaf0]/85">
          Proposez une invention, puis testez vos connaissances pour débloquer les badges du musée.
        </p>
        <div className="mt-9 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/create" variant="primary">
            <Lightbulb className="size-5" aria-hidden="true" />
            Proposer une invention
          </ButtonLink>
          <ButtonLink to="/challenge">
            <Trophy className="size-5" aria-hidden="true" />
            Relever le défi
          </ButtonLink>
        </div>
      </ArtChapter>
    </Page>
  );
}

/** Un chapitre par salle : la toile en plein écran, le nom en très grand et trois photos en collage. */
function RoomChapter({ room, index }: { room: Room; index: number }) {
  const flip = index % 2 === 1;
  const items = HIGHLIGHTS[room.id].map((id) => EXHIBIT_BY_ID[id]).filter(Boolean);
  const count = EXHIBITS.filter((e) => e.room === room.id).length;
  const titleId = `chapitre-${room.id}-titre`;
  return (
    <ArtChapter
      art={roomArt(room.id)}
      id={`chapitre-${room.id}`}
      labelledBy={titleId}
      veil={flip ? 'right' : 'left'}
      tornTop={index > 0}
      variant={flip ? 'b' : 'a'}
      seed={room.id}
      containerClassName="grid min-h-[92svh] items-center gap-12 py-24 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,1fr)]"
    >
      <div className={cn(flip && 'lg:order-2 lg:text-right')}>
        <p className="caps text-[0.7rem] tracking-[0.32em] text-[#e3c77f]">
          Salle {room.numeral} · {room.pigment} · {count} œuvres
        </p>
        <Parallax axis="x" depth={flip ? 0.7 : -0.7}>
          <h3
            id={titleId}
            className="mt-3 font-display text-[clamp(3.2rem,6.4vw,7rem)] leading-[0.9] font-semibold tracking-[-0.02em] [text-shadow:0_6px_40px_rgb(0_0_0/0.45)]"
          >
            {room.short}
          </h3>
        </Parallax>
        <p className="mt-5 font-display text-[clamp(1.3rem,2.3vw,1.9rem)] leading-snug italic">
          <Swash>{room.tagline}</Swash>
        </p>
        <p className={cn('mt-5 max-w-lg text-[#fffaf0]/80', flip && 'lg:ml-auto')}>{room.intro}</p>
        <div className={cn('mt-8 flex flex-wrap gap-3', flip && 'lg:justify-end')}>
          <ButtonLink to={`/museum/${room.id}`} variant="primary">
            Entrer dans la salle
          </ButtonLink>
          <ButtonLink to={`/visite?year=2026&exhibit=${items[0].id}`}>
            <Cube className="size-4" aria-hidden="true" />
            En 3D
          </ButtonLink>
        </div>
      </div>
      <ul
        className={cn(
          '-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pb-4 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-3 lg:items-start lg:overflow-visible lg:pb-0',
          flip && 'lg:order-1',
        )}
      >
        {items.map((exhibit, k) => (
          <li key={exhibit.id} className={cn('w-[15rem] shrink-0 snap-start lg:w-auto', k === 1 && 'lg:mt-16', k === 2 && 'lg:mt-6')}>
            <Parallax depth={[0.5, 1.4, 0.9][k]}>
              <ExhibitTile exhibit={exhibit} rotate={[-2.5, 1.8, -1][k]} />
            </Parallax>
          </li>
        ))}
      </ul>
    </ArtChapter>
  );
}

/** Sommaire des chapitres, fixé sur le côté sur les grands écrans (comme l'index d'un catalogue). */
function ChapterIndex() {
  const [active, setActive] = useState<string | null>(null);
  const [inside, setInside] = useState(false);
  useEffect(() => {
    const sections = ROOMS.map((r) => document.getElementById(`chapitre-${r.id}`)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id.replace('chapitre-', ''));
        });
        setInside(sections.some((s) => {
          const r = s.getBoundingClientRect();
          return r.top < window.innerHeight * 0.6 && r.bottom > window.innerHeight * 0.4;
        }));
      },
      { rootMargin: '-45% 0px -45% 0px' },
    );
    sections.forEach((s) => io.observe(s));
    const onScroll = () =>
      setInside(sections.some((s) => {
        const r = s.getBoundingClientRect();
        return r.top < window.innerHeight * 0.6 && r.bottom > window.innerHeight * 0.4;
      }));
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
    };
  }, []);
  return (
    <nav
      aria-label="Chapitres des salles"
      className={cn(
        'fixed top-1/2 left-5 z-30 hidden -translate-y-1/2 transition-opacity duration-500 2xl:block',
        inside ? 'opacity-100' : 'pointer-events-none opacity-0',
      )}
    >
      <ol className="space-y-1.5">
        {ROOMS.map((room) => (
          <li key={room.id}>
            <a
              href={`#chapitre-${room.id}`}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(`chapitre-${room.id}`)?.scrollIntoView({ behavior: 'smooth' });
              }}
              aria-current={active === room.id ? 'true' : undefined}
              className={cn(
                'flex items-baseline gap-3 text-[0.8rem] text-[#fffaf0] [text-shadow:0_1px_8px_rgb(0_0_0/0.7)] transition-opacity',
                active === room.id ? 'opacity-100' : 'opacity-55 hover:opacity-90',
              )}
            >
              <span className="caps w-6 text-[0.62rem] tracking-[0.1em] text-[#e3c77f]">{room.numeral}</span>
              <span className={cn(active === room.id && 'underline decoration-[#e3c77f] underline-offset-4')}>{room.short}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
