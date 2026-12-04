import {
  HeartIcon as Heart,
} from '@phosphor-icons/react';
import { useMuseumStore } from '../../store/useMuseumStore';
import { toast } from '../../store/useToastStore';
import { cn } from '../../lib/utils';

interface FavoriteButtonProps {
  id: string;
  title: string;
  variant?: 'icon' | 'full';
  className?: string;
}

export function FavoriteButton({ id, title, variant = 'icon', className }: FavoriteButtonProps) {
  const isFav = useMuseumStore((s) => s.favorites.includes(id));
  const toggle = useMuseumStore((s) => s.toggleFavorite);

  const onClick = () => {
    const added = toggle(id);
    toast(added ? 'Ajouté à vos favoris' : 'Retiré de vos favoris', title, added ? 'success' : 'info');
  };

  if (variant === 'full') {
    return (
      <button
        type="button"
        aria-pressed={isFav}
        onClick={onClick}
        className={cn(
          'group inline-flex h-11 items-center gap-2 rounded-full border px-5 font-semibold transition-colors',
          isFav ? 'border-[#ff7ab6] bg-[#ff7ab6]/15 text-heart' : 'border-line text-ink hover:bg-fill',
          className,
        )}
      >
        <Heart className="icon-anim size-5" weight={isFav ? 'fill' : 'bold'} aria-hidden="true" />
        {isFav ? 'Dans vos favoris' : 'Ajouter aux favoris'}
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={isFav}
      onClick={onClick}
      aria-label={`${isFav ? 'Retirer' : 'Ajouter'} « ${title} » ${isFav ? 'des' : 'aux'} favoris`}
      className={cn(
        'group inline-flex size-10 items-center justify-center rounded-full border bg-night transition-colors',
        isFav ? 'border-[#ff7ab6] bg-[#ff7ab6]/15 text-heart' : 'border-line text-mist hover:text-ink',
        className,
      )}
    >
      <Heart className="icon-anim size-5" weight={isFav ? 'fill' : 'bold'} aria-hidden="true" />
    </button>
  );
}
