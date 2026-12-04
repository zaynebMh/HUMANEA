import type { Invention } from '../types';

/** Exemples rédigés par l'équipe pour montrer le format. Ils sont étiquetés « Exemple ». */
export const SEED_INVENTIONS: Invention[] = [
  {
    id: 'seed-pluie',
    name: 'Le filet à brouillard urbain',
    category: 'planet',
    description:
      "Des façades d'immeubles tissées de fibres qui captent l'humidité de l'air et alimentent les jardins de quartier.",
    problem: "Les sécheresses urbaines et le coût de l'eau pour arroser les espaces verts.",
    author: 'Équipe HUMANÉA',
    createdAt: '2026-12-03T22:00:00.000Z',
    example: true,
    baseSupports: 12,
  },
  {
    id: 'seed-memoire',
    name: 'La bibliothèque des voix',
    category: 'society',
    description:
      'Une archive mondiale où chaque personne âgée peut enregistrer ses souvenirs, traduits automatiquement pour les générations futures.',
    problem: 'Des savoirs, des langues et des histoires de famille disparaissent chaque jour.',
    author: 'Équipe HUMANÉA',
    createdAt: '2026-12-03T22:30:00.000Z',
    example: true,
    baseSupports: 9,
  },
  {
    id: 'seed-patch',
    name: 'Le patch qui parle au médecin',
    category: 'health',
    description:
      "Un pansement intelligent qui surveille la cicatrisation et prévient l'infirmier avant qu'une infection ne se déclare.",
    problem: 'Les complications détectées trop tard après une opération ou une blessure.',
    author: 'Équipe HUMANÉA',
    createdAt: '2026-12-03T23:00:00.000Z',
    example: true,
    baseSupports: 7,
  },
];
