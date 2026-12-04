import { useMemo, useRef, useState, type FormEvent } from 'react';
import {
  WarningCircleIcon as CircleAlert,
  PaperPlaneTiltIcon as Send,
} from '@phosphor-icons/react';
import { Page, PageHeader, Container } from '../components/layout/Page';
import { Button } from '../components/ui/Button';
import { Chip, Segmented } from '../components/ui/Controls';
import { EmptyState } from '../components/ui/Feedback';
import { InventionCard } from '../components/create/InventionCard';
import { ROOMS, isRoomId } from '../data/rooms';
import { SEED_INVENTIONS } from '../data/seedInventions';
import { useMuseumStore } from '../store/useMuseumStore';
import { toast } from '../store/useToastStore';
import { cn, plural, uid } from '../lib/utils';
import type { Invention, RoomId } from '../types';

type FieldName = 'name' | 'category' | 'description' | 'problem' | 'author';
type Values = Record<FieldName, string>;
type Errors = Partial<Record<FieldName, string>>;

const LIMITS = {
  name: { min: 3, max: 60 },
  description: { min: 20, max: 400 },
  problem: { min: 10, max: 300 },
  author: { min: 0, max: 30 },
} as const;

const EMPTY: Values = { name: '', category: '', description: '', problem: '', author: '' };
const ORDER: FieldName[] = ['name', 'category', 'description', 'problem', 'author'];

/** Retire les caractères de contrôle et les espaces superflus. */
const clean = (v: string) => v.replace(/[\u0000-\u001f\u007f]/g, ' ').replace(/\s+/g, ' ').trim();

function validate(values: Values, existing: Invention[]): Errors {
  const errors: Errors = {};
  const name = clean(values.name);
  if (name.length < LIMITS.name.min) errors.name = `Donnez un nom d’au moins ${LIMITS.name.min} caractères.`;
  else if (name.length > LIMITS.name.max) errors.name = `Le nom doit tenir en ${LIMITS.name.max} caractères.`;
  else if (existing.some((i) => i.name.toLowerCase() === name.toLowerCase()))
    errors.name = 'Une invention porte déjà ce nom dans la galerie. Choisissez-en un autre.';
  if (!isRoomId(values.category)) errors.category = 'Choisissez la salle où exposer votre invention.';
  const description = clean(values.description);
  if (description.length < LIMITS.description.min)
    errors.description = `Décrivez votre idée en au moins ${LIMITS.description.min} caractères.`;
  else if (description.length > LIMITS.description.max)
    errors.description = `La description doit tenir en ${LIMITS.description.max} caractères.`;
  const problem = clean(values.problem);
  if (problem.length < LIMITS.problem.min)
    errors.problem = `Expliquez le problème en au moins ${LIMITS.problem.min} caractères.`;
  else if (problem.length > LIMITS.problem.max)
    errors.problem = `Le problème doit tenir en ${LIMITS.problem.max} caractères.`;
  if (clean(values.author).length > LIMITS.author.max)
    errors.author = `Le pseudonyme doit tenir en ${LIMITS.author.max} caractères.`;
  return errors;
}

const LABELS: Record<FieldName, string> = {
  name: 'Nom de l’invention',
  category: 'Salle d’exposition',
  description: 'Description de l’idée',
  problem: 'Problème qu’elle pourrait résoudre',
  author: 'Votre pseudonyme (facultatif)',
};

export default function CreateFuture() {
  const inventions = useMuseumStore((s) => s.inventions);
  const supported = useMuseumStore((s) => s.supported);
  const addInvention = useMuseumStore((s) => s.addInvention);

  const [values, setValues] = useState<Values>(EMPTY);
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [submitted, setSubmitted] = useState(false);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [filter, setFilter] = useState<RoomId | 'all'>('all');
  const [sort, setSort] = useState<'recent' | 'supported'>('recent');
  const summaryRef = useRef<HTMLDivElement>(null);
  const galleryRef = useRef<HTMLElement>(null);

  const all = useMemo(() => [...inventions, ...SEED_INVENTIONS], [inventions]);
  const errors = validate(values, all);
  const visibleError = (f: FieldName) => (touched[f] || submitted ? errors[f] : undefined);

  const gallery = useMemo(() => {
    const score = (i: Invention) => (i.baseSupports ?? 0) + (supported.includes(i.id) ? 1 : 0);
    const list = filter === 'all' ? all : all.filter((i) => i.category === filter);
    return [...list].sort((a, b) =>
      sort === 'supported' ? score(b) - score(a) : b.createdAt.localeCompare(a.createdAt),
    );
  }, [all, filter, sort, supported]);

  const set = (f: FieldName, v: string) => setValues((s) => ({ ...s, [f]: v }));
  const blur = (f: FieldName) => setTouched((t) => ({ ...t, [f]: true }));

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const firstError = ORDER.find((f) => errors[f]);
    if (firstError) {
      requestAnimationFrame(() => summaryRef.current?.focus());
      return;
    }
    const invention: Invention = {
      id: uid(),
      name: clean(values.name),
      category: values.category as RoomId,
      description: clean(values.description),
      problem: clean(values.problem),
      author: clean(values.author) || 'Visiteur·rice anonyme',
      createdAt: new Date().toISOString(),
    };
    addInvention(invention);
    toast('Invention publiée dans la galerie', invention.name, 'success');
    setValues(EMPTY);
    setTouched({});
    setSubmitted(false);
    setFilter('all');
    setSort('recent');
    setHighlight(invention.id);
    requestAnimationFrame(() => {
      galleryRef.current?.scrollIntoView({ block: 'start' });
      galleryRef.current?.focus({ preventScroll: true });
    });
  };

  const errorList = submitted ? ORDER.filter((f) => errors[f]) : [];
  const preview: Invention = {
    id: 'preview',
    name: clean(values.name) || 'Le nom de votre invention',
    category: isRoomId(values.category) ? values.category : 'society',
    description: clean(values.description) || 'Décrivez ce qu’elle fait et comment on l’utilise.',
    problem: clean(values.problem) || 'Le problème d’aujourd’hui qu’elle résout.',
    author: clean(values.author) || 'Visiteur·rice anonyme',
    createdAt: new Date().toISOString(),
  };

  const field = (f: FieldName) => ({
    id: `f-${f}`,
    name: f,
    'aria-invalid': visibleError(f) ? true : undefined,
    'aria-describedby': cn(`f-${f}-hint`, visibleError(f) && `f-${f}-error`) || undefined,
    onBlur: () => blur(f),
  });

  const inputClass = (f: FieldName) =>
    cn(
      'w-full rounded-2xl border bg-abyss/60 px-4 py-3 text-ink placeholder:text-mist/70 focus:border-cyan',
      visibleError(f) ? 'border-[#ff5c7a]' : 'border-line',
    );

  const Hint = ({ f, children }: { f: FieldName; children: string }) => (
    <p id={`f-${f}-hint`} className="mt-1.5 text-sm text-mist">
      {children}
    </p>
  );
  const ErrorText = ({ f }: { f: FieldName }) =>
    visibleError(f) ? (
      <p id={`f-${f}-error`} className="mt-1.5 flex items-center gap-1.5 text-sm font-semibold text-bad">
        <CircleAlert className="size-4 shrink-0" aria-hidden="true" />
        {visibleError(f)}
      </p>
    ) : null;
  const counter = (f: 'name' | 'description' | 'problem' | 'author') => `${clean(values[f]).length}/${LIMITS[f].max}`;

  return (
    <Page title="Créer le futur">
      <PageHeader
        title="Create the Future"
        titleLang="en"
        lead="Le musée de 2066 reste à remplir. Imaginez une invention qui réglerait un problème d’aujourd’hui : elle rejoindra la galerie des visiteurs."
      />

      <Container className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
        <form noValidate onSubmit={onSubmit} className="glass rounded-[2rem] p-6 sm:p-8" aria-labelledby="form-title">
          <h2 id="form-title" className="text-2xl font-semibold">
            Votre invention pour 2066
          </h2>
          <p className="mt-2 text-sm text-mist">Les champs sans mention « facultatif » sont obligatoires.</p>

          {errorList.length > 0 && (
            <div
              ref={summaryRef}
              tabIndex={-1}
              role="alert"
              className="mt-6 rounded-2xl border border-[#ff5c7a]/60 bg-[#ff5c7a]/10 p-4 outline-none"
            >
              <p className="font-semibold">{plural(errorList.length, 'champ à corriger', 'champs à corriger')} :</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {errorList.map((f) => (
                  <li key={f}>
                    <a
                      href={`#f-${f}`}
                      onClick={(e) => {
                        e.preventDefault();
                        document.getElementById(`f-${f}`)?.focus();
                      }}
                      className="underline"
                    >
                      {LABELS[f]}
                    </a>{' '}
                    : {errors[f]}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-6 space-y-6">
            <div>
              <div className="flex justify-between gap-3">
                <label htmlFor="f-name" className="font-semibold">
                  {LABELS.name}
                </label>
                <span className="text-sm text-mist tabular-nums" aria-hidden="true">
                  {counter('name')}
                </span>
              </div>
              <input
                {...field('name')}
                type="text"
                value={values.name}
                maxLength={LIMITS.name.max + 20}
                onChange={(e) => set('name', e.target.value)}
                placeholder="Ex. : le filet à brouillard urbain"
                className={cn(inputClass('name'), 'mt-2')}
                autoComplete="off"
              />
              <Hint f="name">Entre 3 et 60 caractères.</Hint>
              <ErrorText f="name" />
            </div>

            <fieldset {...{ 'aria-describedby': cn('f-category-hint', visibleError('category') && 'f-category-error') }}>
              <legend className="font-semibold">{LABELS.category}</legend>
              <div className="mt-3 flex flex-wrap gap-2">
                {ROOMS.map((r, i) => (
                  <label
                    key={r.id}
                    className={cn(
                      'inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-cyan',
                      values.category === r.id ? 'bg-fill text-ink' : 'border-line text-mist hover:text-ink',
                    )}
                    style={values.category === r.id ? { borderColor: r.accent } : undefined}
                  >
                    <input
                      type="radio"
                      name="category"
                      id={i === 0 ? 'f-category' : undefined}
                      value={r.id}
                      checked={values.category === r.id}
                      onChange={() => {
                        set('category', r.id);
                        blur('category');
                      }}
                      className="sr-only"
                    />
                    <span aria-hidden="true" className="size-2 rounded-full" style={{ background: r.accent }} />
                    <span>{r.nameFr}</span>
                  </label>
                ))}
              </div>
              <Hint f="category">La salle donne sa couleur à votre carte.</Hint>
              <ErrorText f="category" />
            </fieldset>

            <div>
              <div className="flex justify-between gap-3">
                <label htmlFor="f-description" className="font-semibold">
                  {LABELS.description}
                </label>
                <span className="text-sm text-mist tabular-nums" aria-hidden="true">
                  {counter('description')}
                </span>
              </div>
              <textarea
                {...field('description')}
                rows={4}
                value={values.description}
                maxLength={LIMITS.description.max + 40}
                onChange={(e) => set('description', e.target.value)}
                placeholder="Ce qu’elle fait, comment on l’utilise, qui en profite."
                className={cn(inputClass('description'), 'mt-2 resize-y')}
              />
              <Hint f="description">Entre 20 et 400 caractères.</Hint>
              <ErrorText f="description" />
            </div>

            <div>
              <div className="flex justify-between gap-3">
                <label htmlFor="f-problem" className="font-semibold">
                  {LABELS.problem}
                </label>
                <span className="text-sm text-mist tabular-nums" aria-hidden="true">
                  {counter('problem')}
                </span>
              </div>
              <textarea
                {...field('problem')}
                rows={3}
                value={values.problem}
                maxLength={LIMITS.problem.max + 40}
                onChange={(e) => set('problem', e.target.value)}
                placeholder="Le problème bien réel d’aujourd’hui qu’elle règle."
                className={cn(inputClass('problem'), 'mt-2 resize-y')}
              />
              <Hint f="problem">Entre 10 et 300 caractères.</Hint>
              <ErrorText f="problem" />
            </div>

            <div>
              <div className="flex justify-between gap-3">
                <label htmlFor="f-author" className="font-semibold">
                  {LABELS.author}
                </label>
                <span className="text-sm text-mist tabular-nums" aria-hidden="true">
                  {counter('author')}
                </span>
              </div>
              <input
                {...field('author')}
                type="text"
                value={values.author}
                maxLength={LIMITS.author.max + 10}
                onChange={(e) => set('author', e.target.value)}
                placeholder="Visiteur·rice anonyme"
                className={cn(inputClass('author'), 'mt-2')}
                autoComplete="nickname"
              />
              <Hint f="author">N’indiquez pas votre nom complet : un pseudonyme suffit.</Hint>
              <ErrorText f="author" />
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Button type="submit" variant="primary" size="lg">
              <Send className="size-5" aria-hidden="true" />
              Publier mon invention
            </Button>
            <p className="text-sm text-mist">Elle est enregistrée dans ce navigateur uniquement.</p>
          </div>
        </form>

        <aside aria-label="Aperçu de votre carte" className="lg:sticky lg:top-24 lg:self-start">
          <p className="mb-3 font-semibold">Aperçu en direct</p>
          <InventionCard invention={preview} preview />
        </aside>
      </Container>

      <Container className="mt-24">
        <section ref={galleryRef} tabIndex={-1} aria-labelledby="gallery-title" className="outline-none">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="gallery-title" className="text-[clamp(1.6rem,3vw,2.25rem)] font-semibold">
                La galerie des inventions de 2066
              </h2>
              <p className="mt-2 text-mist">{plural(gallery.length, 'proposition', 'propositions')}</p>
            </div>
            <Segmented
              label="Trier la galerie"
              value={sort}
              onChange={setSort}
              options={[
                { value: 'recent', label: 'Les plus récentes' },
                { value: 'supported', label: 'Les plus soutenues' },
              ]}
            />
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <Chip pressed={filter === 'all'} onClick={() => setFilter('all')}>
              Toutes les salles
            </Chip>
            {ROOMS.map((r) => (
              <Chip key={r.id} pressed={filter === r.id} accent={r.accent} onClick={() => setFilter(r.id)}>
                <span aria-hidden="true" className="size-2 rounded-full" style={{ background: r.accent }} />
                <span>{r.nameFr}</span>
              </Chip>
            ))}
          </div>

          {gallery.length > 0 ? (
            <ul className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {gallery.map((inv) => (
                <li key={inv.id}>
                  <InventionCard invention={inv} highlight={inv.id === highlight} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-8">
              <EmptyState
                title="Aucune proposition dans cette salle pour l’instant."
                action={<Button onClick={() => document.getElementById('f-name')?.focus()}>Proposer la première</Button>}
              >
                Votre idée pourrait être la première exposée ici.
              </EmptyState>
            </div>
          )}
        </section>
      </Container>
    </Page>
  );
}
