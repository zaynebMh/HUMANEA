import type { ReactNode } from 'react';
import {
  LockSimpleIcon as Lock,
} from '@phosphor-icons/react';
import { BADGES } from '../../data/badges';
import { useMuseumStore } from '../../store/useMuseumStore';
import { Button } from '../ui/Button';
import { ProgressBar } from '../ui/Controls';
import { cn } from '../../lib/utils';

interface GameFrameProps {
  title: string;
  step: number;
  total: number;
  score: number;
  children: ReactNode;
}

/** Cadre commun des mini-jeux : progression et score toujours visibles. */
export function GameFrame({ title, step, total, score, children }: GameFrameProps) {
  return (
    <div className="glass rounded-[2rem] p-6 sm:p-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="text-mist">
          Manche <strong className="text-ink">{Math.min(step + 1, total)}</strong> sur {total}
          <span className="mx-3 text-line" aria-hidden="true">|</span>
          Score <strong className="text-ink">{score}</strong>
        </p>
      </div>
      <div className="mt-4">
        <ProgressBar value={step / total} label={`Progression : manche ${Math.min(step + 1, total)} sur ${total}`} />
      </div>
      <div className="mt-8">{children}</div>
    </div>
  );
}

interface GameResultProps {
  title: string;
  score: number;
  total: number;
  xp: number;
  newBest: boolean;
  onReplay: () => void;
  onExit: () => void;
  children?: ReactNode;
}

export function GameResult({ title, score, total, xp, newBest, onReplay, onExit, children }: GameResultProps) {
  const ratio = score / total;
  const verdict =
    ratio === 1
      ? 'Parfait. Le futur peut compter sur vous.'
      : ratio >= 0.75
        ? 'Excellent résultat.'
        : ratio >= 0.5
          ? 'Bon début : quelques salles méritent une seconde visite.'
          : 'Le musée a encore beaucoup à vous raconter.';
  return (
    <div className="glass holo rounded-[2rem] p-8 text-center sm:p-12" role="status">
      <h2 className="text-xl font-semibold">{title} terminé</h2>
      <p className="mt-6 font-display text-7xl font-bold tabular-nums">
        {score}
        <span className="text-3xl text-mist">/{total}</span>
      </p>
      <p className="mt-4 text-lg">{verdict}</p>
      <p className="mt-2 text-mist">
        +{xp} points d’expérience{newBest && ', nouveau record personnel'}
      </p>
      {children}
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button variant="primary" onClick={onReplay}>
          Rejouer
        </Button>
        <Button onClick={onExit}>Choisir un autre jeu</Button>
      </div>
    </div>
  );
}

/** Grille des badges, débloqués ou non, avec la condition à remplir. */
export function BadgeGrid() {
  const unlocked = useMuseumStore((s) => s.unlockedBadges);
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {BADGES.map((b) => {
        const has = unlocked.includes(b.id);
        const Icon = has ? b.icon : Lock;
        return (
          <li
            key={b.id}
            className={cn(
              'group flex items-start gap-4 rounded-2xl border p-4',
              has ? 'holo border-transparent bg-night shadow-card' : 'border-line bg-fill-soft',
            )}
          >
            <span
              className={cn(
                'grid size-12 shrink-0 place-items-center rounded-full',
                has ? 'bg-linear-to-br from-cyan/30 to-violet/40 text-ink' : 'bg-fill-soft text-mist',
              )}
              aria-hidden="true"
            >
              <Icon className="icon-anim size-6" weight={has ? 'fill' : 'bold'} />
            </span>
            <div>
              <p className="font-semibold">
                {b.name}
                <span className="sr-only">{has ? ' : débloqué' : ' : verrouillé'}</span>
              </p>
              <p className="text-sm text-mist">{b.description}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
