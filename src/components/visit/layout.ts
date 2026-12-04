import { EXHIBITS, sortByYear } from '../../data/exhibits';
import { ROOMS } from '../../data/rooms';
import type { Exhibit, Room } from '../../types';

/**
 * Plan du musée en 3D : une grande galerie qui file vers le fond (axe -Z).
 * Chaque salle occupe une travée ; les œuvres sont accrochées aux murs, entre des pilastres,
 * et le socle central porte l'objet 3D de la salle.
 */
export const HALL = {
  halfWidth: 7.5, // murs en x = ±7.5
  height: 7.5,
  section: 17.6, // longueur d'une salle
  entranceZ: 6, // mur d'entrée
  eye: 1.65, // hauteur des yeux
  spacing: 3.2, // écart entre deux œuvres
} as const;

export const HALL_END = -HALL.section * ROOMS.length; // -88
export const END_WALL_Z = HALL_END - 2.5;

export const FRAME = { width: 2.4, height: 1.5, centerY: 2.5 } as const;
export const CARTEL = { width: 1.2, height: 0.7075, centerY: 1.22 } as const;

export interface Slot {
  exhibit: Exhibit;
  room: Room;
  side: -1 | 1; // -1 = mur de gauche, 1 = mur de droite
  x: number;
  z: number;
  /** Rotation Y pour que l'œuvre regarde le centre de la galerie. */
  rotY: number;
  /** Point de vue idéal pour la regarder (un peu en recul, le regard légèrement levé). */
  view: { x: number; z: number; yaw: number; pitch: number };
}

export const sectionStart = (index: number) => -HALL.section * index;
export const sectionCenter = (index: number) => sectionStart(index) - HALL.section / 2;

/** Emplacements de toutes les œuvres, salle par salle, dans l'ordre chronologique. */
export const SLOTS: Slot[] = ROOMS.flatMap((room, index) => {
  const list = sortByYear(EXHIBITS.filter((e) => e.room === room.id));
  const start = sectionStart(index);
  return list.map((exhibit, i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const k = Math.floor(i / 2);
    const z = start - 2.4 - k * HALL.spacing;
    const x = side * (HALL.halfWidth - 0.06);
    // Le mur de gauche (x négatif) regarde vers +x : rotation +90°.
    const rotY = side === -1 ? Math.PI / 2 : -Math.PI / 2;
    // On regarde depuis 4,4 m devant le mur, tourné vers lui, les yeux un peu levés vers la toile.
    const yaw = side === -1 ? Math.PI / 2 : -Math.PI / 2;
    return { exhibit, room, side, x, z, rotY, view: { x: x - side * 4.4, z, yaw, pitch: 0.11 } };
  });
});

/** Pilastres : entre les œuvres, le long des deux murs. */
export const PILASTERS = ROOMS.flatMap((_, index) =>
  Array.from({ length: 6 }, (_, k) => sectionStart(index) - 0.8 - k * HALL.spacing),
);

/** Salle où se trouve un point de la galerie. */
export function roomIndexAt(z: number) {
  if (z > 0) return -1; // vestibule
  return Math.min(ROOMS.length - 1, Math.floor(-z / HALL.section));
}

/** Limites de déplacement. */
export const BOUNDS = {
  // On reste à 1,5 m des murs : assez près pour lire, sans traverser cordons ni jardinières.
  minX: -HALL.halfWidth + 1.5,
  maxX: HALL.halfWidth - 1.5,
  minZ: END_WALL_Z + 1,
  maxZ: HALL.entranceZ - 0.8,
};

/** Socle central de chaque salle (on ne peut pas le traverser). */
export const PEDESTALS = ROOMS.map((room, index) => ({ room, index, x: 0, z: sectionCenter(index), radius: 1.6 }));
