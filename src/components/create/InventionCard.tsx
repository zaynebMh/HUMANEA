import { useState } from 'react';
import {
  ThumbsUpIcon as ThumbsUp,
  TrashIcon as Trash2,
} from '@phosphor-icons/react';
import { ROOM_BY_ID } from '../../data/rooms';
import { useMuseumStore } from '../../store/useMuseumStore';
import { toast } from '../../store/useToastStore';
import { cn, formatDate } from '../../lib/utils';
import type { Invention } from '../../types';

interface InventionCardProps {
  invention: Invention;
  preview?: boolean;
  highlight?: boolean;
}

export function InventionCard({ invention, preview = false, highlight = false }: InventionCardProps) {
  const room = ROOM_BY_ID[invention.category];
  const supported = useMuseumStore((s) => s.supported.includes(invention.id));
  const toggleSupport = useMuseumStore((s) => s.toggleSupport);
  const removeInvention = useMuseumStore((s) => s.removeInvention);
  const [confirming, setConfirming] = useState(false);
  const count = (invention.baseSupports ?? 0) + (supported ? 1 : 0);

  return (
    <article
      className={cn(
        'flex h-full flex-col rounded-[1.75rem] border bg-night/60 p-6',
        highlight ? 'holo border-transparent' : 'border-line',
      )}
      style={{ boxShadow: `inset 0 3px 0 ${room.accent}, var(--shadow-card)` }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-2 text-sm font-semibold" style={{ color: room.ink }}>
          <span aria-hidden="true" className="size-2 rounded-full" style={{ background: room.accent }} />
          <span>{room.nameFr}</span>
        </span>
        <span className="flex gap-2">
          {invention.example && <span className="rounded-full bg-fill px-2.5 py-0.5 text-xs font-semibold">Exemple</span>}
          <span className="rounded-full border border-dashed border-violet-soft/70 px-2.5 py-0.5 text-xs font-semibold text-violet-soft">
            Idée pour 2066
          </span>
        </span>
      </div>
      <h3 className="mt-4 text-xl leading-snug font-semibold break-words">{invention.name}</h3>
      <p className="mt-3 break-words text-ink/90">{invention.description}</p>
      <p className="mt-3 break-words text-sm text-mist">
        <span className="font-semibold text-ink">Problème visé : </span>
        {invention.problem}
      </p>
      <p className="mt-5 text-sm text-mist">
        Proposée par {invention.author}
        {!preview && <>, le {formatDate(invention.createdAt)}</>}
      </p>

      {!preview && (
        <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
          <button
            type="button"
            aria-pressed={supported}
            onClick={() => toggleSupport(invention.id)}
            className={cn(
              'group inline-flex h-10 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors',
              supported ? 'border-cyan bg-cyan/12 text-verified' : 'border-line hover:bg-fill',
            )}
          >
            <ThumbsUp className="icon-anim size-4" weight={supported ? 'fill' : 'bold'} aria-hidden="true" />
            {supported ? 'Soutenue' : 'Soutenir'}
            <span className="tabular-nums">
              {count}
              <span className="sr-only"> soutien{count > 1 ? 's' : ''}</span>
            </span>
          </button>
          {!invention.example &&
            (confirming ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    removeInvention(invention.id);
                    toast('Invention supprimée', invention.name);
                  }}
                  className="h-10 rounded-full border border-[#ff5c7a]/60 bg-[#ff5c7a]/15 px-4 text-sm font-semibold text-bad"
                >
                  Confirmer la suppression
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="h-10 rounded-full px-4 text-sm font-semibold text-mist hover:text-ink"
                >
                  Annuler
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="inline-flex h-10 items-center gap-2 rounded-full px-3 text-sm font-semibold text-mist hover:bg-fill hover:text-ink"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                Supprimer
              </button>
            ))}
        </div>
      )}
    </article>
  );
}
