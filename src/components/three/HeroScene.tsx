import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Html, Sparkles, Stars } from '@react-three/drei';
import { animate } from 'framer-motion';
import * as THREE from 'three';
import { ROOMS } from '../../data/rooms';
import type { Room, RoomId } from '../../types';
import { Glow, Studio } from './Studio';
import { Gold, Marble } from './materials';
import { useInView } from './support';

export interface Pointer {
  x: number;
  y: number;
}

interface HeroSceneProps {
  /** Élément HTML qui indique où et à quelle taille placer la sphère. */
  anchor: RefObject<HTMLElement | null>;
  /** Position de la souris dans la section, de -1 à 1. */
  pointer: RefObject<Pointer>;
  dark: boolean;
  reduce: boolean;
  onSelectRoom: (id: RoomId) => void;
  onReady?: () => void;
}

const CAMERA_Z = 9;
const FOV = 35;
const OUTER_RADIUS = 2.95; // rayon apparent de la sphère armillaire (anneaux et axe compris)

/**
 * La sphère armillaire du temps : anneaux d'or, bande de marbre, axe incliné
 * et un globe de marbre au centre. Les cinq salles gravitent autour.
 * Posée exactement à l'emplacement de l'ancre HTML, elle suit la souris.
 */
export default function HeroScene(props: HeroSceneProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const visible = useInView(wrap);
  return (
    <div ref={wrap} className="absolute inset-0" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, CAMERA_Z], fov: FOV }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        frameloop={props.reduce ? 'demand' : visible ? 'always' : 'never'}
        onCreated={() => props.onReady?.()}
      >
        <Studio dark={props.dark} />
        <Suspense fallback={null}>
          <Rig {...props} />
        </Suspense>
        <Sparkles
          count={props.dark ? 80 : 55}
          scale={[16, 9, 5]}
          size={props.dark ? 2.6 : 3}
          speed={props.reduce ? 0 : 0.3}
          opacity={props.dark ? 0.9 : 0.65}
          color={props.dark ? '#e3c77f' : '#a07a28'}
        />
        {props.dark && <Stars radius={40} depth={30} count={1400} factor={3} fade speed={props.reduce ? 0 : 0.5} />}
        <Glow dark={props.dark} />
      </Canvas>
    </div>
  );
}

function Rig({ anchor, pointer, dark, reduce, onSelectRoom }: HeroSceneProps) {
  const root = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const cage = useRef<THREE.Group>(null);
  const band = useRef<THREE.Mesh>(null);
  const globe = useRef<THREE.Mesh>(null);
  const orbit = useRef<THREE.Group>(null);
  const target = useRef({ x: 0, y: 0, s: 1, ready: false });
  const { gl, size, invalidate } = useThree();

  // Convertit la position de l'ancre HTML en coordonnées 3D (caméra de référence en z = 9).
  const measure = useCallback(() => {
    const el = anchor.current;
    const c = gl.domElement.getBoundingClientRect();
    if (!el || !c.height) return;
    const a = el.getBoundingClientRect();
    const perPx = (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * CAMERA_Z) / c.height;
    const t = target.current;
    t.x = (a.left + a.width / 2 - (c.left + c.width / 2)) * perPx;
    t.y = -(a.top + a.height / 2 - (c.top + c.height / 2)) * perPx;
    // Sur petit écran, on réduit pour garder les salles en orbite dans le cadre.
    const fill = c.width < 640 ? 0.36 : 0.47;
    t.s = (Math.min(a.width, a.height) * fill * perPx) / OUTER_RADIUS;
    if (!t.ready && root.current) {
      root.current.position.set(t.x, t.y, 0);
      root.current.scale.setScalar(reduce ? t.s : t.s * 0.4);
      t.ready = true;
    }
    invalidate();
  }, [anchor, gl, invalidate, reduce]);

  useLayoutEffect(() => {
    measure();
  }, [measure, size.width, size.height]);

  useEffect(() => {
    const el = anchor.current;
    if (!el) return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [anchor, measure]);

  useFrame((state, delta) => {
    const g = root.current;
    const t = target.current;
    if (!g || !tilt.current) return;
    g.position.set(t.x, t.y, 0);
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, t.s, reduce ? 100 : 2.2, delta));
    if (!reduce) {
      if (cage.current) cage.current.rotation.y += delta * 0.12;
      if (band.current) band.current.rotation.z += delta * 0.18;
      if (globe.current) globe.current.rotation.y += delta * 0.25;
      if (orbit.current) orbit.current.rotation.y += delta * 0.14;
    }
    const p = pointer.current ?? { x: 0, y: 0 };
    const px = reduce ? 0 : p.x;
    const py = reduce ? 0 : p.y;
    tilt.current.rotation.y = THREE.MathUtils.damp(tilt.current.rotation.y, px * 0.5, 3, delta);
    tilt.current.rotation.x = THREE.MathUtils.damp(tilt.current.rotation.x, 0.25 - py * 0.3, 3, delta);
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, px * 0.45, 2, delta);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, py * 0.3, 2, delta);
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <group ref={root}>
      <group ref={tilt} rotation={[0.25, 0, 0]}>
        <group rotation={[0, 0, 0.41]}>
          {/* Cage d'anneaux d'or : méridien, colure, horizon gradué */}
          <group ref={cage}>
            <mesh>
              <torusGeometry args={[2.25, 0.07, 32, 220]} />
              <Gold emissive={dark ? 0.15 : 0} />
            </mesh>
            <mesh rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[2.25, 0.045, 24, 220]} />
              <Gold />
            </mesh>
            <group rotation={[Math.PI / 2, 0, 0]}>
              <mesh>
                <torusGeometry args={[2.25, 0.055, 24, 220]} />
                <Gold />
              </mesh>
              <Ticks radius={2.42} count={72} dark={dark} />
            </group>
          </group>
          {/* Bande de l'écliptique en marbre, bordée d'or */}
          <mesh ref={band} rotation={[Math.PI / 2 - 0.41, 0.2, 0]} scale={[1, 1, 0.22]}>
            <torusGeometry args={[1.85, 0.16, 24, 200]} />
            <Marble tint={dark ? '#e9dfc8' : '#ffffff'} repeat={3} />
          </mesh>
          {/* Axe du monde, terminé par deux perles d'or */}
          <mesh>
            <cylinderGeometry args={[0.03, 0.03, 5.9, 12]} />
            <Gold />
          </mesh>
          {[-2.95, 2.95].map((y) => (
            <mesh key={y} position={[0, y, 0]}>
              <sphereGeometry args={[0.11, 24, 24]} />
              <Gold emissive={dark ? 0.3 : 0} />
            </mesh>
          ))}
        </group>
        {/* Globe de marbre au centre */}
        <Float speed={reduce ? 0 : 1.6} rotationIntensity={0.2} floatIntensity={0.35}>
          <mesh ref={globe}>
            <sphereGeometry args={[1.02, 96, 96]} />
            <Marble tint={dark ? '#efe6d2' : '#ffffff'} />
          </mesh>
        </Float>
        <Html center zIndexRange={[5, 0]} style={{ pointerEvents: 'none' }}>
          <YearBadge reduce={reduce} />
        </Html>
        {/* Les cinq salles en orbite : survol = nom, clic = entrer */}
        <group rotation={[0.3, 0, 0.1]}>
          <group ref={orbit}>
            {ROOMS.map((room, i) => {
              const a = (i / ROOMS.length) * Math.PI * 2;
              return (
                <OrbitItem
                  key={room.id}
                  room={room}
                  dark={dark}
                  reduce={reduce}
                  position={[Math.cos(a) * 3.45, 0, Math.sin(a) * 3.45]}
                  onSelect={() => onSelectRoom(room.id)}
                />
              );
            })}
          </group>
        </group>
      </group>
    </group>
  );
}

/** Graduations de l'horizon : 72 traits, un trait long tous les six. */
function Ticks({ radius, count, dark }: { radius: number; count: number; dark: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Object3D();
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2;
      const long = i % 6 === 0;
      m.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
      m.rotation.set(0, 0, a);
      m.scale.set(long ? 0.28 : 0.13, long ? 0.035 : 0.02, 0.03);
      m.updateMatrix();
      mesh.setMatrixAt(i, m.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }, [count, radius]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]}>
      <boxGeometry />
      <meshStandardMaterial
        color={dark ? '#e3c77f' : '#8a6420'}
        metalness={0.6}
        roughness={0.3}
        emissive="#c9a24a"
        emissiveIntensity={dark ? 0.6 : 0}
      />
    </instancedMesh>
  );
}

function OrbitItem({
  room,
  dark,
  reduce,
  position,
  onSelect,
}: {
  room: Room;
  dark: boolean;
  reduce: boolean;
  position: [number, number, number];
  onSelect: () => void;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const geometry = useMemo(() => {
    switch (room.id) {
      case 'tech':
        return new THREE.OctahedronGeometry(0.34);
      case 'health':
        return new THREE.CapsuleGeometry(0.15, 0.36, 8, 24);
      case 'planet':
        return new THREE.DodecahedronGeometry(0.32);
      case 'space':
        return new THREE.TorusGeometry(0.24, 0.1, 24, 64);
      case 'society':
        return new THREE.TorusKnotGeometry(0.2, 0.07, 128, 16);
    }
  }, [room.id]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  useFrame((_, delta) => {
    const mesh = ref.current;
    if (!mesh) return;
    if (!reduce) {
      mesh.rotation.x += delta * 0.6;
      mesh.rotation.y += delta * 0.9;
    }
    mesh.scale.setScalar(THREE.MathUtils.damp(mesh.scale.x, hovered ? 1.45 : 1, 8, delta));
  });

  return (
    <group position={position}>
      <mesh
        ref={ref}
        geometry={geometry}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
        }}
        onPointerOut={() => setHovered(false)}
        onClick={(e) => {
          e.stopPropagation();
          onSelect();
        }}
      >
        <meshPhysicalMaterial
          color={room.accent}
          roughness={0.18}
          metalness={0.25}
          clearcoat={1}
          sheen={1}
          sheenColor="#f1dc9e"
          emissive={room.accent}
          emissiveIntensity={dark ? (hovered ? 0.9 : 0.35) : hovered ? 0.3 : 0.04}
        />
      </mesh>
      {hovered && (
        <Html center position={[0, 0.62, 0]} zIndexRange={[20, 10]} style={{ pointerEvents: 'none' }}>
          <span className="glass caps block rounded-full px-3.5 py-1.5 text-[0.68rem] tracking-[0.18em] whitespace-nowrap text-ink shadow-card" lang="en">
            Salle {room.numeral} · {room.name}
          </span>
        </Html>
      )}
    </group>
  );
}

/** L'année gravée au centre : 2026 → 2046 à l'ouverture. */
function YearBadge({ reduce }: { reduce: boolean }) {
  const [year, setYear] = useState(reduce ? 2046 : 2026);
  useEffect(() => {
    if (reduce) {
      setYear(2046);
      return;
    }
    const controls = animate(2026, 2046, {
      duration: 2.4,
      delay: 0.8,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setYear(Math.round(v)),
    });
    return () => controls.stop();
  }, [reduce]);
  return (
    <div className="flex flex-col items-center text-center select-none">
      <span className="caps text-[0.6rem] tracking-[0.35em] text-[#7d5a12]">Anno</span>
      <span className="font-display text-[clamp(2rem,4.8vw,3.4rem)] leading-none font-bold tabular-nums text-[#0f1b2d] [text-shadow:0_0_14px_rgb(255_250_235/0.95)]">
        {year}
      </span>
      <span className="mt-1 text-[0.8rem] font-medium whitespace-nowrap text-[#3d3628] italic [text-shadow:0_0_10px_rgb(255_250_235/0.95)]">
        {year === 2046 ? 'vous êtes arrivés' : 'saut temporel'}
      </span>
    </div>
  );
}
