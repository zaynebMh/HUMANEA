import type { Icon as PhosphorIcon } from '@phosphor-icons/react';

export type RoomId = 'tech' | 'health' | 'planet' | 'space' | 'society';

/** verified = réussite réelle et sourcée (2006–2026) ; imagined = vision du futur (2027–2046). */
export type ExhibitStatus = 'verified' | 'imagined';

export type RoomPatternKind = 'circuit' | 'cells' | 'contour' | 'orbits' | 'network';

export interface Room {
  id: RoomId;
  /** Nom officiel (anglais, comme sur les plaques du musée). */
  name: string;
  /** Nom en français. */
  nameFr: string;
  /** Nom court, pour les grands titres. */
  short: string;
  tagline: string;
  intro: string;
  /** Couleur vive (décor, lumière, 3D). */
  accent: string;
  accent2: string;
  /** Couleur de texte lisible dans le thème actif (variable CSS). */
  ink: string;
  /** Numéro de salle en chiffres romains. */
  numeral: string;
  /** Pigment classique qui donne sa couleur à la salle. */
  pigment: string;
  icon: PhosphorIcon;
  pattern: RoomPatternKind;
}

export interface Exhibit {
  id: string;
  title: string;
  year: number;
  room: RoomId;
  status: ExhibitStatus;
  category: string;
  icon: PhosphorIcon;
  /** Description courte. */
  summary: string;
  problem: string;
  impact: string;
  story: string;
  /** Source pour une réussite vérifiée. */
  source?: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  exhibitId?: string;
}

export interface Invention {
  id: string;
  name: string;
  category: RoomId;
  description: string;
  problem: string;
  author: string;
  createdAt: string;
  /** Exemple fourni par l'équipe (non supprimable). */
  example?: boolean;
  baseSupports?: number;
}

export type GameId = 'quiz' | 'guess' | 'chrono';

export type Theme = 'light' | 'dark';

export interface Settings {
  theme: Theme;
  fontScale: 0 | 1 | 2 | 3;
  reduceMotion: boolean;
  highContrast: boolean;
  readableSpacing: boolean;
  /** Remplace les polices à empattements par Atkinson Hyperlegible. */
  legibleFont: boolean;
}
