import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { QUIZ_POOL } from '../../data/quiz';
import { XP } from '../../data/badges';
import { useMuseumStore } from '../../store/useMuseumStore';
import { sample, shuffle } from '../../lib/utils';
import { Button } from '../ui/Button';
import { GameFrame, GameResult } from './GameParts';
import { OptionButton } from './OptionButton';

const ROUNDS = 8;

interface Round {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  exhibitId?: string;
}

function buildRounds(): Round[] {
  return sample(QUIZ_POOL, ROUNDS).map((q) => {
    if (q.options.length <= 2) return q;
    const order = shuffle(q.options.map((_, i) => i));
    return { ...q, options: order.map((i) => q.options[i]), answer: order.indexOf(q.answer) };
  });
}

export function Quiz({ onExit }: { onExit: () => void }) {
  const recordGame = useMuseumStore((s) => s.recordGame);
  const [rounds, setRounds] = useState(buildRounds);
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [result, setResult] = useState<{ newBest: boolean } | null>(null);
  const feedbackRef = useRef<HTMLDivElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  const round = rounds[step];
  const answered = choice !== null;

  const pick = (i: number) => {
    if (answered) return;
    setChoice(i);
    if (i === round.answer) setScore((s) => s + 1);
    requestAnimationFrame(() => nextRef.current?.focus());
  };

  const next = () => {
    if (step + 1 < ROUNDS) {
      setStep(step + 1);
      setChoice(null);
      return;
    }
    setResult(recordGame('quiz', score, score * XP.quizCorrect));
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
        title="Quiz"
        score={score}
        total={ROUNDS}
        xp={score * XP.quizCorrect}
        newBest={result.newBest}
        onReplay={replay}
        onExit={onExit}
      />
    );
  }

  return (
    <GameFrame title="Quiz des réussites" step={step} total={ROUNDS} score={score}>
      <fieldset>
        <legend className="text-[clamp(1.3rem,2.6vw,1.8rem)] leading-snug font-semibold">{round.question}</legend>
        <div className="mt-6 grid gap-3">
          {round.options.map((opt, i) => (
            <OptionButton
              key={opt}
              index={i}
              label={opt}
              disabled={answered}
              onClick={() => pick(i)}
              state={!answered ? 'idle' : i === round.answer ? 'correct' : i === choice ? 'wrong' : 'muted'}
            />
          ))}
        </div>
      </fieldset>

      <div ref={feedbackRef} aria-live="polite" className="mt-6">
        {answered && (
          <div className="rounded-2xl border border-line bg-abyss/50 p-5">
            <p className="font-semibold">{choice === round.answer ? 'Exact !' : 'Pas tout à fait.'}</p>
            <p className="mt-1 text-mist">{round.explanation}</p>
            {round.exhibitId && (
              <Link to={`/exhibit/${round.exhibitId}`} className="mt-2 inline-block text-sm text-cyan underline">
                Voir l’œuvre dans le musée
              </Link>
            )}
          </div>
        )}
      </div>

      {answered && (
        <div className="mt-6 flex justify-end">
          <Button ref={nextRef} variant="primary" onClick={next}>
            {step + 1 < ROUNDS ? 'Question suivante' : 'Voir mon score'}
          </Button>
        </div>
      )}
    </GameFrame>
  );
}
