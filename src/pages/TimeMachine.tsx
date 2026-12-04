import { useEffect, useMemo, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CaretLeftIcon as ChevronLeft,
  CubeIcon as Cube,
  CaretRightIcon as ChevronRight,
} from '@phosphor-icons/react';
import { Page, PageHeader, Container } from '../components/layout/Page';
import { Button, ButtonLink } from '../components/ui/Button';
import { Segmented } from '../components/ui/Controls';
import { EmptyState } from '../components/ui/Feedback';
import { ExhibitCard } from '../components/museum/Cards';
import { EXHIBITS, FIRST_YEAR, LAST_YEAR, PRESENT_YEAR, sortByYear } from '../data/exhibits';
import { useMuseumStore } from '../store/useMuseumStore';
import { cn, plural } from '../lib/utils';

type Show = 'all' | 'verified' | 'imagined';

const YEARS = Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i);
const ERAS = [
  { from: 2006, to: 2015, label: '2006 – 2015' },
  { from: 2016, to: 2026, label: '2016 – 2026' },
  { from: 2027, to: 2036, label: '2027 – 2036' },
  { from: 2037, to: 2046, label: '2037 – 2046' },
];

const clampYear = (y: number) => Math.min(LAST_YEAR, Math.max(FIRST_YEAR, y));

export default function TimeMachine() {
  const [params, setParams] = useSearchParams();
  const rawYear = Number(params.get('year'));
  const year = Number.isFinite(rawYear) && rawYear >= FIRST_YEAR ? clampYear(rawYear) : 2015;
  const showParam = params.get('show');
  const show: Show = showParam === 'verified' || showParam === 'imagined' ? showParam : 'all';
  const markYear = useMuseumStore((s) => s.markYear);
  const previousYear = useRef(year);
  const direction = year >= previousYear.current ? 1 : -1;

  const pool = useMemo(
    () => (show === 'all' ? EXHIBITS : EXHIBITS.filter((e) => e.status === show)),
    [show],
  );
  const yearsWith = useMemo(() => [...new Set(pool.map((e) => e.year))].sort((a, b) => a - b), [pool]);
  const items = useMemo(() => sortByYear(pool.filter((e) => e.year === year)), [pool, year]);
  const prevYear = [...yearsWith].reverse().find((y) => y < year);
  const nextYear = yearsWith.find((y) => y > year);

  const setYear = (y: number) => {
    previousYear.current = year;
    const next = new URLSearchParams(params);
    next.set('year', String(clampYear(y)));
    setParams(next, { replace: true });
  };

  const setShow = (value: Show) => {
    const next = new URLSearchParams(params);
    if (value === 'all') next.delete('show');
    else next.set('show', value);
    setParams(next, { replace: true });
  };

  useEffect(() => {
    if (EXHIBITS.some((e) => e.year === year)) markYear(year);
  }, [year, markYear]);

  const isFuture = year > PRESENT_YEAR;
  const isPresent = year === PRESENT_YEAR;

  return (
    <Page title="Time Machine">
      <PageHeader
        title="The Time Machine"
        titleLang="en"
        lead="Choisissez une année entre 2006 et 2046. À gauche de 2026, l’histoire vérifiée ; à droite, l’avenir que nous avons imaginé."
      />

      <Container>
        <section aria-label="Sélecteur d’année" className="glass rounded-[2rem] p-6 sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p
                className={cn(
                  'font-display text-[clamp(4.5rem,15vw,10rem)] leading-[0.85] font-bold tabular-nums',
                  isFuture ? 'text-violet-soft' : 'text-cyan',
                  isPresent && 'text-ink',
                )}
              >
                {year}
              </p>
              <p className="mt-3 text-lg">
                {isPresent ? 'Notre présent' : isFuture ? 'Le futur imaginé' : 'Le passé vérifié'}
              </p>
              <p className="text-mist">{plural(items.length, 'œuvre exposée', 'œuvres exposées')}</p>
            </div>
            <div className="flex flex-col items-start gap-4 sm:items-end">
              <Segmented<Show>
                label="Afficher"
                value={show}
                onChange={setShow}
                options={[
                  { value: 'all', label: 'Tout' },
                  { value: 'verified', label: 'Vérifié' },
                  { value: 'imagined', label: 'Imaginé' },
                ]}
              />
              <div className="flex gap-2">
                <Button onClick={() => prevYear && setYear(prevYear)} disabled={!prevYear}>
                  <ChevronLeft className="size-5" aria-hidden="true" />
                  {prevYear ? (
                    <>
                      <span className="hidden sm:inline">Retour en </span>
                      {prevYear}
                    </>
                  ) : (
                    'Début'
                  )}
                </Button>
                <Button onClick={() => nextYear && setYear(nextYear)} disabled={!nextYear}>
                  {nextYear ? (
                    <>
                      <span className="hidden sm:inline">Aller en </span>
                      {nextYear}
                    </>
                  ) : (
                    'Fin'
                  )}
                  <ChevronRight className="size-5" aria-hidden="true" />
                </Button>
                <ButtonLink to={`/visite?year=${year}`} variant="primary">
                  <Cube className="size-5" aria-hidden="true" />
                  <span className="hidden sm:inline">Visiter en 3D</span>
                  <span className="sm:hidden">3D</span>
                </ButtonLink>
              </div>
            </div>
          </div>

          <div className="mt-10">
            <label htmlFor="year-range" className="sr-only">
              Année à explorer
            </label>
            <input
              id="year-range"
              type="range"
              min={FIRST_YEAR}
              max={LAST_YEAR}
              step={1}
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
              aria-valuetext={`${year}, ${plural(items.length, 'œuvre')}`}
              className="time-range"
            />
            <div aria-hidden="true" className="relative mt-2 flex justify-between px-[14px]">
              {YEARS.map((y) => {
                const has = yearsWith.includes(y);
                const major = y % 10 === 6;
                return (
                  <button
                    key={y}
                    type="button"
                    tabIndex={-1}
                    onClick={() => setYear(y)}
                    className="group relative flex w-0 flex-col items-center"
                  >
                    <span
                      className={cn(
                        'w-px rounded-full',
                        major ? 'h-4 bg-ink' : 'h-2 bg-line-strong',
                        y === year && 'h-5 w-0.5 bg-ink',
                      )}
                    />
                    {has && (
                      <span
                        className={cn('mt-1.5 size-1.5 rounded-full', y > PRESENT_YEAR ? 'bg-violet-soft' : 'bg-cyan')}
                      />
                    )}
                    {major && (
                      <span
                        className={cn(
                          'absolute top-7 text-xs whitespace-nowrap',
                          y === PRESENT_YEAR ? 'font-semibold text-ink' : 'text-mist',
                          (y === 2016 || y === 2036) && 'hidden sm:block',
                        )}
                      >
                        {y === PRESENT_YEAR ? (
                          <>
                            2026<span className="hidden sm:inline">, aujourd’hui</span>
                          </>
                        ) : (
                          y
                        )}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-14 flex flex-wrap gap-2">
            <span className="mr-2 self-center text-sm text-mist">Sauter à une époque :</span>
            {ERAS.map((era) => {
              const target = yearsWith.find((y) => y >= era.from && y <= era.to);
              return (
                <Button
                  key={era.label}
                  size="sm"
                  variant={year >= era.from && year <= era.to ? 'primary' : 'secondary'}
                  disabled={!target}
                  onClick={() => target && setYear(target)}
                >
                  {era.label}
                </Button>
              );
            })}
          </div>
        </section>

        <p className="sr-only" aria-live="polite">
          {year} : {plural(items.length, 'œuvre exposée', 'œuvres exposées')}.
        </p>

        <section aria-label={`Œuvres de ${year}`} className="mt-12 min-h-[20rem]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${year}-${show}`}
              initial={{ opacity: 0, x: 40 * direction }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 * direction }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            >
              {items.length > 0 ? (
                <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {items.map((e) => (
                    <li key={e.id}>
                      <ExhibitCard exhibit={e} />
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState
                  title={isPresent ? '2026 : la page reste à écrire.' : `Aucune œuvre exposée en ${year}.`}
                  action={
                    <div className="mt-2 flex flex-wrap gap-2">
                      {prevYear && <Button onClick={() => setYear(prevYear)}>Voir {prevYear}</Button>}
                      {nextYear && <Button onClick={() => setYear(nextYear)}>Voir {nextYear}</Button>}
                    </div>
                  }
                >
                  {isPresent
                    ? 'C’est l’année où ce musée a été construit. Les réussites de demain commencent maintenant.'
                    : 'Le musée n’a retenu aucune réussite cette année-là. Les années voisines vous attendent.'}
                </EmptyState>
              )}
            </motion.div>
          </AnimatePresence>
        </section>
      </Container>
    </Page>
  );
}
