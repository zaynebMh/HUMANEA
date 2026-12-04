import { Link } from 'react-router-dom';
import { ArrowRightIcon as ArrowRight } from '@phosphor-icons/react';
import { ROOM_BY_ID } from '../../data/rooms';
import { EXHIBITS } from '../../data/exhibits';
import { cn, plural } from '../../lib/utils';
import { mix, useTilt } from '../../hooks/useTilt';
import type { Exhibit, Room } from '../../types';
import { exhibitPhoto, photoNote, roomArt } from '../../data/photos';
import { StatusBadge } from '../ui/StatusBadge';
import { FavoriteButton } from './FavoriteButton';

/** La photographie d'une œuvre, recadrée, qui s'approche doucement au survol. */
export function ExhibitImage({ exhibit, className, badge = true }: { exhibit: Exhibit; className?: string; badge?: boolean }) {
  const p = exhibitPhoto(exhibit);
  return (
    <div className={cn('photo-zoom relative overflow-hidden bg-[#0b1220]', className)}>
      <img
        src={p.src}
        alt={photoNote(p, exhibit)}
        width={p.width}
        height={p.height}
        loading="lazy"
        decoding="async"
        className="size-full object-cover"
      />
      <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-linear-to-t from-black/35 via-transparent to-transparent" />
      {badge && (p.illustrative || exhibit.status === 'imagined') && (
        <span className="absolute bottom-2 left-2 rounded-full bg-black/55 px-2 py-0.5 text-[0.68rem] text-[#fffaf0] backdrop-blur-sm">
          {exhibit.status === 'imagined' ? 'Photo d’aujourd’hui' : 'Photo d’illustration'}
        </span>
      )}
    </div>
  );
}

/** Petite vitrine de collage : la photo, l'année et le titre, posés sur papier. */
export function ExhibitTile({
  exhibit,
  className,
  rotate = 0,
  headingLevel = 4,
}: {
  exhibit: Exhibit;
  className?: string;
  rotate?: number;
  headingLevel?: 3 | 4;
}) {
  const room = ROOM_BY_ID[exhibit.room];
  const Heading = headingLevel === 3 ? 'h3' : 'h4';
  return (
    <article
      className={cn(
        'group relative bg-[#fbf6ea] p-2 pb-3 text-[#0f1b2d] shadow-[0_30px_60px_-24px_rgb(0_0_0/0.6),0_0_0_1px_rgb(0_0_0/0.06)] transition-transform duration-500 hover:-translate-y-1.5',
        className,
      )}
      style={{ rotate: `${rotate}deg` }}
    >
      <ExhibitImage exhibit={exhibit} className="aspect-[4/3]" />
      <div className="px-1.5 pt-2.5">
        <p className="caps flex items-center justify-between gap-2 text-[0.62rem] tracking-[0.18em]" style={{ color: room.accent2 }}>
          <span>{exhibit.year}</span>
          <span className={exhibit.status === 'imagined' ? 'text-[#4f3f9a]' : 'text-[#1f5b8a]'}>
            {exhibit.status === 'imagined' ? 'Futur imaginé' : 'Vérifiée'}
          </span>
        </p>
        <Heading className="mt-1 font-display text-[1.05rem] leading-snug">
          <Link
            to={`/exhibit/${exhibit.id}`}
            className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none focus-visible:after:outline-3 focus-visible:after:outline-offset-2 focus-visible:after:outline-[#c9a24a]"
          >
            {exhibit.title}
          </Link>
        </Heading>
      </div>
    </article>
  );
}

/** Une vitrine : l'œuvre encadrée, puis son cartel (statut, année, titre, domaine). */
export function ExhibitCard({
  exhibit,
  headingLevel = 3,
  layout = 'column',
}: {
  exhibit: Exhibit;
  headingLevel?: 2 | 3;
  layout?: 'column' | 'row';
}) {
  const room = ROOM_BY_ID[exhibit.room];
  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const tilt = useTilt(layout === 'row' ? 3 : 6);
  return (
    <article
      {...tilt}
      className={cn(
        'tilt group relative flex h-full flex-col overflow-hidden rounded-xl border bg-night shadow-card',
        layout === 'row' && 'md:flex-row',
        exhibit.status === 'imagined' ? 'holo border-transparent' : 'border-gold-line',
      )}
    >
      <div className={cn('relative overflow-hidden', layout === 'row' && 'md:w-[42%] md:shrink-0')}>
        <ExhibitImage
          exhibit={exhibit}
          className={cn('aspect-[16/10] w-full', layout === 'row' && 'md:absolute md:inset-0 md:aspect-auto md:h-full')}
        />
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-5 pb-6">
        <div className="flex items-center justify-between gap-3">
          <StatusBadge status={exhibit.status} />
          <span className="caps text-[0.8rem] tracking-[0.12em] tabular-nums" style={{ color: room.ink }}>
            {exhibit.year}
          </span>
        </div>
        <Heading className="mt-1 text-[1.2rem] leading-snug font-semibold">
          <Link
            to={`/exhibit/${exhibit.id}`}
            className="rounded-sm after:absolute after:inset-0 after:z-[1] after:content-[''] focus-visible:outline-none focus-visible:after:rounded-xl focus-visible:after:outline-3 focus-visible:after:outline-cyan"
          >
            {exhibit.title}
          </Link>
        </Heading>
        <p className="caps text-[0.66rem] tracking-[0.18em] text-gold-ink">{exhibit.category}</p>
        <p className="line-clamp-3 text-[0.98rem] leading-relaxed text-ink/80">{exhibit.summary}</p>
        <div className="mt-auto flex items-center justify-between gap-3 pt-3">
          <span
            aria-hidden="true"
            className="caps inline-flex items-center gap-2 border-b pb-0.5 text-[0.7rem] tracking-[0.18em] transition-[gap] duration-300 group-hover:gap-3"
            style={{ borderColor: mix(room.ink, 50), color: room.ink }}
          >
            Découvrir l’œuvre
            <ArrowRight className="size-3.5" weight="bold" />
          </span>
          <FavoriteButton id={exhibit.id} title={exhibit.title} className="relative z-10" />
        </div>
      </div>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[3px]"
        style={{ background: `linear-gradient(90deg, #8a6420, #f1dc9e, ${room.accent}, #f1dc9e, #8a6420)` }}
      />
    </article>
  );
}

/** Une salle se présente comme une niche de temple en arche, ouverte sur son chef-d'œuvre. */
export function RoomArch({ room, size = 'md' }: { room: Room; size?: 'md' | 'lg' }) {
  const tilt = useTilt(6);
  const art = roomArt(room.id);
  const count = EXHIBITS.filter((e) => e.room === room.id).length;
  return (
    <Link
      to={`/museum/${room.id}`}
      {...tilt}
      className={cn(
        'arch tilt group theme-dark relative isolate flex h-full flex-col items-center justify-end overflow-hidden border border-gold-line bg-[#0b1220] px-6 text-center text-[#fffaf0] shadow-card',
        size === 'lg' ? 'min-h-[27rem] pb-8' : 'min-h-[23rem] pb-7',
      )}
    >
      <img
        src={art.src}
        alt=""
        loading="lazy"
        decoding="async"
        className="kenburns kenburns-c absolute inset-0 -z-20 size-full object-cover transition-[filter] duration-700 group-hover:saturate-[1.15]"
      />
      <span
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{ background: `linear-gradient(0deg, rgb(8 13 24 / 0.92) 8%, rgb(8 13 24 / 0.45) 48%, ${mix(room.accent2, 20)} 100%)` }}
      />
      <span aria-hidden="true" className="arch pointer-events-none absolute inset-[7px] z-0 border border-[#e3c77f]/60" />
      <span className="caps text-[0.66rem] tracking-[0.32em] text-[#e3c77f]">Salle {room.numeral}</span>
      <h3 className="mt-2 font-display text-[1.9rem] leading-none">{room.short}</h3>
      <p className="mt-1.5 text-[0.92rem] text-[#fffaf0]/80 italic">{room.nameFr}</p>
      {size === 'lg' && <p className="mt-3 max-w-[26ch] text-[0.95rem] leading-relaxed text-[#fffaf0]/85">{room.tagline}</p>}
      <p className="caps mt-4 text-[0.62rem] tracking-[0.22em] text-[#e3c77f]">
        {plural(count, 'œuvre')} · {room.pigment}
      </p>
    </Link>
  );
}
