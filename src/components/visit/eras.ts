import * as THREE from 'three';

/**
 * Les ambiances du musée au fil des années. Entre deux repères, tout se mélange en douceur :
 * lumière, brouillard, ciel de la verrière, étoiles et halos holographiques.
 */
export interface Vibe {
  year: number;
  name: string;
  mood: string;
  fog: string;
  sky: string;
  sun: string;
  sunIntensity: number;
  sunPosition: [number, number, number];
  hemiSky: string;
  hemiGround: string;
  ambient: number;
  wall: string;
  floor: string;
  /** 0 = aucun éclairage holographique, 1 = plein. */
  glow: number;
  stars: number;
}

export const VIBES: Vibe[] = [
  {
    year: 2006,
    name: 'Matin d’archives',
    mood: 'Une lumière dorée traverse la verrière. Le musée vient d’ouvrir et ses murs attendent encore leurs chefs-d’œuvre.',
    fog: '#e6d6b8',
    sky: '#f6dcae',
    sun: '#ffd28f',
    sunIntensity: 2.6,
    sunPosition: [-8, 14, -12],
    hemiSky: '#fff0d2',
    hemiGround: '#a8875a',
    ambient: 0.38,
    wall: '#efe1c8',
    floor: '#efe3cf',
    glow: 0,
    stars: 0,
  },
  {
    year: 2016,
    name: 'Grand jour',
    mood: 'Le ciel est clair, la galerie se remplit : génétique, ondes gravitationnelles, Accord de Paris.',
    fog: '#e9e5dc',
    sky: '#d9ebf8',
    sun: '#fff7ea',
    sunIntensity: 3,
    sunPosition: [4, 16, -6],
    hemiSky: '#f6f9ff',
    hemiGround: '#c2b292',
    ambient: 0.48,
    wall: '#f4efe5',
    floor: '#f3ede2',
    glow: 0,
    stars: 0,
  },
  {
    year: 2026,
    name: 'Le présent',
    mood: 'Aujourd’hui : vingt ans de réussites vérifiées. Au-delà de cette année, le musée devient une promesse.',
    fog: '#e4ddd0',
    sky: '#c9dcef',
    sun: '#ffffff',
    sunIntensity: 2.7,
    sunPosition: [8, 15, -20],
    hemiSky: '#eef3fb',
    hemiGround: '#b7a688',
    ambient: 0.44,
    wall: '#f1ebdf',
    floor: '#f0e9dc',
    glow: 0.15,
    stars: 0,
  },
  {
    year: 2036,
    name: 'Crépuscule doré',
    mood: 'Le soleil descend, des filets de lumière dorée courent au sol : les premières visions du futur s’allument.',
    fog: '#b98c72',
    sky: '#ec9f6b',
    sun: '#ffab5e',
    sunIntensity: 2,
    sunPosition: [14, 5, -30],
    hemiSky: '#ffc79a',
    hemiGround: '#4c3460',
    ambient: 0.3,
    wall: '#e2c7ab',
    floor: '#dfc8b0',
    glow: 0.7,
    stars: 0.25,
  },
  {
    year: 2046,
    name: 'Nuit étoilée',
    mood: '2046 : la verrière s’ouvre sur les étoiles et chaque œuvre rayonne. L’humanité regarde ce qu’elle a construit.',
    fog: '#0c1428',
    sky: '#0b1532',
    sun: '#9cbcf0',
    sunIntensity: 0.7,
    sunPosition: [-6, 18, -40],
    hemiSky: '#3b4f8c',
    hemiGround: '#140d24',
    ambient: 0.2,
    wall: '#2b3654',
    floor: '#27304a',
    glow: 1.2,
    stars: 1,
  },
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mixColor = (a: string, b: string, t: number) => new THREE.Color(a).lerp(new THREE.Color(b), t);

export interface VibeValues {
  fog: THREE.Color;
  sky: THREE.Color;
  sun: THREE.Color;
  sunIntensity: number;
  sunPosition: THREE.Vector3;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  ambient: number;
  wall: THREE.Color;
  floor: THREE.Color;
  glow: number;
  stars: number;
}

/** Ambiance exacte pour n'importe quelle année (interpolée entre les repères). */
export function vibeAt(year: number): VibeValues {
  const i = Math.max(0, Math.min(VIBES.length - 2, Math.floor((year - VIBES[0].year) / 10)));
  const a = VIBES[i];
  const b = VIBES[i + 1];
  const t = Math.max(0, Math.min(1, (year - a.year) / (b.year - a.year)));
  return {
    fog: mixColor(a.fog, b.fog, t),
    sky: mixColor(a.sky, b.sky, t),
    sun: mixColor(a.sun, b.sun, t),
    sunIntensity: lerp(a.sunIntensity, b.sunIntensity, t),
    sunPosition: new THREE.Vector3(...a.sunPosition).lerp(new THREE.Vector3(...b.sunPosition), t),
    hemiSky: mixColor(a.hemiSky, b.hemiSky, t),
    hemiGround: mixColor(a.hemiGround, b.hemiGround, t),
    ambient: lerp(a.ambient, b.ambient, t),
    wall: mixColor(a.wall, b.wall, t),
    floor: mixColor(a.floor, b.floor, t),
    glow: lerp(a.glow, b.glow, t),
    stars: lerp(a.stars, b.stars, t),
  };
}

/** Nom de l'ambiance la plus proche (à égale distance, on penche vers l'époque suivante). */
export function vibeLabel(year: number): Vibe {
  const i = Math.round((year - VIBES[0].year) / 10);
  return VIBES[Math.max(0, Math.min(VIBES.length - 1, i))];
}
