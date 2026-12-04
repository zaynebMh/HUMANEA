import { Suspense, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, Float, OrbitControls, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import type { Room } from '../../types';
import { RoomModel } from './RoomModel';
import { Glow, Studio } from './Studio';
import { Gold, Marble } from './materials';
import { useInView } from './support';

interface RoomSceneProps {
  room: Room;
  dark: boolean;
  reduce: boolean;
  /** hero : l'objet flotte et suit la souris. vitrine : socle, cage de verre, rotation au glisser. */
  variant: 'hero' | 'vitrine';
}

export default function RoomScene({ room, dark, reduce, variant }: RoomSceneProps) {
  const wrap = useRef<HTMLDivElement>(null);
  const visible = useInView(wrap);
  const vitrine = variant === 'vitrine';
  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: vitrine ? [0, 1.1, 7.2] : [0, 0.2, 5.2], fov: 35 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        frameloop={reduce ? 'demand' : visible ? 'always' : 'never'}
        className={vitrine ? 'cursor-grab active:cursor-grabbing' : undefined}
      >
        <Studio dark={dark} />
        <Suspense fallback={null}>
        <group position={[0, vitrine ? 0.2 : 0, 0]}>
          <Float speed={reduce ? 0 : 2} rotationIntensity={0.35} floatIntensity={vitrine ? 0.35 : 0.8}>
            {vitrine ? (
              <group scale={0.9}>
                <RoomModel room={room} dark={dark} reduce={reduce} />
              </group>
            ) : (
              <PointerTilt reduce={reduce}>
                <RoomModel room={room} dark={dark} reduce={reduce} />
              </PointerTilt>
            )}
          </Float>
        </group>
        {vitrine && <Showcase room={room} dark={dark} />}
        </Suspense>
        <Sparkles
          count={40}
          scale={vitrine ? [2.4, 2.4, 2.4] : [6, 4, 3]}
          position={[0, vitrine ? 0.2 : 0, 0]}
          size={dark ? 2.4 : 3}
          speed={reduce ? 0 : 0.4}
          color={dark ? '#e3c77f' : '#a07a28'}
          opacity={dark ? 0.9 : 0.7}
        />
        {vitrine && (
          <OrbitControls
            target={[0, -0.45, 0]}
            enableZoom={false}
            enablePan={false}
            autoRotate={!reduce}
            autoRotateSpeed={1.1}
            minPolarAngle={Math.PI / 3.2}
            maxPolarAngle={Math.PI / 1.95}
          />
        )}
        <Glow dark={dark} />
      </Canvas>
    </div>
  );
}

/** Incline l'objet selon la position de la souris sur la scène. */
function PointerTilt({ reduce, children }: { reduce: boolean; children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state, delta) => {
    if (!ref.current || reduce) return;
    ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, state.pointer.x * 0.6, 3, delta);
    ref.current.rotation.x = THREE.MathUtils.damp(ref.current.rotation.x, -state.pointer.y * 0.4, 3, delta);
  });
  return <group ref={ref}>{children}</group>;
}

/** Le socle du musée : colonne cannelée en marbre, chapiteau, filet d'or et faisceau de lumière. */
function Showcase({ room, dark }: { room: Room; dark: boolean }) {
  return (
    <group>
      <group position={[0, -1.62, 0]}>
        {/* base */}
        <mesh position={[0, -0.32, 0]}>
          <cylinderGeometry args={[1.45, 1.5, 0.16, 64]} />
          <Marble />
        </mesh>
        {/* fût cannelé : 24 facettes donnent les cannelures */}
        <mesh>
          <cylinderGeometry args={[1.12, 1.18, 0.5, 24]} />
          <meshPhysicalMaterial color={dark ? '#e9dfc8' : '#f7f1e6'} roughness={0.35} clearcoat={0.6} flatShading />
        </mesh>
        {/* chapiteau */}
        <mesh position={[0, 0.31, 0]}>
          <cylinderGeometry args={[1.38, 1.25, 0.14, 64]} />
          <Marble />
        </mesh>
        <mesh position={[0, 0.385, 0]}>
          <torusGeometry args={[1.25, 0.03, 12, 128]} />
          <Gold />
        </mesh>
        {/* faisceau de lumière qui monte du socle */}
        <mesh position={[0, 1.55, 0]}>
          <cylinderGeometry args={[1.0, 1.15, 2.3, 64, 1, true]} />
          <meshBasicMaterial
            color={dark ? '#f1dc9e' : room.accent}
            transparent
            opacity={dark ? 0.07 : 0.05}
            side={THREE.DoubleSide}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      </group>
      <ContactShadows position={[0, -2.03, 0]} opacity={dark ? 0.65 : 0.4} scale={7} blur={2.6} far={3} />
    </group>
  );
}
