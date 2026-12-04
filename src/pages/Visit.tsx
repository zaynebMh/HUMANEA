import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type MouseEvent as ReactMouseEvent, type ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowClockwiseIcon as TurnRight,
  ArrowCounterClockwiseIcon as TurnLeft,
  ArrowDownIcon as Back,
  ArrowUpIcon as Forward,
  ArrowsInIcon as ExitFull,
  ArrowsOutIcon as Full,
  BookOpenTextIcon as Book,
  CaretLeftIcon as CaretLeft,
  CaretRightIcon as CaretRight,
  DoorOpenIcon as Door,
  HeadphonesIcon as Headphones,
  HourglassIcon as Hourglass,
  LightningIcon as Lightning,
  MapTrifoldIcon as MapIcon,
  MusicNotesIcon as MusicNotes,
  SpeakerSimpleSlashIcon as SoundOff,
  PauseIcon as Pause,
  PlayIcon as Play,
  QuestionIcon as Question,
  SkipBackIcon as SkipBack,
  SkipForwardIcon as SkipForward,
  SparkleIcon as Sparkle,
  SpeakerHighIcon as Speaker,
  SpeakerSlashIcon as SpeakerOff,
  StopIcon as Stop,
} from '@phosphor-icons/react';
import { EXHIBITS, FIRST_YEAR, LAST_YEAR, PRESENT_YEAR } from '../data/exhibits';
import { ROOMS, ROOM_BY_ID } from '../data/rooms';
import { useDocumentTitle } from '../hooks/useMuseumEffects';
import { useMuseumStore } from '../store/useMuseumStore';
import { cn, plural } from '../lib/utils';
import {
  INTRO_TEXT,
  narrationSupported,
  narrationText,
  playNarration,
  primeNarration,
  stopNarration,
  whenNarrationIdle,
} from '../lib/narration';
import { hasWebGL, Scene3DBoundary } from '../components/three';
import { Button, ButtonLink } from '../components/ui/Button';
import { Dialog } from '../components/ui/Dialog';
import { ProgressBar } from '../components/ui/Controls';
import { StatusBadge } from '../components/ui/StatusBadge';
import { FavoriteButton } from '../components/museum/FavoriteButton';
import { ExhibitImage } from '../components/museum/Cards';
import { VIBES, vibeLabel } from '../components/visit/eras';
import { END_WALL_Z, HALL, PEDESTALS, SLOTS, type Slot } from '../components/visit/layout';
import { ARCH_Z, walkable } from '../components/visit/navigation';
import { roman } from '../components/visit/roman';
import { useVisitStore, type VirtualKey } from '../components/visit/useVisitStore';
import type { Quality } from '../components/visit/MuseumScene';
import { Ambience, ambienceSupported } from '../components/visit/ambience';

const MuseumScene = lazy(() => import('../components/visit/MuseumScene'));

const SLOT_BY_ID = new Map(SLOTS.map((s) => [s.exhibit.id, s]));
const ENTRANCE = { x: 0, z: 5.2, yaw: 0 };

function autoQuality(): Quality {
  if (typeof window === 'undefined') return 'high';
  const coarse = window.matchMedia?.('(pointer: coarse)').matches;
  const cores = navigator.hardwareConcurrency ?? 4;
  return coarse || cores < 4 ? 'low' : 'high';
}

const clampYear = (y: number) => Math.min(LAST_YEAR, Math.max(FIRST_YEAR, Math.round(y)));

/** Lit l'URL une seule fois : ?year=2036&exhibit=crispr-2012 place le visiteur devant l'œuvre. */
function initFromUrl(params: URLSearchParams) {
  const store = useVisitStore.getState();
  const raw = Number(params.get('year'));
  let year = params.has('year') && Number.isFinite(raw) ? clampYear(raw) : store.year;
  const slot = SLOT_BY_ID.get(params.get('exhibit') ?? '');
  if (slot) {
    if (slot.exhibit.year > year) year = slot.exhibit.year;
    useVisitStore.setState({ year, target: null, nearId: slot.exhibit.id, pose: { ...slot.view } });
  } else {
    useVisitStore.setState({ year, target: null });
  }
}

export default function Visit() {
  useDocumentTitle('Visite 3D');
  const [params, setParams] = useSearchParams();
  useState(() => initFromUrl(params));
  const reduce = useMuseumStore((s) => s.settings.reduceMotion);
  const forced = params.get('q');
  const [quality, setQuality] = useState<Quality>(() => (forced === 'low' || forced === 'high' ? forced : autoQuality()));
  const [webgl] = useState(() => hasWebGL());
  const [failed, setFailed] = useState(false);
  const shell = useRef<HTMLDivElement>(null);
  const [top, setTop] = useState(81);
  const [isFull, setIsFull] = useState(false);
  const [showMap, setShowMap] = useState(() => typeof window === 'undefined' || window.innerWidth >= 768);
  const [helpOpen, setHelpOpen] = useState(false);

  const year = useVisitStore((s) => s.year);
  const setYear = useVisitStore((s) => s.setYear);
  const ready = useVisitStore((s) => s.ready);
  const markYear = useMuseumStore((s) => s.markYear);

  // Un lien vers /visite?year=…&exhibit=… alors que la visite est déjà ouverte : on s'y rend.
  const urlYear = params.get('year');
  const urlExhibit = params.get('exhibit');
  useEffect(() => {
    const store = useVisitStore.getState();
    const raw = Number(urlYear);
    if (urlYear !== null && Number.isFinite(raw) && clampYear(raw) !== store.year) store.setYear(clampYear(raw));
    const slot = urlExhibit ? SLOT_BY_ID.get(urlExhibit) : undefined;
    if (slot) {
      if (slot.exhibit.year > useVisitStore.getState().year) store.setYear(slot.exhibit.year);
      store.goTo({ ...slot.view, id: slot.exhibit.id });
    }
  }, [urlYear, urlExhibit]);

  // La scène occupe tout l'écran sous l'en-tête.
  useEffect(() => {
    const measure = () => setTop(Math.round((shell.current?.getBoundingClientRect().top ?? 81) + window.scrollY));
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, []);

  // L'année de la visite reste dans l'adresse (partageable), et compte pour le passeport.
  useEffect(() => {
    const id = window.setTimeout(() => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          next.set('year', String(year));
          next.delete('exhibit');
          return next;
        },
        { replace: true },
      );
      if (EXHIBITS.some((e) => e.year === year)) markYear(year);
    }, 450);
    return () => window.clearTimeout(id);
  }, [year, setParams, markYear]);

  useEffect(() => {
    const onChange = () => setIsFull(document.fullscreenElement === shell.current);
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);

  useEffect(
    () => () => {
      stopNarration();
      useVisitStore.getState().setSpeaking(false);
    },
    [],
  );

  // Ambiance sonore générée : elle suit l'année et s'efface quand l'audioguide parle.
  const [sound, setSound] = useState(false);
  const ambience = useRef<Ambience | null>(null);
  const speaking = useVisitStore((s) => s.speaking);
  const toggleSound = async () => {
    if (ambience.current) {
      const a = ambience.current;
      ambience.current = null;
      setSound(false);
      await a.stop();
      return;
    }
    try {
      const a = new Ambience(useVisitStore.getState().year);
      ambience.current = a;
      await a.start();
      setSound(true);
    } catch {
      ambience.current = null;
      setSound(false);
    }
  };
  useEffect(() => ambience.current?.setYear(year), [year]);
  useEffect(() => ambience.current?.duck(speaking), [speaking]);
  useEffect(() => () => void ambience.current?.stop(), []);

  const toggleFull = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await shell.current?.requestFullscreen();
    } catch {
      /* plein écran refusé : on reste dans la page */
    }
  };

  // Raccourcis : Page précédente / suivante pour changer d'année, M pour le plan, H pour l'aide.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
      if (document.querySelector('dialog[open]')) return;
      if (e.key === 'PageUp') {
        e.preventDefault();
        setYear(clampYear(useVisitStore.getState().year + 1));
      } else if (e.key === 'PageDown') {
        e.preventDefault();
        setYear(clampYear(useVisitStore.getState().year - 1));
      } else if (e.key.toLowerCase() === 'm') setShowMap((v) => !v);
      else if (e.key.toLowerCase() === 'h' || e.key === '?') setHelpOpen(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [setYear]);

  const can3D = webgl && !failed;

  return (
    <section
      ref={shell}
      aria-labelledby="visit-title"
      data-ready={ready}
      data-no-reveal
      className="relative isolate overflow-hidden bg-abyss select-none"
      style={{ height: isFull ? '100vh' : `max(560px, calc(100svh - ${top}px))` }}
    >
      <h1 id="visit-title" className="sr-only">
        Visite 3D du musée HUMANÉA, en {year}
      </h1>
      <p id="visit-instructions" className="sr-only">
        Avancez avec les touches Z, Q, S, D ou W, A, S, D, ou avec les flèches. Glissez pour regarder autour de vous.
        Cliquez sur une œuvre pour vous placer devant, ou au sol pour vous y rendre. Changez d’année avec le curseur du
        temps ou les touches Page précédente et Page suivante. La visite guidée vous emmène d’œuvre en œuvre.
      </p>

      {can3D ? (
        <div className="absolute inset-0" role="region" aria-label="Galerie en 3D" aria-describedby="visit-instructions">
          <Scene3DBoundary fallback={null} onError={() => setFailed(true)}>
            <Suspense fallback={null}>
              <MuseumScene
                quality={quality}
                reduce={reduce}
                onDecline={forced ? undefined : () => setQuality('low')}
              />
            </Suspense>
          </Scene3DBoundary>
        </div>
      ) : (
        <NoWebGL />
      )}

      {can3D && (
        <>
          <LoadingVeil />
          <YearFlash reduce={reduce} />
          <div className="pointer-events-none absolute inset-0 flex flex-col p-3 sm:p-5">
            <div className="grid grid-cols-[1fr_auto] items-start gap-3 lg:grid-cols-[1fr_auto_1fr]">
              <RoomBadge />
              <div className="order-last col-span-2 flex justify-center lg:order-none lg:col-span-1">
                <YearDial />
              </div>
              <div className="flex flex-col items-end gap-2 justify-self-end">
              <div className="pointer-events-auto flex flex-wrap justify-end gap-1.5">
                <ToolButton
                  className="hidden sm:grid"
                  label={showMap ? 'Masquer le plan' : 'Afficher le plan'}
                  pressed={showMap}
                  onClick={() => setShowMap((v) => !v)}
                >
                  <MapIcon />
                </ToolButton>
                <ToolButton
                  className="hidden sm:grid"
                  label={quality === 'high' ? 'Qualité haute : passer en mode économe' : 'Mode économe : passer en qualité haute'}
                  pressed={quality === 'high'}
                  onClick={() => setQuality((q) => (q === 'high' ? 'low' : 'high'))}
                >
                  {quality === 'high' ? <Sparkle /> : <Lightning />}
                </ToolButton>
                {ambienceSupported() && (
                  <ToolButton
                    label={sound ? 'Couper l’ambiance sonore' : 'Écouter l’ambiance sonore de l’époque'}
                    pressed={sound}
                    onClick={toggleSound}
                  >
                    {sound ? <MusicNotes /> : <SoundOff />}
                  </ToolButton>
                )}
                <ToolButton label={isFull ? 'Quitter le plein écran' : 'Plein écran'} onClick={toggleFull}>
                  {isFull ? <ExitFull /> : <Full />}
                </ToolButton>
                <ToolButton label="Aide : comment se déplacer" onClick={() => setHelpOpen(true)}>
                  <Question />
                </ToolButton>
              </div>
              {showMap && <MiniMap className="hidden lg:block" />}
              </div>
            </div>

            <div className="mt-auto flex flex-col gap-2 sm:gap-3">
              <div className="flex items-end justify-between gap-3">
                <MovePad />
                {showMap && <MiniMap className="hidden sm:block lg:hidden" />}
              </div>
              <InfoPanel />
            </div>
          </div>
          <Announcer />
        </>
      )}

      <Dialog open={helpOpen} onClose={() => setHelpOpen(false)} title="Se déplacer dans le musée">
        <HelpContent />
      </Dialog>
    </section>
  );
}

/* -------------------------------------------------------------------------- */

function ToolButton({
  label,
  onClick,
  pressed,
  small,
  className,
  children,
}: {
  label: string;
  onClick: () => void;
  pressed?: boolean;
  small?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      className={cn(
        'glass group grid shrink-0 place-items-center rounded-full text-gold-ink transition-colors hover:text-ink [&>svg]:size-5',
        small ? 'size-9' : 'size-10 sm:size-11',
        className,
        pressed && 'shadow-[inset_0_0_0_1px_var(--color-gold)]',
      )}
    >
      {children}
    </button>
  );
}

function RoomBadge() {
  const roomIndex = useVisitStore((s) => s.roomIndex);
  const room = roomIndex >= 0 ? ROOMS[roomIndex] : null;
  return (
    <div className="glass max-w-full min-w-0 justify-self-start rounded-2xl px-3 py-2 sm:max-w-xs sm:px-4 sm:py-3">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={room?.id ?? 'hall'}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.3 }}
        >
          <p className="caps truncate text-[0.6rem] tracking-[0.2em]" style={{ color: room ? room.ink : 'var(--color-gold-ink)' }}>
            {room ? `Salle ${room.numeral} · ${room.pigment}` : 'Vestibule'}
          </p>
          <p className="truncate font-display text-base leading-tight sm:whitespace-normal sm:text-xl">
            {room ? room.nameFr : 'Entrée du musée'}
          </p>
          <p className="mt-0.5 hidden text-sm text-mist italic sm:block">
            {room ? room.tagline : 'Choisissez une année, puis entrez dans la galerie.'}
          </p>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Le cadran du temps : l'année change les œuvres, les cartels et l'ambiance   */

function YearDial() {
  const year = useVisitStore((s) => s.year);
  const setYear = useVisitStore((s) => s.setYear);
  const vibe = vibeLabel(year);
  const shown = useMemo(() => EXHIBITS.filter((e) => e.year <= year).length, [year]);
  const fresh = useMemo(() => EXHIBITS.filter((e) => e.year === year).length, [year]);
  const upcoming = EXHIBITS.length - shown;
  const era = year > PRESENT_YEAR ? 'futur imaginé' : year === PRESENT_YEAR ? 'aujourd’hui' : 'passé vérifié';

  return (
    <div className="pointer-events-auto glass flex w-full items-center gap-2 rounded-[1.6rem] px-2 py-1.5 sm:gap-3 lg:w-[min(44rem,100%)]">
      <ToolButton small label="Année précédente" onClick={() => setYear(clampYear(year - 1))}>
        <CaretLeft weight="bold" />
      </ToolButton>
      <p className="w-[4.6rem] shrink-0 text-center font-display text-[2.1rem] leading-none tabular-nums sm:w-[5.4rem] sm:text-[2.5rem]" aria-hidden="true">
        {year}
      </p>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-3">
          <p className="min-w-0 truncate">
            <span className="caps hidden text-[0.56rem] tracking-[0.2em] text-gold-ink sm:inline">
              Anno {roman(year)} · {era}
            </span>{' '}
            <span className="text-[0.9rem] italic">{vibe.name}</span>
          </p>
          <p className="hidden shrink-0 text-[0.7rem] text-mist sm:block">
            {shown} exposées · {upcoming} à venir
            {fresh > 0 && <span className="text-gold-ink"> · {plural(fresh, 'nouvelle', 'nouvelles')}</span>}
          </p>
        </div>
        <input
          type="range"
          className="time-range w-full"
          min={FIRST_YEAR}
          max={LAST_YEAR}
          step={1}
          value={year}
          onChange={(e) => setYear(clampYear(Number(e.target.value)))}
          aria-label="Année de la visite"
          aria-valuetext={`${year}, ${vibe.name}, ${shown} œuvres exposées`}
        />
        <div className="-mt-0.5 flex justify-between">
          {VIBES.map((v) => (
            <button
              key={v.year}
              type="button"
              onClick={() => setYear(v.year)}
              className={cn(
                'caps rounded-full px-1 text-[0.56rem] tracking-[0.1em] transition-colors hover:text-ink',
                v.year === year ? 'text-ink underline decoration-gold underline-offset-4' : 'text-mist',
              )}
              aria-label={`Aller en ${v.year} : ${v.name}`}
            >
              {v.year}
            </button>
          ))}
        </div>
      </div>
      <ToolButton small label="Année suivante" onClick={() => setYear(clampYear(year + 1))}>
        <CaretRight weight="bold" />
      </ToolButton>
    </div>
  );
}

/** Quand l'année change, son nom et son ambiance s'affichent un instant au centre. */
function YearFlash({ reduce }: { reduce: boolean }) {
  const year = useVisitStore((s) => s.year);
  const ready = useVisitStore((s) => s.ready);
  const [shown, setShown] = useState<number | null>(null);
  const first = useRef(true);
  useEffect(() => {
    if (!ready) return;
    if (first.current) {
      first.current = false;
      return;
    }
    const show = window.setTimeout(() => setShown(year), 380);
    const hide = window.setTimeout(() => setShown(null), 380 + (reduce ? 2200 : 2800));
    return () => {
      window.clearTimeout(show);
      window.clearTimeout(hide);
    };
  }, [year, ready, reduce]);
  const vibe = shown ? vibeLabel(shown) : null;
  return (
    <AnimatePresence>
      {shown && vibe && (
        <motion.div
          key={shown}
          aria-hidden="true"
          initial={{ opacity: 0, scale: 0.96, filter: 'blur(6px)' }}
          animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
          exit={{ opacity: 0, scale: 1.02, filter: 'blur(4px)' }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          className="pointer-events-none absolute inset-x-0 top-[38%] z-10 flex flex-col items-center px-6 text-center"
        >
          <p className="caps text-xs tracking-[0.5em] text-[#f1dc9e] [text-shadow:0_1px_12px_rgb(0_0_0/0.6)]">Anno {roman(shown)}</p>
          <p className="font-display text-7xl text-[#fffaf0] tabular-nums [text-shadow:0_2px_30px_rgb(0_0_0/0.55)] sm:text-8xl">
            {shown}
          </p>
          <p className="mt-1 max-w-lg text-lg text-[#fffaf0] italic [text-shadow:0_1px_14px_rgb(0_0_0/0.7)]">{vibe.mood}</p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function LoadingVeil() {
  const ready = useVisitStore((s) => s.ready);
  const progress = useVisitStore((s) => s.progress);
  return (
    <AnimatePresence>
      {!ready && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0 z-20 grid place-items-center bg-abyss"
        >
          <div className="w-72 text-center">
            <p className="caps text-[0.66rem] tracking-[0.3em] text-gold-ink">HUMANÉA</p>
            <p className="mt-2 font-display text-2xl">Accrochage des œuvres…</p>
            <div className="mt-4">
              <ProgressBar value={progress} label="Préparation de la galerie" />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/* -------------------------------------------------------------------------- */
/* Le panneau d'information, comme un sous-titre devant chaque œuvre          */

const tourStops = (year: number) => SLOTS.filter((s) => s.exhibit.year <= year);

function InfoPanel() {
  const nearId = useVisitStore((s) => s.nearId);
  const year = useVisitStore((s) => s.year);
  const setYear = useVisitStore((s) => s.setYear);
  const target = useVisitStore((s) => s.target);
  const goTo = useVisitStore((s) => s.goTo);
  const markVisited = useMuseumStore((s) => s.markVisited);
  const slot = nearId ? SLOT_BY_ID.get(nearId) ?? null : null;
  const visible = slot ? slot.exhibit.year <= year : false;

  const [tour, setTour] = useState<{ index: number; playing: boolean } | null>(null);
  const [audio, setAudio] = useState(true);
  const speaking = useVisitStore((s) => s.speaking);
  const setSpeaking = useVisitStore((s) => s.setSpeaking);
  const stops = useMemo(() => tourStops(year), [year]);

  // Une œuvre regardée deux secondes et demie compte comme visitée.
  useEffect(() => {
    if (!slot || !visible) return;
    const id = window.setTimeout(() => markVisited(slot.exhibit.id), 2500);
    return () => window.clearTimeout(id);
  }, [slot, visible, markVisited]);

  // Changer d'année arrête la visite guidée (la collection a changé).
  useEffect(() => {
    setTour(null);
    stopNarration();
    setSpeaking(false);
  }, [year]);

  const goToStop = useCallback(
    (index: number) => {
      const stop = stops[index];
      if (!stop) return;
      stopNarration();
      setSpeaking(false);
      goTo({ ...stop.view, id: stop.exhibit.id });
    },
    [stops, goTo],
  );

  const startTour = () => {
    if (stops.length === 0) return;
    const current = slot ? stops.findIndex((s) => s.exhibit.id === slot.exhibit.id) : -1;
    const index = current >= 0 ? current : 0;
    setTour({ index, playing: true });
    goToStop(index);
    // L'introduction du Conteur pendant le trajet vers la première œuvre.
    if (audio && narrationSupported()) {
      setSpeaking(true);
      playNarration('intro', 'fiche', INTRO_TEXT, () => setSpeaking(false));
    }
  };
  const step = (delta: number) => {
    if (!tour) return;
    const index = Math.min(stops.length - 1, Math.max(0, tour.index + delta));
    setTour({ index, playing: tour.playing });
    goToStop(index);
  };

  // Lecture automatique : à l'arrivée devant l'œuvre, on écoute (ou on lit), puis on avance.
  const expected = tour ? stops[tour.index]?.exhibit.id : undefined;
  useEffect(() => {
    if (!tour?.playing || target) return;
    if (nearId !== expected) {
      setTour((t) => (t ? { ...t, playing: false } : t));
      return;
    }
    let cancelled = false;
    let timer = 0;
    const advance = () => {
      if (cancelled) return;
      if (tour.index >= stops.length - 1) {
        setTour({ index: tour.index, playing: false });
        return;
      }
      setTour({ index: tour.index + 1, playing: true });
      goToStop(tour.index + 1);
    };
    const ex = stops[tour.index].exhibit;
    let cancelWait = () => {};
    if (audio && narrationSupported()) {
      // On laisse le Conteur finir sa phrase (l'introduction, par exemple) avant de présenter l'œuvre.
      cancelWait = whenNarrationIdle(() => {
        if (cancelled) return;
        setSpeaking(true);
        playNarration(ex.id, 'court', narrationText(ex, 'court'), () => {
          setSpeaking(false);
          timer = window.setTimeout(advance, 1200);
        });
      });
    } else {
      timer = window.setTimeout(advance, 9000);
    }
    return () => {
      cancelled = true;
      cancelWait();
      window.clearTimeout(timer);
    };
  }, [tour, target, nearId, expected, audio, stops, goToStop]);

  const listen = () => {
    if (!slot) return;
    if (speaking) {
      stopNarration();
      setSpeaking(false);
      return;
    }
    const ex = slot.exhibit;
    setSpeaking(true);
    playNarration(ex.id, 'fiche', narrationText(ex, 'fiche'), () => setSpeaking(false));
  };

  return (
    <div className="pointer-events-auto mx-auto flex w-full max-w-3xl flex-col gap-2">
      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {!tour ? (
          <Button size="sm" variant="primary" onClick={startTour} disabled={stops.length === 0}>
            <Play className="size-4" aria-hidden="true" />
            Visite guidée
          </Button>
        ) : (
          <div className="glass flex items-center gap-1 rounded-full px-1.5 py-1">
            <ToolButton label="Œuvre précédente" onClick={() => step(-1)}>
              <SkipBack />
            </ToolButton>
            <ToolButton
              label={tour.playing ? 'Mettre la visite en pause' : 'Reprendre la visite'}
              pressed={tour.playing}
              onClick={() => {
                if (tour.playing) {
                  stopNarration();
                  setSpeaking(false);
                  setTour({ ...tour, playing: false });
                } else {
                  setTour({ ...tour, playing: true });
                  goToStop(tour.index);
                }
              }}
            >
              {tour.playing ? <Pause /> : <Play />}
            </ToolButton>
            <span className="caps px-1 text-[0.62rem] tracking-[0.16em] text-mist tabular-nums" aria-live="polite">
              {tour.index + 1} / {stops.length}
            </span>
            <ToolButton label="Œuvre suivante" onClick={() => step(1)}>
              <SkipForward />
            </ToolButton>
            <ToolButton
              label="Arrêter la visite guidée"
              onClick={() => {
                stopNarration();
                setSpeaking(false);
                setTour(null);
              }}
            >
              <Stop />
            </ToolButton>
          </div>
        )}
        {narrationSupported() && (
          <ToolButton
            label={audio ? 'Couper la voix du Conteur pendant la visite guidée' : 'Faire parler le Conteur pendant la visite guidée'}
            pressed={audio}
            onClick={() => {
              if (audio) {
                stopNarration();
                setSpeaking(false);
              } else {
                primeNarration();
              }
              setAudio((a) => !a);
            }}
          >
            {audio ? <Headphones /> : <SpeakerOff />}
          </ToolButton>
        )}
        <ToolButton label="Revenir à l’entrée" onClick={() => goTo({ ...ENTRANCE })}>
          <Door />
        </ToolButton>
      </div>

      <AnimatePresence mode="wait">
        {slot && visible ? (
          <motion.section
            key={slot.exhibit.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            aria-label={`Œuvre : ${slot.exhibit.title}`}
            className="glass rounded-3xl p-3 sm:p-4"
          >
            <ExhibitPanel slot={slot} speaking={speaking} onListen={listen} />
          </motion.section>
        ) : slot ? (
          <motion.section
            key={`${slot.exhibit.id}-veiled`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.35 }}
            aria-label="Œuvre à venir"
            className="glass flex flex-wrap items-center gap-3 rounded-3xl p-4"
          >
            <Hourglass className="size-8 shrink-0 text-gold-ink" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="font-display text-xl">Une œuvre est encore voilée</p>
              <p className="text-sm text-mist">
                Cette réussite entrera dans la {ROOM_BY_ID[slot.exhibit.room].nameFr.toLowerCase()} en {slot.exhibit.year}.
                Avancez dans le temps pour la découvrir.
              </p>
            </div>
            <Button size="sm" variant="primary" onClick={() => setYear(slot.exhibit.year)}>
              Voyager en {slot.exhibit.year}
            </Button>
          </motion.section>
        ) : (
          <motion.p
            key="hint"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="glass mx-auto rounded-full px-4 py-2 text-center text-xs text-mist sm:text-sm"
          >
            <span className="hidden sm:inline">
              Avancez avec <Kbd>Z</Kbd> <Kbd>Q</Kbd> <Kbd>S</Kbd> <Kbd>D</Kbd> ou les flèches · glissez pour regarder ·
              cliquez sur une œuvre ou au sol
            </span>
            <span className="sm:hidden">Glissez pour regarder · touchez une œuvre</span>
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

function ExhibitPanel({ slot, speaking, onListen }: { slot: Slot; speaking: boolean; onListen: () => void }) {
  const { exhibit, room } = slot;
  return (
    <div className="flex gap-4">
      <div className="frame hidden w-36 shrink-0 self-start overflow-hidden rounded-lg sm:block">
        <ExhibitImage exhibit={exhibit} badge={false} className="aspect-[4/3]" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="caps text-[0.6rem] tracking-[0.18em]" style={{ color: room.ink }}>
            Salle {room.numeral} · {exhibit.year}
            <span className="hidden sm:inline"> · {exhibit.category}</span>
            <span className="sm:hidden"> · {exhibit.status === 'verified' ? 'vérifiée' : 'imaginée'}</span>
          </p>
          <span className="hidden sm:inline-flex">
            <StatusBadge status={exhibit.status} />
          </span>
        </div>
        <h2 className="mt-1 font-display text-lg leading-tight sm:text-2xl">{exhibit.title}</h2>
        <p className="mt-1 line-clamp-2 text-sm sm:line-clamp-3 sm:text-[0.95rem]">{exhibit.summary}</p>
        <div className="mt-2 flex flex-wrap items-center gap-2 sm:mt-2.5">
          <ButtonLink to={`/exhibit/${exhibit.id}`} size="sm" variant="primary">
            <Book className="size-4" aria-hidden="true" />
            Lire la fiche
          </ButtonLink>
          {narrationSupported() && (
            <Button size="sm" onClick={onListen} aria-pressed={speaking}>
              {speaking ? <SpeakerOff className="size-4" aria-hidden="true" /> : <Speaker className="size-4" aria-hidden="true" />}
              {speaking ? 'Arrêter' : 'Écouter'}
            </Button>
          )}
          <FavoriteButton id={exhibit.id} title={exhibit.title} />
        </div>
      </div>
    </div>
  );
}

const Kbd = ({ children }: { children: ReactNode }) => (
  <kbd className="rounded border border-line-strong bg-night px-1.5 py-0.5 font-sans text-[0.7rem] text-ink not-italic">{children}</kbd>
);

/* -------------------------------------------------------------------------- */
/* Plan de la galerie : position, œuvres exposées ou voilées, clic pour s'y rendre */

const MAP_W = 300;
const MAP_H = 50;
const LEN = HALL.entranceZ - END_WALL_Z;
const mapX = (z: number) => ((HALL.entranceZ - z) / LEN) * MAP_W;
const mapY = (x: number) => ((x + HALL.halfWidth) / (HALL.halfWidth * 2)) * MAP_H;

function MiniMap({ className }: { className?: string }) {
  const pose = useVisitStore((s) => s.pose);
  const year = useVisitStore((s) => s.year);
  const nearId = useVisitStore((s) => s.nearId);
  const goTo = useVisitStore((s) => s.goTo);
  const svg = useRef<SVGSVGElement>(null);

  const onClick = (e: ReactMouseEvent<SVGSVGElement>) => {
    const rect = svg.current?.getBoundingClientRect();
    if (!rect) return;
    const u = ((e.clientX - rect.left) / rect.width) * MAP_W;
    const v = ((e.clientY - rect.top) / rect.height) * MAP_H;
    const z = HALL.entranceZ - (u / MAP_W) * LEN;
    const x = (v / MAP_H) * HALL.halfWidth * 2 - HALL.halfWidth;
    goTo(walkable(x, z));
  };

  const angle = (Math.atan2(-Math.sin(pose.yaw), Math.cos(pose.yaw)) * 180) / Math.PI;

  return (
    <figure className={cn('pointer-events-auto glass ml-auto w-[19rem] rounded-2xl p-2.5', className)}>
      <figcaption className="caps mb-1.5 flex justify-between gap-2 text-[0.56rem] tracking-[0.18em] text-mist">
        <span>Plan de la galerie</span>
        <span>Cliquez pour y aller</span>
      </figcaption>
      <svg
        ref={svg}
        viewBox={`-2 -2 ${MAP_W + 4} ${MAP_H + 4}`}
        className="block w-full cursor-crosshair"
        role="img"
        aria-label={`Plan de la galerie. Vous êtes ${pose.z > 0 ? 'dans le vestibule' : `dans la salle ${ROOMS[Math.min(4, Math.floor(-pose.z / 17.6))].numeral}`}.`}
        onClick={onClick}
      >
        <rect x="0" y="0" width={MAP_W} height={MAP_H} rx="3" fill="var(--color-night)" stroke="var(--color-gold-line)" />
        {ROOMS.map((room, i) => {
          const x0 = mapX(ARCH_Z[i]);
          const x1 = i < ROOMS.length - 1 ? mapX(ARCH_Z[i + 1]) : MAP_W;
          return (
            <g key={room.id}>
              <rect x={x0} y="0" width={x1 - x0} height={MAP_H} fill={room.accent} opacity="0.08" />
              <line x1={x0} y1="0" x2={x0} y2={MAP_H} stroke="var(--color-gold)" strokeWidth="1.2" />
              <text
                x={(x0 + x1) / 2}
                y={MAP_H / 2 + 3.5}
                textAnchor="middle"
                fontSize="10"
                fill="var(--color-mist)"
                fontFamily="var(--font-caps)"
                opacity="0.7"
              >
                {room.numeral}
              </text>
            </g>
          );
        })}
        {PEDESTALS.map((p) => (
          <circle key={p.room.id} cx={mapX(p.z)} cy={mapY(p.x)} r="3.6" fill="none" stroke="var(--color-gold)" strokeWidth="0.8" />
        ))}
        {SLOTS.map((s) => {
          const on = s.exhibit.year <= year;
          const near = s.exhibit.id === nearId;
          return (
            <rect
              key={s.exhibit.id}
              x={mapX(s.z) - 3.2}
              y={s.side === -1 ? 1.2 : MAP_H - 3.2}
              width="6.4"
              height="2"
              rx="0.6"
              fill={on ? (near ? 'var(--color-ink)' : 'var(--color-gold)') : 'none'}
              stroke={on ? 'none' : 'var(--color-mist)'}
              strokeWidth="0.6"
              strokeDasharray={on ? undefined : '1 1'}
            />
          );
        })}
        <g transform={`translate(${mapX(pose.z)} ${mapY(pose.x)}) rotate(${angle})`}>
          <circle r="6" fill="var(--color-gold)" opacity="0.25" />
          <path d="M6 0 L-3.5 -3.8 L-1.5 0 L-3.5 3.8 Z" fill="var(--color-ink)" />
        </g>
      </svg>
    </figure>
  );
}

/* -------------------------------------------------------------------------- */
/* Commandes tactiles : marcher et tourner sans clavier                         */

function MovePad() {
  const press = useVisitStore((s) => s.press);
  useEffect(() => () => (['forward', 'back', 'left', 'right'] as VirtualKey[]).forEach((k) => press(k, false)), [press]);
  const pad = (key: VirtualKey, label: string, icon: ReactNode, className: string) => (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cn(
        'glass grid size-11 touch-none place-items-center rounded-full text-gold-ink active:bg-fill-strong [&>svg]:size-5',
        className,
      )}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        press(key, true);
      }}
      onPointerUp={() => press(key, false)}
      onPointerCancel={() => press(key, false)}
      onLostPointerCapture={() => press(key, false)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          press(key, true);
        }
      }}
      onKeyUp={() => press(key, false)}
      onContextMenu={(e) => e.preventDefault()}
    >
      {icon}
    </button>
  );
  return (
    <div className="pointer-events-auto grid grid-cols-3 grid-rows-2 gap-1.5 md:hidden" aria-label="Se déplacer" role="group">
      {pad('forward', 'Avancer', <Forward weight="bold" />, 'col-start-2')}
      {pad('left', 'Tourner à gauche', <TurnLeft weight="bold" />, 'col-start-1 row-start-2')}
      {pad('back', 'Reculer', <Back weight="bold" />, 'col-start-2 row-start-2')}
      {pad('right', 'Tourner à droite', <TurnRight weight="bold" />, 'col-start-3 row-start-2')}
    </div>
  );
}

/* -------------------------------------------------------------------------- */

/** Annonce discrète pour les lecteurs d'écran : salle, œuvre proche, année. */
function Announcer() {
  const roomIndex = useVisitStore((s) => s.roomIndex);
  const nearId = useVisitStore((s) => s.nearId);
  const year = useVisitStore((s) => s.year);
  const [text, setText] = useState('');
  useEffect(() => {
    const id = window.setTimeout(() => {
      const room = roomIndex >= 0 ? ROOMS[roomIndex] : null;
      const slot = nearId ? SLOT_BY_ID.get(nearId) : null;
      const parts = [`Année ${year}, ${vibeLabel(year).name}.`, room ? `Salle ${room.numeral} : ${room.nameFr}.` : 'Vestibule.'];
      if (slot) parts.push(slot.exhibit.year <= year ? `Devant : ${slot.exhibit.title}, ${slot.exhibit.year}.` : 'Devant une œuvre encore voilée.');
      setText(parts.join(' '));
    }, 700);
    return () => window.clearTimeout(id);
  }, [roomIndex, nearId, year]);
  return (
    <p className="sr-only" aria-live="polite">
      {text}
    </p>
  );
}

function HelpContent() {
  const rows: [string, string][] = [
    ['Z Q S D, W A S D ou flèches', 'Avancer, reculer, se décaler, tourner'],
    ['Maj (maintenue)', 'Marcher plus vite'],
    ['Glisser avec la souris ou le doigt', 'Regarder autour de soi'],
    ['Molette', 'Avancer ou reculer en douceur'],
    ['Clic sur une œuvre', 'Se placer devant elle et lire son cartel'],
    ['Clic au sol ou sur le plan', 'S’y rendre'],
    ['Page précédente / suivante', 'Changer d’année'],
    ['M', 'Afficher ou masquer le plan'],
  ];
  return (
    <div className="space-y-4">
      <p>
        Le musée change avec l’année choisie : les œuvres qui n’ont pas encore eu lieu sont voilées, les cartels se mettent
        à jour et la lumière passe du matin d’archives de 2006 à la nuit étoilée de 2046.
      </p>
      <dl className="divide-y divide-line rounded-2xl border border-line">
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-1 px-4 py-2.5 sm:grid-cols-[13rem_1fr]">
            <dt className="font-semibold">{k}</dt>
            <dd className="text-mist">{v}</dd>
          </div>
        ))}
      </dl>
      <p className="text-sm text-mist">
        Sans souris ni clavier ? La <strong className="text-ink">visite guidée</strong> vous emmène d’œuvre en œuvre. La
        collection reste aussi consultable en 2D dans <Link to="/museum" className="underline">le musée</Link> et la{' '}
        <Link to="/time-machine" className="underline" lang="en">Time Machine</Link>.
      </p>
    </div>
  );
}

function NoWebGL() {
  return (
    <div className="grid h-full place-items-center p-6">
      <div className="glass max-w-lg rounded-3xl p-8 text-center">
        <p className="caps text-[0.66rem] tracking-[0.3em] text-gold-ink">Visite 3D indisponible</p>
        <p className="mt-2 font-display text-3xl">Votre navigateur n’affiche pas la 3D</p>
        <p className="mt-3 text-mist">
          La galerie en trois dimensions a besoin de WebGL. Toute la collection reste accessible : parcourez les salles ou
          voyagez dans le temps année par année.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <ButtonLink to="/museum" variant="primary">
            Parcourir les salles
          </ButtonLink>
          <ButtonLink to="/time-machine">Remonter le temps</ButtonLink>
        </div>
      </div>
    </div>
  );
}
