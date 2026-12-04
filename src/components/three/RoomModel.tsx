import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshDistortMaterial } from '@react-three/drei';
import * as THREE from 'three';
import type { Room } from '../../types';
import { Gold, Marble, goldLine } from './materials';

export interface ModelProps {
  room: Room;
  dark: boolean;
  reduce: boolean;
}

/** Les filets fins sont dorés, comme sur le logo. */
const lineColor = (_room: Room, dark: boolean) => goldLine(dark);

/** Un objet 3D symbolique par salle : processeur, ADN, planète vivante, planète à anneaux, réseau humain. */
export function RoomModel(props: ModelProps) {
  switch (props.room.id) {
    case 'tech':
      return <TechModel {...props} />;
    case 'health':
      return <DnaModel {...props} />;
    case 'planet':
      return <PlanetModel {...props} />;
    case 'space':
      return <RingedModel {...props} />;
    case 'society':
      return <NetworkModel {...props} />;
  }
}

function useSpin(speed: number, reduce: boolean) {
  const ref = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!reduce && ref.current) ref.current.rotation.y += delta * speed;
  });
  return ref;
}

function TechModel({ room, dark, reduce }: ModelProps) {
  const spin = useSpin(0.35, reduce);
  const satellites = useRef<THREE.Group>(null);
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(1.12, 1)), []);
  useFrame((_, delta) => {
    if (!reduce && satellites.current) satellites.current.rotation.z += delta * 0.8;
  });
  return (
    <group ref={spin}>
      <mesh>
        <icosahedronGeometry args={[0.7, 0]} />
        <meshPhysicalMaterial
          color={room.accent}
          metalness={0.55}
          roughness={0.12}
          flatShading
          clearcoat={1}
          sheen={1}
          sheenColor="#f1dc9e"
          emissive={room.accent}
          emissiveIntensity={dark ? 0.3 : 0.04}
        />
      </mesh>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={lineColor(room, dark)} transparent opacity={0.85} />
      </lineSegments>
      <group ref={satellites} rotation={[0.9, 0, 0]}>
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2;
          return (
            <mesh key={i} position={[Math.cos(a) * 1.4, Math.sin(a) * 1.4, 0]}>
              <boxGeometry args={[0.18, 0.18, 0.18]} />
              <Gold emissive={dark ? 0.3 : 0} />
            </mesh>
          );
        })}
      </group>
    </group>
  );
}

function DnaModel({ room, dark, reduce }: ModelProps) {
  const spin = useSpin(0.6, reduce);
  const { strandA, strandB, rungs } = useMemo(() => {
    const turns = 2.2;
    const height = 2.6;
    const radius = 0.62;
    const point = (t: number, phase: number) => {
      const a = t * Math.PI * 2 * turns + phase;
      return new THREE.Vector3(Math.cos(a) * radius, (t - 0.5) * height, Math.sin(a) * radius);
    };
    const curve = (phase: number) =>
      new THREE.CatmullRomCurve3(Array.from({ length: 80 }, (_, i) => point(i / 79, phase)));
    const steps = 16;
    const list = Array.from({ length: steps }, (_, i) => {
      const t = (i + 0.5) / steps;
      return { a: point(t, 0), b: point(t, Math.PI) };
    });
    return {
      strandA: new THREE.TubeGeometry(curve(0), 220, 0.055, 12, false),
      strandB: new THREE.TubeGeometry(curve(Math.PI), 220, 0.055, 12, false),
      rungs: list,
    };
  }, []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  return (
    <group ref={spin} rotation={[0, 0, 0.25]}>
      <mesh geometry={strandA}>
        <meshPhysicalMaterial color={room.accent} roughness={0.15} clearcoat={1} emissive={room.accent} emissiveIntensity={dark ? 0.6 : 0.06} />
      </mesh>
      <mesh geometry={strandB}>
        <Gold emissive={dark ? 0.2 : 0} />
      </mesh>
      {rungs.map(({ a, b }, i) => {
        const mid = a.clone().add(b).multiplyScalar(0.5);
        const dir = b.clone().sub(a);
        const quat = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize());
        return (
          <group key={i}>
            <mesh position={mid} quaternion={quat}>
              <cylinderGeometry args={[0.025, 0.025, dir.length(), 10]} />
              <meshStandardMaterial color={i % 2 ? room.accent : '#efe6d2'} roughness={0.4} />
            </mesh>
            <mesh position={a}>
              <sphereGeometry args={[0.085, 20, 20]} />
              <Marble />
            </mesh>
            <mesh position={b}>
              <sphereGeometry args={[0.085, 20, 20]} />
              <Gold />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

function PlanetModel({ room, dark, reduce }: ModelProps) {
  const spin = useSpin(0.25, reduce);
  return (
    <group ref={spin}>
      <mesh>
        <sphereGeometry args={[0.85, 96, 96]} />
        <MeshDistortMaterial
          color={room.accent}
          distort={0.22}
          speed={reduce ? 0 : 1.6}
          roughness={0.25}
          metalness={0.05}
          clearcoat={1}
          emissive={dark ? '#0b5a3a' : '#000000'}
          emissiveIntensity={dark ? 0.5 : 0}
        />
      </mesh>
      <mesh>
        <sphereGeometry args={[1.08, 24, 16]} />
        <meshBasicMaterial color={lineColor(room, dark)} wireframe transparent opacity={dark ? 0.22 : 0.3} />
      </mesh>
      <mesh rotation={[1.2, 0.2, 0]}>
        <torusGeometry args={[1.32, 0.025, 12, 160]} />
        <Gold emissive={dark ? 0.2 : 0} />
      </mesh>
    </group>
  );
}

function RingedModel({ room, dark, reduce }: ModelProps) {
  const spin = useSpin(0.2, reduce);
  const moon = useRef<THREE.Group>(null);
  useFrame((_, delta) => {
    if (!reduce && moon.current) moon.current.rotation.y += delta * 0.9;
  });
  return (
    <group ref={spin}>
      <mesh>
        <sphereGeometry args={[0.68, 64, 64]} />
        <meshPhysicalMaterial color={room.accent2} roughness={0.35} clearcoat={0.8} sheen={1} sheenColor={room.accent} emissive={room.accent2} emissiveIntensity={dark ? 0.25 : 0} />
      </mesh>
      <mesh rotation={[-1.2, 0.25, 0]}>
        <ringGeometry args={[0.92, 1.42, 128]} />
        <meshPhysicalMaterial color="#d4af37" metalness={0.9} roughness={0.3} side={THREE.DoubleSide} transparent opacity={0.92} />
      </mesh>
      <group ref={moon} rotation={[0.3, 0, 0.2]}>
        <mesh position={[1.75, 0, 0]}>
          <sphereGeometry args={[0.15, 32, 32]} />
          <Marble />
        </mesh>
      </group>
    </group>
  );
}

function NetworkModel({ room, dark, reduce }: ModelProps) {
  const spin = useSpin(0.3, reduce);
  const { nodes, lines } = useMemo(() => {
    const n = 18;
    const pts = Array.from({ length: n }, (_, i) => {
      const y = 1 - (i / (n - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const phi = i * Math.PI * (3 - Math.sqrt(5));
      return new THREE.Vector3(Math.cos(phi) * r, y, Math.sin(phi) * r).multiplyScalar(1.05);
    });
    const seg: number[] = [];
    pts.forEach((a, i) =>
      pts.slice(i + 1).forEach((b) => {
        if (a.distanceTo(b) < 0.95) seg.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }),
    );
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(seg, 3));
    return { nodes: pts, lines: geo };
  }, []);
  return (
    <group ref={spin}>
      <lineSegments geometry={lines}>
        <lineBasicMaterial color={lineColor(room, dark)} transparent opacity={0.6} />
      </lineSegments>
      {nodes.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[i % 4 === 0 ? 0.11 : 0.075, 20, 20]} />
          {i % 3 === 0 ? (
            <Gold emissive={dark ? 0.25 : 0} />
          ) : (
            <meshPhysicalMaterial color={room.accent} roughness={0.2} clearcoat={1} emissive={room.accent} emissiveIntensity={dark ? 0.5 : 0.04} />
          )}
        </mesh>
      ))}
      <mesh>
        <sphereGeometry args={[0.32, 48, 48]} />
        <Marble />
      </mesh>
    </group>
  );
}
