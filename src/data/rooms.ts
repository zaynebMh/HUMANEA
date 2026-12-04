import {
  CpuIcon as Cpu,
  HeartbeatIcon as HeartPulse,
  LeafIcon as Leaf,
  RocketLaunchIcon as Rocket,
  UsersThreeIcon as Users,
} from '@phosphor-icons/react';
import type { Room, RoomId } from '../types';

export const ROOMS: Room[] = [
  {
    id: 'tech',
    short: 'Technologie',
    name: 'Technology & AI',
    nameFr: 'Technologie et intelligence artificielle',
    tagline: 'Des machines qui apprennent, des outils qui libèrent.',
    intro:
      "De la poche aux laboratoires, le numérique a changé notre façon d'apprendre, de soigner et de chercher. Cette salle montre comment l'informatique est devenue un instrument de découverte, et ce qu'elle pourrait devenir si elle reste sobre et ouverte à tous.",
    accent: '#3d6fb6',
    accent2: '#1f3f75',
    ink: 'var(--ink-tech)',
    numeral: 'I',
    pigment: 'Lapis-lazuli',
    icon: Cpu,
    pattern: 'circuit',
  },
  {
    id: 'health',
    short: 'Santé',
    name: 'Health & Medicine',
    nameFr: 'Santé et médecine',
    tagline: 'Soigner plus tôt, plus vite, et pour tout le monde.',
    intro:
      "Vaccins conçus en quelques mois, gènes réparés, maladies éradiquées : la médecine a accompli en vingt ans des progrès que l'on croyait réservés à la science-fiction. Les vingt années suivantes pourraient les rendre accessibles partout.",
    accent: '#b4505c',
    accent2: '#7c2a3a',
    ink: 'var(--ink-health)',
    numeral: 'II',
    pigment: 'Porphyre',
    icon: HeartPulse,
    pattern: 'cells',
  },
  {
    id: 'planet',
    short: 'Planète',
    name: 'Green Planet',
    nameFr: 'Planète verte',
    tagline: 'Réparer ce qui peut l’être, protéger le reste.',
    intro:
      "Le climat et la biodiversité sont les grands défis du siècle. Cette salle rassemble les accords, les technologies et les gestes collectifs qui prouvent qu'il est possible d'inverser la tendance.",
    accent: '#4e9a86',
    accent2: '#2f6b5c',
    ink: 'var(--ink-planet)',
    numeral: 'III',
    pigment: 'Vert-de-gris',
    icon: Leaf,
    pattern: 'contour',
  },
  {
    id: 'space',
    short: 'Espace',
    name: 'Space Exploration',
    nameFr: 'Exploration spatiale',
    tagline: 'Regarder plus loin pour comprendre d’où l’on vient.',
    intro:
      "Des comètes aux trous noirs, l'humanité a vu ce qu'aucune génération avant elle n'avait vu. Cette salle suit nos robots, nos télescopes, puis nos premiers pas imaginés sur d'autres mondes.",
    accent: '#5b5fc7',
    accent2: '#2e2f7a',
    ink: 'var(--ink-space)',
    numeral: 'IV',
    pigment: 'Outremer',
    icon: Rocket,
    pattern: 'orbits',
  },
  {
    id: 'society',
    short: 'Société',
    name: 'Humanity & Society',
    nameFr: 'Humanité et société',
    tagline: 'Les plus grandes inventions sont parfois des façons de vivre ensemble.',
    intro:
      "Une réussite n'est pas toujours une machine. Partager le savoir, coopérer entre pays, reconstruire un monument ou prêter quelques dollars au bon moment : cette salle célèbre les progrès humains et sociaux.",
    accent: '#c9a24a',
    accent2: '#8a6420',
    ink: 'var(--ink-society)',
    numeral: 'V',
    pigment: 'Ocre d’or',
    icon: Users,
    pattern: 'network',
  },
];

export const ROOM_BY_ID: Record<RoomId, Room> = Object.fromEntries(ROOMS.map((r) => [r.id, r])) as Record<
  RoomId,
  Room
>;

export const isRoomId = (value: string | undefined | null): value is RoomId =>
  !!value && value in ROOM_BY_ID;
