import { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  HeartIcon as Heart,
  MagnifyingGlassIcon as Search,
  XIcon as X,
} from '@phosphor-icons/react';
import { Page, PageHeader, Container } from '../components/layout/Page';
import { Chip, Segmented } from '../components/ui/Controls';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/Feedback';
import { ExhibitCard, RoomArch } from '../components/museum/Cards';
import { EXHIBITS } from '../data/exhibits';
import { ROOMS, ROOM_BY_ID, isRoomId } from '../data/rooms';
import { useMuseumStore } from '../store/useMuseumStore';
import { normalize, plural } from '../lib/utils';

type Status = 'all' | 'verified' | 'imagined';
type Sort = 'chrono' | 'recent' | 'alpha';

export default function Museum() {
  const [params, setParams] = useSearchParams();
  const favorites = useMuseumStore((s) => s.favorites);

  const q = params.get('q') ?? '';
  const roomParam = params.get('room');
  const room = isRoomId(roomParam) ? roomParam : null;
  const statusParam = params.get('status');
  const status: Status = statusParam === 'verified' || statusParam === 'imagined' ? statusParam : 'all';
  const sortParam = params.get('sort');
  const sort: Sort = sortParam === 'recent' || sortParam === 'alpha' ? sortParam : 'chrono';
  const favOnly = params.get('fav') === '1';

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value === null || value === '') next.delete(key);
    else next.set(key, value);
    setParams(next, { replace: true });
  };

  const results = useMemo(() => {
    const needle = normalize(q.trim());
    const list = EXHIBITS.filter((e) => {
      if (room && e.room !== room) return false;
      if (status !== 'all' && e.status !== status) return false;
      if (favOnly && !favorites.includes(e.id)) return false;
      if (!needle) return true;
      const haystack = normalize(
        [e.title, e.summary, e.category, e.problem, e.impact, String(e.year), ROOM_BY_ID[e.room].name].join(' '),
      );
      return needle.split(/\s+/).every((word) => haystack.includes(word));
    });
    return list.sort((a, b) => {
      if (sort === 'alpha') return a.title.localeCompare(b.title, 'fr');
      if (sort === 'recent') return b.year - a.year;
      return a.year - b.year;
    });
  }, [q, room, status, sort, favOnly, favorites]);

  const hasFilters = q || room || status !== 'all' || favOnly;

  return (
    <Page title="Le musée">
      <PageHeader
        title="The Museum"
        titleLang="en"
        lead="Cinq salles et toute la collection. Entrez dans une salle, ou cherchez directement une invention par son nom, son année ou son domaine."
      />

      <Container>
        <section aria-labelledby="rooms-heading">
          <h2 id="rooms-heading" className="sr-only">
            Les salles
          </h2>
          <ul className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-5 lg:gap-5 lg:overflow-visible lg:pb-0">
            {ROOMS.map((r) => (
              <li key={r.id} className="w-[16.5rem] shrink-0 snap-start lg:w-auto">
                <RoomArch room={r} size="lg" />
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="collection-heading" className="mt-24">
          <h2 id="collection-heading" className="text-[clamp(1.6rem,3vw,2.25rem)] font-semibold">
            Toute la collection
          </h2>

          <div className="glass z-20 mt-6 lg:sticky lg:top-[4.5rem] flex flex-col gap-4 rounded-3xl p-4 sm:p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <label className="relative flex-1">
                <span className="sr-only">Rechercher une invention</span>
                <Search className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2 text-mist" aria-hidden="true" />
                <input
                  type="search"
                  value={q}
                  onChange={(e) => update('q', e.target.value)}
                  placeholder="Rechercher : vaccin, Mars, 2015, océans…"
                  className="h-12 w-full rounded-full border border-line bg-abyss/60 pr-4 pl-12 text-ink placeholder:text-mist/80 focus:border-cyan"
                />
              </label>
              <label className="flex items-center gap-2 text-sm text-mist">
                Trier
                <select
                  value={sort}
                  onChange={(e) => update('sort', e.target.value === 'chrono' ? null : e.target.value)}
                  className="h-12 rounded-full border border-line bg-abyss/60 px-4 text-ink"
                >
                  <option value="chrono">Du plus ancien au plus récent</option>
                  <option value="recent">Du plus récent au plus ancien</option>
                  <option value="alpha">Par ordre alphabétique</option>
                </select>
              </label>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Chip pressed={!room} onClick={() => update('room', null)}>
                Toutes les salles
              </Chip>
              {ROOMS.map((r) => (
                <Chip key={r.id} pressed={room === r.id} accent={r.accent} onClick={() => update('room', room === r.id ? null : r.id)}>
                  <span aria-hidden="true" className="size-2 rounded-full" style={{ background: r.accent }} />
                  <span>{r.short}</span>
                </Chip>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Segmented<Status>
                label="Statut des œuvres"
                value={status}
                onChange={(v) => update('status', v === 'all' ? null : v)}
                options={[
                  { value: 'all', label: 'Tout' },
                  { value: 'verified', label: 'Vérifié' },
                  { value: 'imagined', label: 'Imaginé' },
                ]}
              />
              <Chip pressed={favOnly} onClick={() => update('fav', favOnly ? null : '1')}>
                <Heart className="size-4" aria-hidden="true" />
                Mes favoris ({favorites.length})
              </Chip>
              {hasFilters && (
                <Button size="sm" variant="ghost" onClick={() => setParams(new URLSearchParams(), { replace: true })}>
                  <X className="size-4" aria-hidden="true" />
                  Effacer les filtres
                </Button>
              )}
            </div>
          </div>

          <p aria-live="polite" className="mt-6 text-mist">
            {plural(results.length, 'œuvre trouvée', 'œuvres trouvées')}
          </p>

          {results.length > 0 ? (
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {results.map((e) => (
                <li key={e.id}>
                  <ExhibitCard exhibit={e} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-6">
              <EmptyState
                title={favOnly && favorites.length === 0 ? 'Vous n’avez pas encore de favoris.' : 'Aucune œuvre ne correspond.'}
                action={
                  <Button onClick={() => setParams(new URLSearchParams(), { replace: true })}>Afficher toute la collection</Button>
                }
              >
                {favOnly && favorites.length === 0
                  ? 'Touchez le cœur d’une vitrine pour la retrouver ici.'
                  : 'Essayez un autre mot, une année, ou retirez un filtre.'}
              </EmptyState>
            </div>
          )}
        </section>
      </Container>
    </Page>
  );
}
