import {
  SealCheckIcon as ShieldCheck,
  SparkleIcon as Sparkles,
} from '@phosphor-icons/react';
import type { ExhibitStatus } from '../../types';
import { cn } from '../../lib/utils';

/** Le badge qui sépare toujours le réel vérifié du futur imaginé. */
export function StatusBadge({ status, className }: { status: ExhibitStatus; className?: string }) {
  const verified = status === 'verified';
  const Icon = verified ? ShieldCheck : Sparkles;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.8rem] font-semibold',
        verified
          ? 'bg-cyan/10 text-verified ring-1 ring-cyan/35'
          : 'border border-dashed border-violet-soft/70 bg-violet/10 text-violet-soft',
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {verified ? 'Réussite vérifiée' : 'Futur imaginé'}
    </span>
  );
}
