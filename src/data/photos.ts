import type { Exhibit, RoomId } from '../types';
import { PHOTO_CREDITS, type PhotoCredit } from './photoCredits';

/**
 * Les images du musée : photographies réelles (NASA, ESA, CDC, photographes de Wikimedia Commons)
 * et chefs-d'œuvre de la Renaissance, tous dans le domaine public ou sous licence libre.
 * Chaque image garde son auteur, sa licence et sa page source (voir la page Crédits).
 */
const FILES = import.meta.glob('../assets/photos/*.webp', { eager: true, import: 'default' }) as Record<string, string>;

export interface Photo extends PhotoCredit {
  key: string;
  src: string;
}

const build = (key: string): Photo | undefined => {
  const src = FILES[`../assets/photos/${key}.webp`];
  const credit = PHOTO_CREDITS[key];
  return src && credit ? { key, src, ...credit } : undefined;
};

export const PHOTOS: Photo[] = Object.keys(PHOTO_CREDITS)
  .map(build)
  .filter((p): p is Photo => Boolean(p));

const BY_KEY = new Map(PHOTOS.map((p) => [p.key, p]));

export const photo = (key: string): Photo => {
  const p = BY_KEY.get(key);
  if (!p) throw new Error(`Image inconnue : ${key}`);
  return p;
};

/** La photographie d'une œuvre du musée. */
export const exhibitPhoto = (exhibit: Exhibit): Photo => photo(exhibit.id);

/** Le chef-d'œuvre qui sert de décor à chaque salle. */
export const ROOM_ART: Record<RoomId, string> = {
  tech: 'art-tech',
  health: 'art-health',
  planet: 'art-planet',
  space: 'art-space2',
  society: 'art-society',
};
export const roomArt = (id: RoomId): Photo => photo(ROOM_ART[id]);

/** Légende honnête : ce que montre l'image, et si c'est une photo d'illustration. */
export function photoNote(p: Photo, exhibit?: Exhibit) {
  if (exhibit?.status === 'imagined') return `Photo d’aujourd’hui, en attendant ${exhibit.year} : ${lower(p.caption)}`;
  if (p.illustrative) return `Photo d’illustration : ${lower(p.caption)}`;
  return p.caption;
}
const lower = (s: string) => (/^Notre-Dame/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
