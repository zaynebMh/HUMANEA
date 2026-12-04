import {
  MedalIcon as Award,
  BookOpenTextIcon as BookOpen,
  CompassIcon as Compass,
  CrownIcon as Crown,
  FootprintsIcon as Footprints,
  HeartIcon as Heart,
  HourglassMediumIcon as Hourglass,
  LightbulbIcon as Lightbulb,
  DetectiveIcon as ScanSearch,
  StarIcon as Star,
  TrophyIcon as Trophy,
} from '@phosphor-icons/react';
import type { Icon as PhosphorIcon } from '@phosphor-icons/react';
import { EXHIBITS } from './exhibits';
import { ROOMS } from './rooms';
import type { GameId } from '../types';

export interface ProgressSnapshot {
  visited: string[];
  favorites: string[];
  yearsSeen: number[];
  best: Record<GameId, number>;
  inventionsCount: number;
}

export interface BadgeDef {
  id: string;
  name: string;
  description: string;
  icon: PhosphorIcon;
  earned: (p: ProgressSnapshot) => boolean;
}

const roomsVisited = (visited: string[]) =>
  new Set(EXHIBITS.filter((e) => visited.includes(e.id)).map((e) => e.room)).size;

const BASE_BADGES: BadgeDef[] = [
  {
    id: 'first-step',
    name: 'Premier pas',
    description: 'Ouvrir une première fiche d’exposition.',
    icon: Footprints,
    earned: (p) => p.visited.length >= 1,
  },
  {
    id: 'explorer',
    name: 'Explorateur·rice',
    description: `Visiter au moins une œuvre dans chacune des ${ROOMS.length} salles.`,
    icon: Compass,
    earned: (p) => roomsVisited(p.visited) >= ROOMS.length,
  },
  {
    id: 'archivist',
    name: 'Archiviste',
    description: 'Lire 20 fiches d’exposition.',
    icon: BookOpen,
    earned: (p) => p.visited.length >= 20,
  },
  {
    id: 'time-traveler',
    name: 'Chrononaute',
    description: 'Explorer 10 années différentes dans la Time Machine.',
    icon: Hourglass,
    earned: (p) => p.yearsSeen.length >= 10,
  },
  {
    id: 'curator',
    name: 'Curateur·rice',
    description: 'Ajouter 5 inventions à ses favoris.',
    icon: Heart,
    earned: (p) => p.favorites.length >= 5,
  },
  {
    id: 'scholar',
    name: 'Érudit·e',
    description: 'Obtenir au moins 6/8 au quiz.',
    icon: Star,
    earned: (p) => p.best.quiz >= 6,
  },
  {
    id: 'flawless',
    name: 'Sans faute',
    description: 'Obtenir 8/8 au quiz.',
    icon: Trophy,
    earned: (p) => p.best.quiz >= 8,
  },
  {
    id: 'detective',
    name: 'Détective du futur',
    description: 'Trouver au moins 5 inventions sur 6 dans « Devine l’invention ».',
    icon: ScanSearch,
    earned: (p) => p.best.guess >= 5,
  },
  {
    id: 'timekeeper',
    name: 'Maître du temps',
    description: 'Obtenir au moins 10/12 dans « Chrono-match ».',
    icon: Award,
    earned: (p) => p.best.chrono >= 10,
  },
  {
    id: 'inventor',
    name: 'Inventeur·rice',
    description: 'Proposer une invention pour 2066.',
    icon: Lightbulb,
    earned: (p) => p.inventionsCount >= 1,
  },
];

export const BADGES: BadgeDef[] = [
  ...BASE_BADGES,
  {
    id: 'guardian',
    name: 'Gardien·ne du futur',
    description: 'Débloquer tous les autres badges.',
    icon: Crown,
    earned: (p) => BASE_BADGES.every((b) => b.earned(p)),
  },
];

export const BADGE_BY_ID: Record<string, BadgeDef> = Object.fromEntries(BADGES.map((b) => [b.id, b]));

/** Niveaux de progression, débloqués par les points d'expérience (XP). */
export const LEVELS = [
  { min: 0, name: 'Visiteur·rice' },
  { min: 100, name: 'Explorateur·rice' },
  { min: 300, name: 'Chrononaute' },
  { min: 600, name: 'Conservateur·rice' },
  { min: 1000, name: 'Gardien·ne du futur' },
] as const;

export function levelFor(xp: number) {
  let index = 0;
  LEVELS.forEach((l, i) => {
    if (xp >= l.min) index = i;
  });
  const current = LEVELS[index];
  const next = LEVELS[index + 1];
  const progress = next ? (xp - current.min) / (next.min - current.min) : 1;
  return { index, current, next, progress: Math.max(0, Math.min(1, progress)) };
}

/** Points gagnés par action. */
export const XP = {
  visit: 10,
  year: 5,
  quizCorrect: 10,
  guessCorrect: 10,
  chronoCorrect: 5,
  invention: 50,
} as const;
