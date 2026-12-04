import {
  CheckIcon as Check,
  XIcon as X,
} from '@phosphor-icons/react';
import { cn } from '../../lib/utils';

type State = 'idle' | 'correct' | 'wrong' | 'muted';

interface OptionButtonProps {
  label: string;
  state: State;
  disabled: boolean;
  onClick: () => void;
  index: number;
}

const letters = ['A', 'B', 'C', 'D'];

/** Réponse d'un QCM : l'état est donné par la couleur ET par une icône et un texte. */
export function OptionButton({ label, state, disabled, onClick, index }: OptionButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={cn(
        'flex w-full items-center gap-4 rounded-2xl border px-5 py-4 text-left text-[1.05rem] font-semibold transition-colors',
        state === 'idle' && 'border-line hover:border-cyan hover:bg-cyan/5',
        state === 'correct' && 'border-good bg-[#4df0a6]/12',
        state === 'wrong' && 'border-[#ff5c7a] bg-[#ff5c7a]/12',
        state === 'muted' && 'border-line opacity-60',
        disabled && 'cursor-default',
      )}
    >
      <span
        aria-hidden="true"
        className="grid size-8 shrink-0 place-items-center rounded-full border border-line font-display text-sm"
      >
        {state === 'correct' ? <Check className="size-4 text-good" /> : state === 'wrong' ? <X className="size-4 text-bad" /> : letters[index]}
      </span>
      <span className="flex-1">{label}</span>
      {state === 'correct' && <span className="text-sm text-good">Bonne réponse</span>}
      {state === 'wrong' && <span className="text-sm text-bad">Votre choix</span>}
    </button>
  );
}
