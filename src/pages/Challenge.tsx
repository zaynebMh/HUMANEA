import { useSearchParams } from 'react-router-dom';
import {
  ArrowLeftIcon as ArrowLeft,
  CalendarCheckIcon as CalendarRange,
  DetectiveIcon as ScanSearch,
  TrophyIcon as Trophy,
} from '@phosphor-icons/react';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import { Page, PageHeader, Container } from '../components/layout/Page';
import { Button } from '../components/ui/Button';
import { ProgressBar } from '../components/ui/Controls';
import { BadgeGrid } from '../components/games/GameParts';
import { Quiz } from '../components/games/Quiz';
import { GuessGame } from '../components/games/GuessGame';
import { ChronoMatch } from '../components/games/ChronoMatch';
import { BADGES, levelFor } from '../data/badges';
import { useMuseumStore } from '../store/useMuseumStore';
import type { GameId } from '../types';

const GAMES: { id: GameId; name: string; description: string; icon: PhosphorIcon; max: number; accent: string }[] = [
  {
    id: 'quiz',
    name: 'Quiz des réussites',
    description: '8 questions sur les grandes réussites vérifiées, avec l’explication après chaque réponse.',
    icon: Trophy,
    max: 8,
    accent: 'var(--ink-tech)',
  },
  {
    id: 'guess',
    name: 'Devine l’invention',
    description: 'Un problème, un impact : retrouvez l’invention parmi quatre propositions, réelles ou imaginées.',
    icon: ScanSearch,
    max: 6,
    accent: 'var(--ink-space)',
  },
  {
    id: 'chrono',
    name: 'Chrono-match',
    description: 'Associez quatre réussites à leur année. Trois manches pour prouver que vous maîtrisez le temps.',
    icon: CalendarRange,
    max: 12,
    accent: 'var(--ink-society)',
  },
];

const isGame = (v: string | null): v is GameId => v === 'quiz' || v === 'guess' || v === 'chrono';

export default function Challenge() {
  const [params, setParams] = useSearchParams();
  const gameParam = params.get('game');
  const active = isGame(gameParam) ? gameParam : null;
  const xp = useMuseumStore((s) => s.xp);
  const best = useMuseumStore((s) => s.best);
  const unlocked = useMuseumStore((s) => s.unlockedBadges.length);
  const level = levelFor(xp);

  const open = (id: GameId | null) => setParams(id ? { game: id } : {});

  return (
    <Page title="Future Challenge">
      <PageHeader
        title="Future Challenge"
        titleLang="en"
        lead="Trois jeux pour tester ce que vous avez appris dans le musée. Chaque bonne réponse rapporte des points d’expérience et débloque des badges."
      />

      <Container>
        <section aria-label="Votre progression" className="glass grid gap-6 rounded-[2rem] p-6 sm:p-8 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <p className="text-sm text-mist">Votre niveau</p>
            <p className="mt-1 font-display text-2xl font-semibold">{level.current.name}</p>
            <div className="mt-4">
              <ProgressBar value={level.progress} label="Progression vers le niveau suivant" />
            </div>
            <p className="mt-2 text-sm text-mist">
              {level.next ? `${xp} XP sur ${level.next.min} pour devenir ${level.next.name}` : `${xp} XP : niveau maximal atteint`}
            </p>
          </div>
          <div>
            <p className="text-sm text-mist">Badges débloqués</p>
            <p className="mt-1 font-display text-3xl font-semibold">
              {unlocked}
              <span className="text-lg text-mist">/{BADGES.length}</span>
            </p>
          </div>
          <div>
            <p className="text-sm text-mist">Meilleurs scores</p>
            <ul className="mt-1 space-y-1 text-sm">
              {GAMES.map((g) => (
                <li key={g.id} className="flex justify-between gap-3">
                  <span>{g.name}</span>
                  <span className="font-semibold tabular-nums">
                    {best[g.id]}/{g.max}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <div className="mt-12">
          {active ? (
            <div>
              <Button variant="ghost" onClick={() => open(null)} className="mb-6 -ml-3">
                <ArrowLeft className="size-5" aria-hidden="true" />
                Retour aux jeux
              </Button>
              {active === 'quiz' && <Quiz onExit={() => open(null)} />}
              {active === 'guess' && <GuessGame onExit={() => open(null)} />}
              {active === 'chrono' && <ChronoMatch onExit={() => open(null)} />}
            </div>
          ) : (
            <section aria-labelledby="games-title">
              <h2 id="games-title" className="text-2xl font-semibold">
                Choisissez votre défi
              </h2>
              <ul className="mt-6 grid gap-6 md:grid-cols-3">
                {GAMES.map((g) => {
                  const Icon = g.icon;
                  return (
                    <li key={g.id} className="group flex flex-col rounded-[1.75rem] border border-line bg-night p-7 shadow-card transition-shadow hover:shadow-[var(--shadow-lift)]">
                      <span
                        aria-hidden="true"
                        className="grid size-14 place-items-center rounded-2xl"
                        style={{ background: `color-mix(in srgb, ${g.accent} 14%, transparent)`, color: g.accent }}
                      >
                        <Icon className="icon-anim size-8" weight="fill" />
                      </span>
                      <h3 className="mt-6 text-xl font-semibold">{g.name}</h3>
                      <p className="mt-3 flex-1 text-mist">{g.description}</p>
                      <p className="mt-5 text-sm">
                        Record : <strong>{best[g.id]}/{g.max}</strong>
                      </p>
                      <Button variant="primary" className="mt-5 self-start" onClick={() => open(g.id)}>
                        Jouer à « {g.name} »
                      </Button>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}
        </div>

        <section aria-labelledby="badges-title" className="mt-24">
          <h2 id="badges-title" className="text-2xl font-semibold">
            Les badges du musée
          </h2>
          <p className="mt-2 text-mist">Visitez, jouez et proposez vos idées pour les débloquer tous.</p>
          <div className="mt-6">
            <BadgeGrid />
          </div>
        </section>
      </Container>
    </Page>
  );
}
