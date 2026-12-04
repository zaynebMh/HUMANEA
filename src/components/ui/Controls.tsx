import type { ReactNode } from 'react';
import { cn } from '../../lib/utils';

interface ChipProps {
  pressed: boolean;
  onClick: () => void;
  children: ReactNode;
  accent?: string;
  className?: string;
}

/** Bouton-filtre à bascule (aria-pressed). */
export function Chip({ pressed, onClick, children, accent, className }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      style={pressed && accent ? { borderColor: accent, boxShadow: `0 0 0 1px ${accent} inset` } : undefined}
      className={cn(
        'inline-flex h-10 items-center gap-2 rounded-full border px-4 text-[0.95rem] transition-colors',
        pressed
          ? 'border-gold bg-gold/15 font-semibold text-ink'
          : 'border-line text-mist hover:border-gold-line hover:text-ink',
        className,
      )}
    >
      {children}
    </button>
  );
}

interface SegmentedOption<T extends string> {
  value: T;
  label: string;
}

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: SegmentedOption<T>[];
  onChange: (value: T) => void;
  className?: string;
}

/** Groupe de choix exclusifs, navigable au clavier (boutons radio natifs). */
export function Segmented<T extends string>({ label, value, options, onChange, className }: SegmentedProps<T>) {
  const name = `seg-${label.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <fieldset className={cn('inline-flex rounded-full border border-gold-line bg-night/60 p-1', className)}>
      <legend className="sr-only">{label}</legend>
      {options.map((o) => (
        <label
          key={o.value}
          className={cn(
            'relative cursor-pointer rounded-full px-4 py-1.5 text-[0.95rem] transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-cyan',
            value === o.value ? 'bg-ink text-abyss' : 'text-mist hover:text-ink',
          )}
        >
          <input
            type="radio"
            name={name}
            value={o.value}
            checked={value === o.value}
            onChange={() => onChange(o.value)}
            className="sr-only"
          />
          {o.label}
        </label>
      ))}
    </fieldset>
  );
}

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description?: string;
}

export function Switch({ checked, onChange, label, description }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-2xl border border-line px-4 py-3 text-left hover:border-gold-line"
    >
      <span>
        <span className="block font-semibold text-ink">{label}</span>
        {description && <span className="block text-sm text-mist">{description}</span>}
      </span>
      <span
        aria-hidden="true"
        className={cn(
          'relative h-7 w-12 shrink-0 rounded-full transition-colors',
          checked ? 'bg-gold' : 'bg-fill-strong',
        )}
      >
        <span
          className={cn(
            'absolute top-1 size-5 rounded-full bg-abyss transition-transform',
            checked ? 'translate-x-6' : 'translate-x-1 bg-ink',
          )}
        />
      </span>
    </button>
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className="h-2.5 w-full overflow-hidden rounded-full bg-fill"
    >
      <div
        className="h-full rounded-full transition-[width] duration-700"
        style={{ width: `${pct}%`, background: `linear-gradient(90deg, #8a6420, #c9a24a 50%, #f1dc9e)` }}
      />
    </div>
  );
}
