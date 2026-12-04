import { useState } from 'react';
import { Page, PageHeader, Container } from '../components/layout/Page';
import { Button, ButtonLink } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/Controls';
import { EmptyState } from '../components/ui/Feedback';
import { BadgeGrid } from '../components/games/GameParts';
import { ExhibitCard } from '../components/museum/Cards';
import { EXHIBITS, EXHIBIT_BY_ID } from '../data/exhibits';
import { ROOMS } from '../data/rooms';
import { BADGES, levelFor } from '../data/badges';
import { useMuseumStore } from '../store/useMuseumStore';
import { toast } from '../store/useToastStore';

export default function Passport() {
  const state = useMuseumStore();
  const [confirmReset, setConfirmReset] = useState(false);
  const level = levelFor(state.xp);
  const favorites = state.favorites.map((id) => EXHIBIT_BY_ID[id]).filter(Boolean);

  return (
    <Page title="Mon passeport">
      <PageHeader
        title="Mon passeport temporel"
        lead="Votre progression dans le musée : salles visitées, années explorées, records, badges et favoris. Tout est gardé dans ce navigateur."
      />

      <Container>
        <section aria-label="Niveau" className="glass holo grid gap-8 rounded-[2rem] p-6 sm:p-10 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="text-mist">Niveau {level.index + 1}</p>
            <p className="mt-1 font-display text-[clamp(1.8rem,4vw,2.8rem)] font-semibold">{level.current.name}</p>
            <div className="mt-5 max-w-md">
              <ProgressBar value={level.progress} label="Progression vers le niveau suivant" />
            </div>
            <p className="mt-2 text-sm text-mist">
              {level.next
                ? `${state.xp} XP. Encore ${level.next.min - state.xp} XP pour devenir ${level.next.name}.`
                : `${state.xp} XP. Vous avez atteint le plus haut niveau du musée.`}
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-5">
            <div>
              <dt className="text-sm text-mist">Œuvres visitées</dt>
              <dd className="font-display text-2xl font-semibold">
                {state.visited.length}/{EXHIBITS.length}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-mist">Salles explorées</dt>
              <dd className="font-display text-2xl font-semibold">
                {ROOMS.filter((r) => EXHIBITS.some((e) => e.room === r.id && state.visited.includes(e.id))).length}/
                {ROOMS.length}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-mist">Années explorées</dt>
              <dd className="font-display text-2xl font-semibold">{state.yearsSeen.length}</dd>
            </div>
            <div>
              <dt className="text-sm text-mist">Badges</dt>
              <dd className="font-display text-2xl font-semibold">
                {state.unlockedBadges.length}/{BADGES.length}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-mist">Parties jouées</dt>
              <dd className="font-display text-2xl font-semibold">{state.gamesPlayed}</dd>
            </div>
            <div>
              <dt className="text-sm text-mist">Inventions proposées</dt>
              <dd className="font-display text-2xl font-semibold">{state.inventions.length}</dd>
            </div>
          </dl>
        </section>

        <section aria-labelledby="fav-title" className="mt-20">
          <h2 id="fav-title" className="text-2xl font-semibold">
            Mes favoris
          </h2>
          {favorites.length > 0 ? (
            <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {favorites.map((e) => (
                <li key={e.id}>
                  <ExhibitCard exhibit={e} />
                </li>
              ))}
            </ul>
          ) : (
            <div className="mt-6">
              <EmptyState title="Aucun favori pour l’instant." action={<ButtonLink to="/museum">Parcourir la collection</ButtonLink>}>
                Touchez le cœur d’une vitrine pour composer votre propre exposition.
              </EmptyState>
            </div>
          )}
        </section>

        <section aria-labelledby="badges-title" className="mt-20">
          <h2 id="badges-title" className="text-2xl font-semibold">
            Mes badges
          </h2>
          <div className="mt-6">
            <BadgeGrid />
          </div>
        </section>

        <section aria-labelledby="reset-title" className="mt-20 rounded-[1.75rem] border border-line p-6 sm:p-8">
          <h2 id="reset-title" className="text-lg font-semibold">
            Recommencer la visite
          </h2>
          <p className="mt-2 max-w-prose text-mist">
            Efface les œuvres visitées, les favoris, les scores, les badges et vos inventions. Vos réglages d’accessibilité
            sont conservés.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {confirmReset ? (
              <>
                <Button
                  variant="danger"
                  onClick={() => {
                    state.resetProgress();
                    setConfirmReset(false);
                    toast('Progression effacée', 'Le musée vous attend pour une nouvelle visite.');
                  }}
                >
                  Oui, tout effacer
                </Button>
                <Button variant="ghost" onClick={() => setConfirmReset(false)}>
                  Annuler
                </Button>
              </>
            ) : (
              <Button onClick={() => setConfirmReset(true)}>Effacer ma progression</Button>
            )}
          </div>
        </section>
      </Container>
    </Page>
  );
}
