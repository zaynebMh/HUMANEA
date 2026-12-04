import { useMemo, useState } from 'react';
import {
  CheckIcon as Check,
  XIcon as X,
} from '@phosphor-icons/react';
import { EXHIBITS } from '../../data/exhibits';
import { XP } from '../../data/badges';
import { useMuseumStore } from '../../store/useMuseumStore';
import { shuffle } from '../../lib/utils';
import type { Exhibit } from '../../types';
import { Button } from '../ui/Button';
import { GameFrame, GameResult } from './GameParts';
import { cn } from '../../lib/utils';

const ROUNDS = 3;
const PER_ROUND = 4;
const PAIR_COLORS = ['#3be8ff', '#ff7ab6', '#4df0a6', '#ffc36b'];

/** 3 manches de 4 réussites vérifiées, chacune avec une année différente. */
function buildRounds(): Exhibit[][] {
  const pool = shuffle(EXHIBITS.filter((e) => e.status === 'verified'));
  const rounds: Exhibit[][] = [];
  const used = new Set<string>();
  for (let r = 0; r < ROUNDS; r++) {
    const years = new Set<number>();
    const round: Exhibit[] = [];
    for (const e of pool) {
      if (round.length === PER_ROUND) break;
      if (used.has(e.id) || years.has(e.year)) continue;
      round.push(e);
      years.add(e.year);
      used.add(e.id);
    }
    rounds.push(round);
  }
  return rounds;
}

export function ChronoMatch({ onExit }: { onExit: () => void }) {
  const recordGame = useMuseumStore((s) => s.recordGame);
  const [rounds, setRounds] = useState(buildRounds);
  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [pairs, setPairs] = useState<Record<string, number>>({});
  const [checked, setChecked] = useState(false);
  const [score, setScore] = useState(0);
  const [result, setResult] = useState<{ newBest: boolean } | null>(null);

  const items = rounds[step];
  const years = useMemo(() => shuffle(items.map((e) => e.year)), [items]);
  const total = ROUNDS * PER_ROUND;
  const pairIndex = (id: string) => items.findIndex((e) => e.id === id);
  const allPaired = Object.keys(pairs).length === items.length;
  const roundScore = items.filter((e) => pairs[e.id] === e.year).length;

  const chooseInvention = (id: string) => {
    if (checked) return;
    if (pairs[id] !== undefined) {
      const rest = { ...pairs };
      delete rest[id];
      setPairs(rest);
      setSelected(id);
      return;
    }
    setSelected(selected === id ? null : id);
  };

  const chooseYear = (year: number) => {
    if (checked || !selected) return;
    const rest = Object.fromEntries(Object.entries(pairs).filter(([, y]) => y !== year));
    setPairs({ ...rest, [selected]: year });
    setSelected(null);
  };

  const verify = () => {
    setChecked(true);
    setScore((s) => s + roundScore);
  };

  const next = () => {
    if (step + 1 < ROUNDS) {
      setStep(step + 1);
      setPairs({});
      setSelected(null);
      setChecked(false);
      return;
    }
    setResult(recordGame('chrono', score, score * XP.chronoCorrect));
  };

  const replay = () => {
    setRounds(buildRounds());
    setStep(0);
    setPairs({});
    setSelected(null);
    setChecked(false);
    setScore(0);
    setResult(null);
  };

  if (result) {
    return (
      <GameResult
        title="Chrono-match"
        score={score}
        total={total}
        xp={score * XP.chronoCorrect}
        newBest={result.newBest}
        onReplay={replay}
        onExit={onExit}
      />
    );
  }

  const yearOwner = (year: number) => Object.keys(pairs).find((id) => pairs[id] === year);

  return (
    <GameFrame title="Chrono-match" step={step} total={ROUNDS} score={score}>
      <p className="text-mist">
        Choisissez une réussite, puis l’année où elle a eu lieu. Toucher une réussite déjà associée la détache.
      </p>
      <div className="mt-6 grid gap-6 md:grid-cols-[1.6fr_1fr]">
        <fieldset>
          <legend className="mb-3 font-semibold">Réussites</legend>
          <ul className="grid gap-3">
            {items.map((e, i) => {
              const year = pairs[e.id];
              const good = checked && year === e.year;
              const bad = checked && year !== e.year;
              return (
                <li key={e.id}>
                  <button
                    type="button"
                    aria-pressed={selected === e.id}
                    disabled={checked}
                    onClick={() => chooseInvention(e.id)}
                    className={cn(
                      'flex w-full items-center gap-4 rounded-2xl border px-4 py-3 text-left font-semibold transition-colors',
                      selected === e.id ? 'border-ink bg-fill' : 'border-line hover:border-line-strong',
                      good && 'border-good bg-[#4df0a6]/10',
                      bad && 'border-[#ff5c7a] bg-[#ff5c7a]/10',
                    )}
                  >
                    <span
                      aria-hidden="true"
                      className="size-3 shrink-0 rounded-full"
                      style={{ background: year !== undefined ? PAIR_COLORS[i] : 'rgb(255 255 255 / .15)' }}
                    />
                    <span className="flex-1">{e.title}</span>
                    {year !== undefined && !checked && <span className="font-display text-sm text-mist">{year}</span>}
                    {good && (
                      <span className="flex items-center gap-1 text-sm text-good">
                        <Check className="size-4" aria-hidden="true" /> {e.year}
                      </span>
                    )}
                    {bad && (
                      <span className="flex items-center gap-1 text-sm text-bad">
                        <X className="size-4" aria-hidden="true" /> c’était {e.year}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </fieldset>

        <fieldset>
          <legend className="mb-3 font-semibold">Années</legend>
          <ul className="grid grid-cols-2 gap-3">
            {years.map((y) => {
              const owner = yearOwner(y);
              const idx = owner ? pairIndex(owner) : -1;
              return (
                <li key={y}>
                  <button
                    type="button"
                    disabled={checked || !selected}
                    onClick={() => chooseYear(y)}
                    aria-label={owner ? `${y}, associée à ${items[idx].title}` : `${y}`}
                    className={cn(
                      'h-16 w-full rounded-2xl border font-display text-xl font-semibold tabular-nums transition-colors',
                      owner ? 'border-transparent' : 'border-line',
                      selected && !checked && 'hover:border-cyan hover:bg-cyan/5',
                      !selected && !checked && 'cursor-default',
                    )}
                    style={owner ? { boxShadow: `inset 0 0 0 2px ${PAIR_COLORS[idx]}` } : undefined}
                  >
                    {y}
                  </button>
                </li>
              );
            })}
          </ul>
        </fieldset>
      </div>

      <div aria-live="polite" className="mt-6">
        {checked && (
          <p className="font-semibold">
            {roundScore} bonne{roundScore > 1 ? 's' : ''} association{roundScore > 1 ? 's' : ''} sur {PER_ROUND}.
          </p>
        )}
        {!checked && selected && (
          <p className="text-mist">
            Réussite choisie : {items[pairIndex(selected)].title}. Choisissez maintenant son année.
          </p>
        )}
      </div>

      <div className="mt-6 flex justify-end">
        {!checked ? (
          <Button variant="primary" onClick={verify} disabled={!allPaired}>
            Vérifier mes associations
          </Button>
        ) : (
          <Button variant="primary" onClick={next}>
            {step + 1 < ROUNDS ? 'Manche suivante' : 'Voir mon score'}
          </Button>
        )}
      </div>
    </GameFrame>
  );
}
