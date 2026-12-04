import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ROOMS } from '../../data/rooms';
import { HALL, sectionStart } from './layout';
import { live, liveYear } from './liveVibe';
import type { Materials } from './MuseumScene';

/**
 * Décors qui racontent le temps qui passe :
 * - jusqu'aux années 2020, des cordons de velours tiennent le public à distance des œuvres ;
 * - ils s'enfoncent dans le sol pendant que, des années 2030 à 2046, des jardinières poussent
 *   le long des murs (et leurs feuillages luisent doucement la nuit).
 */
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

const POST_X = HALL.halfWidth - 1.25;
const PLANT_X = HALL.halfWidth - 0.95;

/** Poteaux tous les 3,2 m le long des murs, dans chaque salle. */
const POSTS = ROOMS.flatMap((_, i) =>
  Array.from({ length: 6 }, (_, k) => sectionStart(i) - 0.8 - k * HALL.spacing).flatMap((z) => [
    [-POST_X, z],
    [POST_X, z],
  ]),
) as [number, number][];

/** Un cordon entre deux poteaux voisins de la même salle. */
const ROPES = ROOMS.flatMap((_, i) =>
  Array.from({ length: 5 }, (_, k) => sectionStart(i) - 0.8 - k * HALL.spacing).flatMap((z) => [
    [-POST_X, z],
    [POST_X, z],
  ]),
) as [number, number][];

/** Jardinières devant les pilastres (hors extrémités des salles). */
const PLANTS = ROOMS.flatMap((_, i) =>
  [1, 2, 3, 4].map((k) => sectionStart(i) - 0.8 - k * HALL.spacing).flatMap((z, j) => [
    [-PLANT_X, z, j],
    [PLANT_X, z, j + 1],
  ]),
) as [number, number, number][];

function postGeometry() {
  const base = new THREE.CylinderGeometry(0.15, 0.17, 0.035, 24).translate(0, 0.0175, 0);
  const shaft = new THREE.CylinderGeometry(0.03, 0.04, 0.9, 12).translate(0, 0.48, 0);
  const top = new THREE.SphereGeometry(0.06, 16, 12).translate(0, 0.95, 0);
  const g = mergeGeometries([base, shaft, top])!;
  [base, shaft, top].forEach((x) => x.dispose());
  return g;
}

function ropeGeometry() {
  const pts = Array.from({ length: 13 }, (_, i) => {
    const t = i / 12;
    return new THREE.Vector3(0, 0.9 - Math.sin(t * Math.PI) * 0.16, -t * HALL.spacing);
  });
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 32, 0.022, 8, false);
}

function potGeometry() {
  const pot = new THREE.CylinderGeometry(0.3, 0.22, 0.5, 24).translate(0, 0.25, 0);
  const g = mergeGeometries([pot])!;
  pot.dispose();
  return g;
}

function rimGeometry() {
  return new THREE.TorusGeometry(0.3, 0.025, 8, 32).rotateX(Math.PI / 2).translate(0, 0.5, 0);
}

function foliageGeometry() {
  const parts = [
    new THREE.IcosahedronGeometry(0.4, 1).translate(0, 0.86, 0),
    new THREE.IcosahedronGeometry(0.3, 1).translate(0.16, 1.22, 0.06),
    new THREE.IcosahedronGeometry(0.26, 1).translate(-0.14, 1.12, -0.12),
    new THREE.IcosahedronGeometry(0.2, 0).translate(0.02, 1.45, -0.02),
  ];
  const g = mergeGeometries(parts)!;
  parts.forEach((x) => x.dispose());
  g.computeVertexNormals();
  return g;
}

export function EraDecor({ mats }: { mats: Materials }) {
  const geo = useMemo(
    () => ({ post: postGeometry(), rope: ropeGeometry(), pot: potGeometry(), rim: rimGeometry(), foliage: foliageGeometry() }),
    [],
  );
  const velvet = useMemo(() => new THREE.MeshStandardMaterial({ color: '#7c2a3a', roughness: 0.85 }), []);
  const leaves = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#4e8a5c',
        roughness: 0.75,
        flatShading: true,
        emissive: new THREE.Color('#3fbf8f'),
        emissiveIntensity: 0,
      }),
    [],
  );
  useEffect(
    () => () => {
      Object.values(geo).forEach((g) => g.dispose());
      velvet.dispose();
      leaves.dispose();
    },
    [geo, velvet, leaves],
  );

  const posts = useRef<THREE.InstancedMesh>(null);
  const ropes = useRef<THREE.InstancedMesh>(null);
  const pots = useRef<THREE.InstancedMesh>(null);
  const rims = useRef<THREE.InstancedMesh>(null);
  const foliage = useRef<THREE.InstancedMesh>(null);
  const applied = useRef({ rope: -1, plant: -1 });

  useFrame(() => {
    const y = liveYear.value;
    const rope = 1 - smooth(2021, 2031, y); // 1 = cordons visibles
    const plant = smooth(2028, 2039, y); // 1 = jardinières adultes
    leaves.emissiveIntensity = live.stars * 0.35;
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const v = new THREE.Vector3();
    const sc = new THREE.Vector3();

    if (Math.abs(rope - applied.current.rope) > 0.002) {
      applied.current.rope = rope;
      const sink = -(1 - rope) * 1.12;
      POSTS.forEach(([x, z], i) => posts.current?.setMatrixAt(i, m.makeTranslation(x, sink, z)));
      ROPES.forEach(([x, z], i) => ropes.current?.setMatrixAt(i, m.makeTranslation(x, sink, z)));
      for (const mesh of [posts.current, ropes.current]) {
        if (!mesh) continue;
        mesh.instanceMatrix.needsUpdate = true;
        mesh.visible = rope > 0.01;
      }
    }

    if (Math.abs(plant - applied.current.plant) > 0.002) {
      applied.current.plant = plant;
      PLANTS.forEach(([x, z, j], i) => {
        const s = Math.max(0.0001, plant);
        sc.set(s, s, s);
        v.set(x, 0, z);
        // Chaque jardinière est tournée différemment, pour éviter l'effet « copié-collé ».
        q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), j * 1.7 + i * 0.9);
        m.compose(v, q, sc);
        pots.current?.setMatrixAt(i, m);
        rims.current?.setMatrixAt(i, m);
        const leaf = Math.max(0.0001, smooth(0.25, 1, plant));
        sc.set(leaf, leaf, leaf);
        m.compose(v, q, sc);
        foliage.current?.setMatrixAt(i, m);
      });
      for (const mesh of [pots.current, rims.current, foliage.current]) {
        if (!mesh) continue;
        mesh.instanceMatrix.needsUpdate = true;
        mesh.visible = plant > 0.01;
      }
    }
  });

  return (
    <group>
      <instancedMesh ref={posts} args={[undefined, undefined, POSTS.length]} geometry={geo.post} material={mats.gold} frustumCulled={false} />
      <instancedMesh ref={ropes} args={[undefined, undefined, ROPES.length]} geometry={geo.rope} material={velvet} frustumCulled={false} />
      <instancedMesh ref={pots} args={[undefined, undefined, PLANTS.length]} geometry={geo.pot} material={mats.marble} frustumCulled={false} />
      <instancedMesh ref={rims} args={[undefined, undefined, PLANTS.length]} geometry={geo.rim} material={mats.gold} frustumCulled={false} />
      <instancedMesh ref={foliage} args={[undefined, undefined, PLANTS.length]} geometry={geo.foliage} material={leaves} frustumCulled={false} />
    </group>
  );
}
