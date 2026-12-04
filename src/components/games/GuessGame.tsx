import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { EXHIBITS } from '../../data/exhibits';
import { ROOM_BY_ID } from '../../data/rooms';
import { XP } from '../../data/badges';
import { useMuseumStore } from '../../store/useMuseumStore';
import { sample, shuffle } from '../../lib/utils';
import type { Exhibit } from '../../types';
import { Button } from '../ui/Button';
import { StatusBadge } from '../ui/StatusBadge';
import { GameFrame, GameResult } from './GameParts';
import { OptionButton } from './OptionButton';

const ROUNDS = 6;

interface Round {
  target: Exhibit;
  options: Exhibit[];
}

function buildRounds(): Round[] {
  return sample(EXHIBITS, ROUNDS).map((target) => {
    const decoys = sample(
      EXHIBITS.filter((e) => e.id !== target.id),
      3,
    );
    return { target, options: shuffle([target, ...decoys]) };
  });
}

export function GuessGame({ onExit }: { onExit: () => void }) {
  const recordGame = useMuseumStore((s) => s.recordGame);
  const [rounds, setRounds] = useState(buildRounds);
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [result, setResult] = useState<{ newBest: boolean } | null>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const { target, options } = rounds[step];
  const answered = choice !== null;
  const room = ROOM_BY_ID[target.room];

  const pick = (id: string) => {
    if (answered) return;
    setChoice(id);
    if (id === target.id) setScore((s) => s + 1);
    requestAnimationFrame(() => nextRef.current?.focus());
  };

  const next = () => {
    if (step + 1 < ROUNDS) {
      setStep(step + 1);
      setChoice(null);
      return;
    }
    setResult(recordGame('guess', score, score * XP.guessCorrect));
  };

  const replay = () => {
    setRounds(buildRounds());
    setStep(0);
    setChoice(null);
    setScore(0);
    setResult(null);
  };

  if (result) {
    return (
      <GameResult
        title="Devine l’invention"
        score={score}
        total={ROUNDS}
        xp={score * XP.guessCorrect}
        newBest={result.newBest}
        onReplay={replay}
        onExit={onExit}
      />
    );
  }

  return (
    <GameFrame title="Devine l’invention" step={step} total={ROUNDS} score={score}>
      <div className="rounded-3xl border border-line bg-abyss/50 p-6">
        <p className="text-sm text-mist">
          Indice : salle <span>{room.nameFr}</span>, domaine « {target.category} »
        </p>
        <p className="mt-3 text-[clamp(1.15rem,2.2vw,1.45rem)] leading-relaxed">
          <span className="font-semibold">Le problème à résoudre :</span> {target.problem}
        </p>
        <p className="mt-3 text-mist">
          <span className="font-semibold text-ink">Ce que cela change :</span> {target.impact}
        </p>
      </div>

      <fieldset className="mt-6">
        <legend className="mb-4 font-semibold">Quelle invention se cache derrière cet indice ?</legend>
        <div className="grid gap-3 md:grid-cols-2">
          {options.map((o, i) => (
            <OptionButton
              key={o.id}
              index={i}
              label={o.title}
              disabled={answered}
              onClick={() => pick(o.id)}
              state={!answered ? 'idle' : o.id === target.id ? 'correct' : o.id === choice ? 'wrong' : 'muted'}
            />
          ))}
        </div>
      </fieldset>

      <div aria-live="polite" className="mt-6">
        {answered && (
          <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-abyss/50 p-5">
            <p className="font-semibold">{choice === target.id ? 'Bien vu !' : `C’était : ${target.title}.`}</p>
            <StatusBadge status={target.status} />
            <span className="text-mist">{target.year}</span>
            <Link to={`/exhibit/${target.id}`} className="text-sm text-cyan underline">
              Lire la fiche
            </Link>
          </div>
        )}
      </div>

      {answered && (
        <div className="mt-6 flex justify-end">
          <Button ref={nextRef} variant="primary" onClick={next}>
            {step + 1 < ROUNDS ? 'Indice suivant' : 'Voir mon score'}
          </Button>
        </div>
      )}
    </GameFrame>
  );
}
