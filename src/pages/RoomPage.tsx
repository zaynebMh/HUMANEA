import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeftIcon as ArrowLeft,
  ArrowRightIcon as ArrowRight,
  CubeIcon as Cube,
} from '@phosphor-icons/react';
import { Page, Container } from '../components/layout/Page';
import { Segmented } from '../components/ui/Controls';
import { ButtonLink } from '../components/ui/Button';
import { ExhibitCard } from '../components/museum/Cards';
import { ArtChapter, Swash } from '../components/art/Art';
import { roomArt } from '../data/photos';
import { ROOMS, ROOM_BY_ID, isRoomId } from '../data/rooms';
import { exhibitsByRoom, PRESENT_YEAR } from '../data/exhibits';
import { useMuseumStore } from '../store/useMuseumStore';
import { plural } from '../lib/utils';
import NotFound from './NotFound';

type Status = 'all' | 'verified' | 'imagined';

export default function RoomPage() {
  const { roomId } = useParams();
  const [status, setStatus] = useState<Status>('all');
  const visited = useMuseumStore((s) => s.visited);

  const room = isRoomId(roomId) ? ROOM_BY_ID[roomId] : null;
  const all = useMemo(() => (room ? exhibitsByRoom(room.id) : []), [room]);
  if (!room) return <NotFound />;

  const items = status === 'all' ? all : all.filter((e) => e.status === status);
  const verified = all.filter((e) => e.status === 'verified').length;
  const seen = all.filter((e) => visited.includes(e.id)).length;
  const index = ROOMS.findIndex((r) => r.id === room.id);
  const next = ROOMS[(index + 1) % ROOMS.length];
  const prev = ROOMS[(index - 1 + ROOMS.length) % ROOMS.length];

  return (
    <Page title={room.nameFr}>
      <ArtChapter
        art={roomArt(room.id)}
        priority
        seed={`page-${room.id}`}
        containerClassName="under-header flex min-h-[72svh] flex-col justify-center pt-10 pb-28 sm:pt-14"
      >
        <nav aria-label="Fil d’Ariane" className="text-sm text-[#fffaf0]/80">
          <Link to="/museum" className="group inline-flex items-center gap-1.5 hover:text-[#fffaf0]">
            <ArrowLeft className="icon-anim size-4" aria-hidden="true" />
            Retour au musée
          </Link>
        </nav>
        <p className="caps mt-10 text-[0.72rem] tracking-[0.32em] text-[#e3c77f]">
          Salle {room.numeral} · {room.pigment}
        </p>
        <h1 className="mt-3 font-display text-[clamp(3.4rem,10vw,8.5rem)] leading-[0.88] font-semibold tracking-[-0.02em] outline-none [text-shadow:0_6px_40px_rgb(0_0_0/0.45)]">
          {room.short}
          <span className="mt-3 block font-display text-[clamp(1.2rem,2.2vw,1.7rem)] leading-tight font-normal tracking-normal text-[#fffaf0]/85 italic">
            {room.nameFr}
          </span>
        </h1>
        <p className="mt-6 max-w-2xl font-display text-[clamp(1.25rem,2.1vw,1.7rem)] leading-snug italic">
          <Swash>{room.tagline}</Swash>
        </p>
        <p className="mt-5 max-w-2xl text-lg text-[#fffaf0]/85">{room.intro}</p>
        <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
          <div>
            <dt className="text-sm text-[#fffaf0]/70">Œuvres</dt>
            <dd className="font-display text-2xl font-semibold">{all.length}</dd>
          </div>
          <div>
            <dt className="text-sm text-[#fffaf0]/70">Vérifiées / imaginées</dt>
            <dd className="font-display text-2xl font-semibold">
              {verified} / {all.length - verified}
            </dd>
          </div>
          <div>
            <dt className="text-sm text-[#fffaf0]/70">Pigment de la salle</dt>
            <dd className="font-display text-2xl font-semibold text-[#e3c77f]">{room.pigment}</dd>
          </div>
          <div>
            <dt className="text-sm text-[#fffaf0]/70">Déjà visitées</dt>
            <dd className="font-display text-2xl font-semibold">
              {seen} / {all.length}
            </dd>
          </div>
        </dl>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink to={`/visite?year=2026&exhibit=${all[0]?.id ?? ''}`} variant="primary">
            <Cube className="size-5" aria-hidden="true" />
            Visiter cette salle en 3D
          </ButtonLink>
        </div>
      </ArtChapter>

      <Container className="mt-12">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl font-semibold">Le parcours de la salle</h2>
          <Segmented<Status>
            label="Statut des œuvres"
            value={status}
            onChange={setStatus}
            options={[
              { value: 'all', label: 'Tout' },
              { value: 'verified', label: 'Vérifié' },
              { value: 'imagined', label: 'Imaginé' },
            ]}
          />
        </div>
        <p className="mt-2 text-mist">
          {plural(items.length, 'œuvre', 'œuvres')}, dans l’ordre chronologique. La ligne marque 2026, notre présent.
        </p>

        <ol className="relative mt-10 space-y-10 border-l border-line pl-6 sm:pl-10">
          {items.map((e, i) => {
            const crossesPresent = e.year > PRESENT_YEAR && (i === 0 || items[i - 1].year <= PRESENT_YEAR);
            return (
              <li key={e.id} className="relative">
                {crossesPresent && (
                  <p className="-ml-6 mb-10 flex items-center gap-3 text-sm font-semibold sm:-ml-10">
                    <span className="h-px w-6 bg-ink sm:w-10" aria-hidden="true" />
                    2026, notre présent : au-delà, le futur est imaginé
                  </p>
                )}
                <span
                  aria-hidden="true"
                  className="absolute top-3 -left-[calc(1.5rem+5px)] size-2.5 rounded-full sm:-left-[calc(2.5rem+5px)]"
                  style={{ background: e.status === 'verified' ? room.accent : '#bba4ff' }}
                />
                <div className="grid gap-4 md:grid-cols-[7rem_1fr]">
                  <p className="font-display text-3xl font-semibold tabular-nums" style={{ color: room.ink }}>
                    {e.year}
                  </p>
                  <div className="max-w-4xl">
                    <ExhibitCard exhibit={e} layout="row" />
                  </div>
                </div>
              </li>
            );
          })}
        </ol>

        <nav aria-label="Autres salles" className="mt-20 flex flex-wrap justify-between gap-4 border-t border-line pt-8">
          <ButtonLink to={`/museum/${prev.id}`}>
            <ArrowLeft className="size-5" aria-hidden="true" />
            <span lang="en">{prev.name}</span>
          </ButtonLink>
          <ButtonLink to={`/museum/${next.id}`}>
            <span lang="en">{next.name}</span>
            <ArrowRight className="size-5" aria-hidden="true" />
          </ButtonLink>
        </nav>
      </Container>
    </Page>
  );
}
