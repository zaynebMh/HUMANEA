import { ROOMS } from '../../data/rooms';
import { BOUNDS, PEDESTALS, sectionStart } from './layout';

/** Arches entre les salles : ouverture, naissance de l'arc, flèche et épaisseur. */
export const ARCH = { open: 5.4, spring: 4.6, rise: 1.25, depth: 0.8 } as const;
export const ARCH_Z = ROOMS.map((_, i) => sectionStart(i));

/** Rayon du visiteur. */
const BODY = 0.35;

export interface Point {
  x: number;
  z: number;
}

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Plus petit écart entre deux angles, dans [-π, π]. */
export const angleDiff = (from: number, to: number) => Math.atan2(Math.sin(to - from), Math.cos(to - from));

function blockedByArch(x: number, z: number) {
  for (const az of ARCH_Z) {
    if (Math.abs(z - az) < ARCH.depth / 2 + BODY && Math.abs(x) > ARCH.open - BODY) return true;
  }
  return false;
}

/**
 * Déplace le visiteur de (ox, oz) vers (nx, nz) sans traverser les murs, les piliers des arches
 * ni les socles : on glisse le long des obstacles au lieu de s'y bloquer.
 */
export function collide(ox: number, oz: number, nx: number, nz: number): [number, number] {
  nx = clamp(nx, BOUNDS.minX, BOUNDS.maxX);
  nz = clamp(nz, BOUNDS.minZ, BOUNDS.maxZ);
  if (blockedByArch(nx, nz)) {
    if (!blockedByArch(nx, oz)) nz = oz;
    else if (!blockedByArch(ox, nz)) nx = ox;
    else if (blockedByArch(ox, oz)) nx = clamp(nx, -(ARCH.open - BODY - 0.01), ARCH.open - BODY - 0.01);
    else {
      nx = ox;
      nz = oz;
    }
  }
  for (const p of PEDESTALS) {
    const r = p.radius + BODY;
    let dx = nx - p.x;
    let dz = nz - p.z;
    const d = Math.hypot(dx, dz);
    if (d < r) {
      if (d < 1e-4) {
        dx = 0;
        dz = 1;
      }
      const len = d < 1e-4 ? 1 : d;
      nx = p.x + (dx / len) * r;
      nz = p.z + (dz / len) * r;
    }
  }
  return [nx, nz];
}

/** Ramène un point cliqué au sol vers un endroit où l'on peut se tenir. */
export const walkable = (x: number, z: number): Point => {
  const [wx, wz] = collide(x, z, x, z);
  return { x: wx, z: wz };
};

function closestOnSegment(a: Point, b: Point, c: Point) {
  const abx = b.x - a.x;
  const abz = b.z - a.z;
  const len2 = abx * abx + abz * abz || 1e-6;
  const t = clamp(((c.x - a.x) * abx + (c.z - a.z) * abz) / len2, 0, 1);
  const px = a.x + abx * t;
  const pz = a.z + abz * t;
  return { t, d: Math.hypot(c.x - px, c.z - pz) };
}

/**
 * Itinéraire de la visite guidée : une ligne droite, avec des détours
 * autour des socles et par le centre des arches quand c'est nécessaire.
 */
export function planRoute(a: Point, b: Point, depth = 0): Point[] {
  if (depth > 5) return [b];
  let detour: Point | null = null;
  let firstT = Infinity;

  for (const p of PEDESTALS) {
    const { t, d } = closestOnSegment(a, b, p);
    const r = p.radius + BODY + 0.25;
    if (d < r && t > 0 && t < 1 && t < firstT) {
      firstT = t;
      const along = Math.abs(b.z - a.z) > Math.abs(b.x - a.x);
      if (along) {
        const side = Math.sign((a.x + b.x) / 2 - p.x) || 1;
        detour = { x: p.x + side * (r + 1.1), z: p.z };
      } else {
        const side = Math.sign((a.z + b.z) / 2 - p.z) || 1;
        detour = { x: p.x, z: p.z + side * (r + 1.1) };
      }
    }
  }

  for (const az of ARCH_Z) {
    if ((a.z - az) * (b.z - az) >= 0) continue;
    const t = (a.z - az) / (a.z - b.z);
    const x = a.x + (b.x - a.x) * t;
    if (Math.abs(x) > ARCH.open - BODY - 0.3 && t < firstT) {
      firstT = t;
      detour = { x: clamp(x, -(ARCH.open - 1.2), ARCH.open - 1.2), z: az };
    }
  }

  if (!detour) return [b];
  return [...planRoute(a, detour, depth + 1), ...planRoute(detour, b, depth + 1)];
}
