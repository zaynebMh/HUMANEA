import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Environment, Lightformer, MeshReflectorMaterial, PerformanceMonitor, Sparkles, useTexture } from '@react-three/drei';
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing';
import { ToneMappingMode, type BloomEffect } from 'postprocessing';
import * as THREE from 'three';
import marbleUrl from '../../assets/marble-texture.jpg';
import logoUrl from '../../assets/humanea-logo.webp';
import { RoomModel } from '../three/RoomModel';
import { vibeAt, vibeLabel } from './eras';
import { EraDecor } from './EraDecor';
import { live, liveYear } from './liveVibe';
import { CARTEL, END_WALL_Z, FRAME, HALL, PEDESTALS, PILASTERS, SLOTS, sectionCenter, type Slot } from './layout';
import { photo, ROOM_ART } from '../../data/photos';
import { ROOMS } from '../../data/rooms';
import { ARCH, ARCH_Z, walkable } from './navigation';
import { Rig } from './Rig';
import { medallionTexture, veiledCartelTexture, yearPlaqueTexture } from './textures';
import { useGalleryTextures, type GalleryTextures } from './useGalleryTextures';
import { useVisitStore } from './useVisitStore';

export type Quality = 'high' | 'low';

const W = HALL.halfWidth;
const H = HALL.height;
const SKY_HALF = 2.8; // demi-largeur de la verrière
const SKY_Y = H + 2;
const FRONT = HALL.entranceZ;
const LEN = FRONT - END_WALL_Z;
const MID = (FRONT + END_WALL_Z) / 2;


/** Objets mis à jour à chaque image par le pilote d'ambiance. */
interface Registry {
  floor: THREE.MeshStandardMaterial | null;
  bloom: BloomEffect | null;
  hemi: THREE.HemisphereLight | null;
  sun: THREE.DirectionalLight | null;
  ambient: THREE.AmbientLight | null;
}

function createMaterials(marble: THREE.Texture) {
  const marbleBox = marble.clone();
  marbleBox.needsUpdate = true;
  const marbleArch = marble.clone();
  marbleArch.wrapS = marbleArch.wrapT = THREE.RepeatWrapping;
  marbleArch.repeat.set(0.16, 0.16);
  marbleArch.needsUpdate = true;
  const additive = {
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  } as const;
  return {
    textures: [marbleBox, marbleArch],
    wall: new THREE.MeshStandardMaterial({ roughness: 0.94, color: '#efe1c8' }),
    ceiling: new THREE.MeshStandardMaterial({ roughness: 1, color: '#f3ead9' }),
    marble: new THREE.MeshStandardMaterial({ map: marbleBox, roughness: 0.34, envMapIntensity: 0.7 }),
    marbleArch: new THREE.MeshStandardMaterial({ map: marbleArch, roughness: 0.38, envMapIntensity: 0.6 }),
    dado: new THREE.MeshStandardMaterial({ map: marbleBox, color: '#c9b693', roughness: 0.3, envMapIntensity: 0.7 }),
    gold: new THREE.MeshStandardMaterial({ color: '#d4af37', metalness: 1, roughness: 0.28, envMapIntensity: 1.4 }),
    goldHolo: new THREE.MeshStandardMaterial({
      color: '#d4af37',
      metalness: 1,
      roughness: 0.3,
      envMapIntensity: 1.3,
      emissive: new THREE.Color('#7f6bff'),
      emissiveIntensity: 0,
    }),
    inlay: new THREE.MeshStandardMaterial({
      color: '#a98337',
      metalness: 0.7,
      roughness: 0.35,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    }),
    navy: new THREE.MeshStandardMaterial({ color: '#0f1b2d', roughness: 0.45, metalness: 0.2 }),
    ivory: new THREE.MeshStandardMaterial({ color: '#fbf6ea', roughness: 0.7 }),
    sky: new THREE.MeshBasicMaterial({ color: '#d9ebf8', fog: false, depthWrite: false }),
    strip: new THREE.MeshBasicMaterial({ color: '#f1c75e', opacity: 0, ...additive }),
    holo: new THREE.MeshBasicMaterial({ color: '#8fa8ff', opacity: 0, side: THREE.DoubleSide, ...additive }),
    beam: new THREE.MeshBasicMaterial({
      color: '#fff1d0',
      opacity: 0.12,
      side: THREE.DoubleSide,
      fog: false,
      ...additive,
    }),
    pool: new THREE.MeshBasicMaterial({ color: '#fff1d0', opacity: 0.2, ...additive }),
    lamp: new THREE.MeshBasicMaterial({ color: '#fff1d0', toneMapped: false }),
  };
}
export type Materials = ReturnType<typeof createMaterials>;

/** Géométries partagées par toutes les œuvres. */
const GEO = {
  frame: new THREE.BoxGeometry(FRAME.width + 0.28, FRAME.height + 0.28, 0.1),
  canvas: new THREE.PlaneGeometry(FRAME.width, FRAME.height),
  halo: new THREE.PlaneGeometry(FRAME.width + 1.6, FRAME.height + 1.6),
  cartel: new THREE.PlaneGeometry(CARTEL.width, CARTEL.height),
  cartelBack: new THREE.BoxGeometry(CARTEL.width + 0.05, CARTEL.height + 0.05, 0.02),
  lampBar: new THREE.BoxGeometry(1.3, 0.06, 0.09),
  lampArm: new THREE.BoxGeometry(0.035, 0.035, 0.3),
  lampGlow: new THREE.PlaneGeometry(1.2, 0.035),
};

/* -------------------------------------------------------------------------- */

interface SceneProps {
  quality: Quality;
  reduce: boolean;
  /** Appelé si l'ordinateur peine : on bascule alors en qualité économe. */
  onDecline?: () => void;
}

export default function MuseumScene({ quality, reduce, onDecline }: SceneProps) {
  const high = quality === 'high';
  return (
    <Canvas
      dpr={high ? [1, 1.6] : [1, 1.2]}
      gl={{ antialias: !high, powerPreference: 'high-performance' }}
      camera={{ fov: 56, near: 0.08, far: 140, position: [0, HALL.eye, 5.2] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1;
      }}
    >
      {onDecline && high && <PerformanceMonitor onDecline={onDecline} flipflops={1} />}
      <Suspense fallback={null}>
        <World high={high} reduce={reduce} />
      </Suspense>
    </Canvas>
  );
}

function World({ high, reduce }: { high: boolean; reduce: boolean }) {
  const year = useVisitStore((s) => s.year);
  const tex = useGalleryTextures();
  const marble = useTexture(marbleUrl);
  marble.colorSpace = THREE.SRGBColorSpace;
  marble.wrapS = marble.wrapT = THREE.RepeatWrapping;
  const mats = useMemo(() => createMaterials(marble), [marble]);
  useEffect(() => {
    // Les puits de lumière et leurs flaques attendent leurs dégradés.
    mats.beam.alphaMap = tex?.beam ?? null;
    mats.pool.map = tex?.halo ?? null;
    mats.beam.visible = mats.pool.visible = Boolean(tex);
    mats.beam.needsUpdate = mats.pool.needsUpdate = true;
  }, [mats, tex]);
  const reg = useMemo<Registry>(() => ({ floor: null, bloom: null, hemi: null, sun: null, ambient: null }), []);
  const veiledCartel = useMemo(() => (tex ? veiledCartelTexture(year) : null), [tex, year]);
  const dark = year >= 2034;

  useLayoutEffect(() => {
    Object.assign(live, vibeAt(useVisitStore.getState().year));
    liveYear.value = useVisitStore.getState().year;
  }, []);

  useEffect(
    () => () => {
      Object.values(mats).forEach((m) => {
        if (m instanceof THREE.Material) m.dispose();
      });
      mats.textures.forEach((t) => t.dispose());
    },
    [mats],
  );
  useEffect(() => () => veiledCartel?.dispose(), [veiledCartel]);

  useEffect(() => {
    useVisitStore.getState().setReady(Boolean(tex));
    return () => {
      useVisitStore.getState().setReady(false);
      document.body.style.cursor = '';
    };
  }, [tex]);

  return (
    <>
      <VibeDriver reg={reg} mats={mats} reduce={reduce} />
      <hemisphereLight ref={(l) => void (reg.hemi = l)} />
      <ambientLight ref={(l) => void (reg.ambient = l)} />
      <directionalLight ref={(l) => void (reg.sun = l)} />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={['#efe4d2']} />
        <Lightformer form="rect" intensity={2.6} color="#fff1d0" position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[4, 40, 1]} />
        <Lightformer form="rect" intensity={1.6} color="#f1dc9e" position={[-6, 2, 0]} rotation-y={Math.PI / 2} scale={[30, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} color="#ffffff" position={[6, 2, 0]} rotation-y={-Math.PI / 2} scale={[30, 3, 1]} />
        <Lightformer form="ring" intensity={1.4} color="#9cbcf0" position={[0, -3, -4]} scale={3} />
      </Environment>

      <Floor high={high} mats={mats} reg={reg} marble={marble} />
      <Architecture mats={mats} tex={tex} />
      <EndWall mats={mats} year={year} />
      <Vestibule mats={mats} year={year} />

      {SLOTS.map((slot) => (
        <Artwork
          key={slot.exhibit.id}
          slot={slot}
          mats={mats}
          tex={tex}
          veiledCartel={veiledCartel}
          visible={slot.exhibit.year <= year}
          isNew={slot.exhibit.year === year}
          reduce={reduce}
        />
      ))}

      {PEDESTALS.map((p) => (
        <Pedestal key={p.room.id} index={p.index} mats={mats} dark={dark} reduce={reduce} high={high} />
      ))}

      {high && (
        <Suspense fallback={null}>
          <Masterpieces mats={mats} />
        </Suspense>
      )}

      <EraDecor mats={mats} />
      <StarDome />
      <Sparkles
        count={high ? 320 : 140}
        scale={[W * 1.8, 6.5, LEN - 6]}
        position={[0, 3.4, MID]}
        size={dark ? 3.2 : 2.6}
        speed={reduce ? 0 : 0.25}
        opacity={dark ? 0.9 : 0.55}
        color={dark ? '#9cbcf0' : '#f1dc9e'}
        noise={1.2}
      />

      <Rig reduce={reduce} />
      <AdaptiveFov />
      {high && <Effects reg={reg} />}
    </>
  );
}

/** Sur un écran en hauteur (téléphone), on élargit le champ de vision pour voir les deux murs. */
function AdaptiveFov() {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const { width, height } = useThree((s) => s.size);
  useLayoutEffect(() => {
    const aspect = width / Math.max(1, height);
    camera.fov = aspect < 0.8 ? 82 : aspect < 1.3 ? 68 : 56;
    camera.updateProjectionMatrix();
  }, [camera, width, height]);
  return null;
}

/* -------------------------------------------------------------------------- */
/* Ambiance : lumière, brouillard, couleurs des murs, halos, au fil des années */

function VibeDriver({ reg, mats, reduce }: { reg: Registry; mats: Materials; reduce: boolean }) {
  const { scene } = useThree();
  const year = useVisitStore((s) => s.year);
  const target = useMemo(() => vibeAt(year), [year]);

  useLayoutEffect(() => {
    scene.fog = new THREE.Fog(live.fog.clone(), 14, 115);
    scene.background = live.fog.clone();
    return () => {
      scene.fog = null;
      scene.background = null;
    };
  }, [scene]);

  useFrame((_, dt) => {
    const k = reduce ? 1 : 1 - Math.exp(-Math.min(dt, 0.1) * 1.8);
    live.fog.lerp(target.fog, k);
    live.sky.lerp(target.sky, k);
    live.sun.lerp(target.sun, k);
    live.hemiSky.lerp(target.hemiSky, k);
    live.hemiGround.lerp(target.hemiGround, k);
    live.wall.lerp(target.wall, k);
    live.floor.lerp(target.floor, k);
    live.sunPosition.lerp(target.sunPosition, k);
    live.sunIntensity += (target.sunIntensity - live.sunIntensity) * k;
    live.ambient += (target.ambient - live.ambient) * k;
    live.glow += (target.glow - live.glow) * k;
    live.stars += (target.stars - live.stars) * k;

    const fog = scene.fog as THREE.Fog | null;
    if (fog) {
      fog.color.copy(live.fog);
      fog.far = 115 - live.stars * 40;
    }
    // La nuit, les reflets de l'environnement baissent : le marbre ne brille plus comme en plein jour.
    scene.environmentIntensity = 0.85 - live.stars * 0.5;
    liveYear.value += (year - liveYear.value) * k;
    if (scene.background instanceof THREE.Color) scene.background.copy(live.fog);
    if (reg.hemi) {
      reg.hemi.color.copy(live.hemiSky);
      reg.hemi.groundColor.copy(live.hemiGround);
      reg.hemi.intensity = live.ambient * 2.4;
    }
    if (reg.ambient) reg.ambient.intensity = live.ambient * 0.9;
    if (reg.sun) {
      reg.sun.color.copy(live.sun);
      reg.sun.intensity = live.sunIntensity * 0.75;
      reg.sun.position.copy(live.sunPosition);
    }
    mats.wall.color.copy(live.wall);
    mats.ceiling.color.copy(live.wall).offsetHSL(0, -0.02, 0.03);
    if (reg.floor) reg.floor.color.copy(live.floor);
    mats.sky.color.copy(live.sky);
    const day = 1 - live.stars;
    mats.strip.opacity = Math.min(1, live.glow * 0.85);
    mats.holo.opacity = Math.min(1, live.glow * 0.75);
    mats.goldHolo.emissiveIntensity = live.glow * 0.5;
    mats.beam.color.copy(live.sun).lerp(new THREE.Color('#8fa8ff'), live.stars);
    mats.beam.opacity = 0.05 + day * 0.07 + live.glow * 0.04;
    mats.pool.color.copy(mats.beam.color);
    mats.pool.opacity = 0.12 + day * 0.12 + live.glow * 0.1;
    mats.lamp.color.setRGB(1, 0.94, 0.82).multiplyScalar(1 + live.glow * 1.6);
    if (reg.bloom) reg.bloom.intensity = 0.18 + live.glow * 0.75;
  });
  return null;
}

function Effects({ reg }: { reg: Registry }) {
  return (
    <EffectComposer multisampling={4}>
      <Bloom
        ref={(b: BloomEffect | null) => void (reg.bloom = b)}
        mipmapBlur
        luminanceThreshold={0.92}
        luminanceSmoothing={0.25}
        intensity={0.4}
        radius={0.75}
      />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.32} darkness={0.48} />
    </EffectComposer>
  );
}

/* -------------------------------------------------------------------------- */
/* Sol : marbre poli (miroir flou en haute qualité), clic pour s'y rendre       */

function Floor({ high, mats, reg, marble }: { high: boolean; mats: Materials; reg: Registry; marble: THREE.Texture }) {
  const ring = useRef<THREE.Mesh>(null);
  const floorTex = useMemo(() => {
    const t = marble.clone();
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2.2, (2.2 * LEN) / (W * 2));
    t.needsUpdate = true;
    return t;
  }, [marble]);
  useEffect(() => () => floorTex.dispose(), [floorTex]);

  const onClick = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 4) return;
    e.stopPropagation();
    const p = walkable(e.point.x, e.point.z);
    useVisitStore.getState().goTo({ x: p.x, z: p.z });
  };
  const onMove = (e: ThreeEvent<PointerEvent>) => {
    if (!ring.current) return;
    ring.current.visible = e.pointerType === 'mouse';
    ring.current.position.set(e.point.x, 0.02, e.point.z);
  };
  const hide = () => {
    if (ring.current) ring.current.visible = false;
  };

  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, MID]} onClick={onClick} onPointerMove={onMove} onPointerOut={hide}>
        <planeGeometry args={[W * 2, LEN]} />
        {high ? (
          <MeshReflectorMaterial
            ref={(m: unknown) => void (reg.floor = m as THREE.MeshStandardMaterial | null)}
            map={floorTex}
            blur={[320, 90]}
            resolution={512}
            mixBlur={1}
            mixStrength={1.4}
            mixContrast={1}
            roughness={0.78}
            metalness={0.15}
            depthScale={1.1}
            minDepthThreshold={0.4}
            maxDepthThreshold={1.3}
            mirror={0.35}
          />
        ) : (
          <meshStandardMaterial
            ref={(m: THREE.MeshStandardMaterial | null) => void (reg.floor = m)}
            map={floorTex}
            roughness={0.32}
            envMapIntensity={0.8}
          />
        )}
      </mesh>
      {/* Repère de destination sous la souris */}
      <mesh ref={ring} rotation-x={-Math.PI / 2} visible={false} renderOrder={2}>
        <ringGeometry args={[0.3, 0.38, 48]} />
        <meshBasicMaterial color="#e3c77f" transparent opacity={0.9} toneMapped={false} depthWrite={false} />
      </mesh>
      {/* Incrustations dorées et filets lumineux */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh rotation-x={-Math.PI / 2} position={[s * 5.6, 0.004, MID]} material={mats.inlay}>
            <planeGeometry args={[0.07, LEN]} />
          </mesh>
          <mesh rotation-x={-Math.PI / 2} position={[s * 5.35, 0.006, MID]} material={mats.strip}>
            <planeGeometry args={[0.05, LEN]} />
          </mesh>
        </group>
      ))}
      {ARCH_Z.map((z) => (
        <mesh key={z} rotation-x={-Math.PI / 2} position={[0, 0.004, z]} material={mats.inlay}>
          <planeGeometry args={[ARCH.open * 2, 0.12]} />
        </mesh>
      ))}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Architecture : murs, lambris, pilastres, verrière et arches entre les salles */

function archGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-W, 0);
  s.lineTo(-ARCH.open, 0);
  s.lineTo(-ARCH.open, ARCH.spring);
  for (let i = 1; i <= 32; i++) {
    const t = Math.PI - (i / 32) * Math.PI;
    s.lineTo(Math.cos(t) * ARCH.open, ARCH.spring + Math.sin(t) * ARCH.rise);
  }
  s.lineTo(ARCH.open, 0);
  s.lineTo(W, 0);
  s.lineTo(W, H);
  s.lineTo(-W, H);
  s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: ARCH.depth, bevelEnabled: false, curveSegments: 1 });
  g.translate(0, 0, -ARCH.depth / 2);
  return g;
}

function Instanced({
  geometry,
  material,
  positions,
}: {
  geometry: THREE.BufferGeometry;
  material: THREE.Material;
  positions: [number, number, number][];
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const m = new THREE.Matrix4();
    positions.forEach((p, i) => mesh.setMatrixAt(i, m.makeTranslation(p[0], p[1], p[2])));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [positions, geometry, material]);
  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, positions.length]}
      geometry={geometry}
      material={material}
      frustumCulled={false}
    />
  );
}

function Architecture({ mats, tex }: { mats: Materials; tex: GalleryTextures | null }) {
  const geo = useMemo(
    () => ({
      arch: archGeometry(),
      pilaster: new THREE.BoxGeometry(0.24, H, 0.5),
      capital: new THREE.BoxGeometry(0.36, 0.3, 0.68),
      beam: new THREE.BoxGeometry(W * 2, 0.24, 0.26),
      mullion: new THREE.BoxGeometry(SKY_HALF * 2, 0.08, 0.1),
    }),
    [],
  );
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);

  const pilasters = useMemo(
    () => PILASTERS.flatMap((z) => [[-W + 0.12, H / 2, z], [W - 0.12, H / 2, z]] as [number, number, number][]),
    [],
  );
  const capitals = useMemo(
    () => PILASTERS.flatMap((z) => [[-W + 0.18, H - 0.55, z], [W - 0.18, H - 0.55, z]] as [number, number, number][]),
    [],
  );
  const beams = useMemo(() => PILASTERS.map((z) => [0, H - 0.12, z] as [number, number, number]), []);
  const mullions = useMemo(() => PILASTERS.map((z) => [0, SKY_Y - 0.06, z] as [number, number, number]), []);

  return (
    <group>
      {/* Murs longs, mur du fond, mur d'entrée */}
      <mesh position={[-W, H / 2, MID]} rotation-y={Math.PI / 2} material={mats.wall}>
        <planeGeometry args={[LEN, H]} />
      </mesh>
      <mesh position={[W, H / 2, MID]} rotation-y={-Math.PI / 2} material={mats.wall}>
        <planeGeometry args={[LEN, H]} />
      </mesh>
      <mesh position={[0, (H + 2) / 2, END_WALL_Z]} material={mats.wall}>
        <planeGeometry args={[W * 2, H + 2]} />
      </mesh>
      <mesh position={[0, (H + 2) / 2, FRONT]} rotation-y={Math.PI} material={mats.wall}>
        <planeGeometry args={[W * 2, H + 2]} />
      </mesh>

      {/* Lambris de marbre, cimaises dorées, corniche */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * (W - 0.05), 0.4, MID]} material={mats.dado}>
            <boxGeometry args={[0.1, 0.8, LEN]} />
          </mesh>
          <mesh position={[s * (W - 0.09), 0.82, MID]} material={mats.gold}>
            <boxGeometry args={[0.07, 0.05, LEN]} />
          </mesh>
          <mesh position={[s * (W - 0.04), 4.55, MID]} material={mats.gold}>
            <boxGeometry args={[0.05, 0.04, LEN]} />
          </mesh>
          <mesh position={[s * (W - 0.3), H - 0.2, MID]} material={mats.marble}>
            <boxGeometry args={[0.6, 0.4, LEN]} />
          </mesh>
          <mesh position={[s * (W - 0.62), H - 0.42, MID]} material={mats.gold}>
            <boxGeometry args={[0.06, 0.05, LEN]} />
          </mesh>
          {/* Plafond de part et d'autre de la verrière */}
          <mesh position={[s * (SKY_HALF + (W - SKY_HALF) / 2), H, MID]} rotation-x={Math.PI / 2} material={mats.ceiling}>
            <planeGeometry args={[W - SKY_HALF, LEN]} />
          </mesh>
          {/* Puits de la verrière */}
          <mesh position={[s * SKY_HALF, H + 1, MID]} rotation-y={s === -1 ? Math.PI / 2 : -Math.PI / 2} material={mats.ceiling}>
            <planeGeometry args={[LEN, 2]} />
          </mesh>
          <mesh position={[s * SKY_HALF * 0.5, SKY_Y - 0.05, MID]} material={mats.gold}>
            <boxGeometry args={[0.07, 0.07, LEN]} />
          </mesh>
        </group>
      ))}

      {/* Verrière : le ciel de l'année choisie */}
      <mesh position={[0, SKY_Y, MID]} rotation-x={Math.PI / 2} material={mats.sky} renderOrder={-1}>
        <planeGeometry args={[SKY_HALF * 2, LEN]} />
      </mesh>

      <Instanced geometry={geo.pilaster} material={mats.marble} positions={pilasters} />
      <Instanced geometry={geo.capital} material={mats.gold} positions={capitals} />
      <Instanced geometry={geo.beam} material={mats.marble} positions={beams} />
      <Instanced geometry={geo.mullion} material={mats.gold} positions={mullions} />

      {/* Arches et inscriptions des salles */}
      {ARCH_Z.map((z, i) => (
        <group key={z} position={[0, 0, z]}>
          <mesh geometry={geo.arch} material={mats.marbleArch} />
          <mesh position={[0, ARCH.spring + ARCH.rise + 0.05, 0]} material={mats.gold}>
            <boxGeometry args={[0.6, 0.62, ARCH.depth + 0.08]} />
          </mesh>
          {[1, -1].map((face) => (
            <group key={face} position={[0, 6.78, face * (ARCH.depth / 2 + 0.012)]} rotation-y={face === 1 ? 0 : Math.PI}>
              <mesh position-z={-0.006} material={mats.gold}>
                <boxGeometry args={[5.02, 1.06, 0.02]} />
              </mesh>
              <mesh position-z={0.006}>
                <planeGeometry args={[4.84, 0.9]} />
                <meshStandardMaterial
                  key={tex ? 'ready' : 'pending'}
                  map={tex?.inscriptions[i] ?? null}
                  emissiveMap={tex?.inscriptions[i] ?? null}
                  emissive="#ffffff"
                  emissiveIntensity={0.55}
                  color={tex ? '#ffffff' : '#0f1b2d'}
                  roughness={0.5}
                />
              </mesh>
            </group>
          ))}
        </group>
      ))}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Mur du fond : le logo et l'année ; vestibule : portes et médaillon de sol  */

function EndWall({ mats, year }: { mats: Materials; year: number }) {
  const logo = useTexture(logoUrl);
  logo.colorSpace = THREE.SRGBColorSpace;
  const plaque = useMemo(() => yearPlaqueTexture(year, vibeLabel(year).name), [year]);
  useEffect(() => () => plaque.dispose(), [plaque]);
  const z = END_WALL_Z + 0.05;
  return (
    <group position={[0, 0, z]}>
      <mesh position={[0, 4.6, 0.02]} material={mats.gold}>
        <boxGeometry args={[5.6, 3.24, 0.05]} />
      </mesh>
      <mesh position={[0, 4.6, 0.05]} material={mats.ivory}>
        <planeGeometry args={[5.4, 3.04]} />
      </mesh>
      <mesh position={[0, 4.6, 0.06]}>
        <planeGeometry args={[5.2, 2.81]} />
        <meshStandardMaterial map={logo} transparent roughness={0.6} emissiveMap={logo} emissive="#ffffff" emissiveIntensity={0.25} />
      </mesh>
      <mesh position={[0, 1.75, 0.02]} material={mats.gold}>
        <boxGeometry args={[4.7, 1.24, 0.05]} />
      </mesh>
      <mesh position={[0, 1.75, 0.05]}>
        <planeGeometry args={[4.6, 1.15]} />
        <meshStandardMaterial map={plaque} emissiveMap={plaque} emissive="#ffffff" emissiveIntensity={0.6} roughness={0.5} />
      </mesh>
    </group>
  );
}

function Vestibule({ mats, year }: { mats: Materials; year: number }) {
  const medal = useMemo(() => medallionTexture(year), [year]);
  useEffect(() => () => medal.dispose(), [medal]);
  return (
    <group>
      {/* Médaillon de sol : l'année en chiffres romains */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.008, 2.3]} material={mats.inlay}>
        <circleGeometry args={[1.5, 64]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.012, 2.3]} renderOrder={1}>
        <circleGeometry args={[1.42, 64]} />
        <meshStandardMaterial
          map={medal}
          emissiveMap={medal}
          emissive="#ffffff"
          emissiveIntensity={0.45}
          roughness={0.35}
          polygonOffset
          polygonOffsetFactor={-3}
        />
      </mesh>
      {/* Portes d'entrée */}
      {[-1, 1].map((s) => (
        <group key={s} position={[s * 1.05, 0, FRONT - 0.06]}>
          <mesh position-y={2.4} material={mats.gold}>
            <boxGeometry args={[2.1, 4.8, 0.06]} />
          </mesh>
          <mesh position={[0, 2.4, -0.04]} material={mats.navy}>
            <boxGeometry args={[1.9, 4.6, 0.04]} />
          </mesh>
          <mesh position={[-s * 0.7, 2.2, -0.1]} material={mats.gold}>
            <cylinderGeometry args={[0.03, 0.03, 0.8, 12]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 5.2, FRONT - 0.04]} material={mats.gold}>
        <boxGeometry args={[4.6, 0.16, 0.08]} />
      </mesh>
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Les œuvres : cadre doré, toile, cartel, lampe de tableau, halos             */

interface ArtworkProps {
  slot: Slot;
  mats: Materials;
  tex: GalleryTextures | null;
  veiledCartel: THREE.Texture | null;
  visible: boolean;
  isNew: boolean;
  reduce: boolean;
}

function Artwork({ slot, mats, tex, veiledCartel, visible, isNew, reduce }: ArtworkProps) {
  const { exhibit } = slot;
  const imagined = exhibit.status === 'imagined';
  const canvasMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#d9cdb5',
        roughness: 0.62,
        emissive: new THREE.Color('#ffffff'),
        emissiveIntensity: 0,
      }),
    [],
  );
  const cartelMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: '#efe7d8',
        roughness: 0.8,
        emissive: new THREE.Color('#ffffff'),
        emissiveIntensity: 0,
      }),
    [],
  );
  const haloMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        opacity: 0,
      }),
    [],
  );
  useEffect(
    () => () => {
      canvasMat.dispose();
      cartelMat.dispose();
      haloMat.dispose();
    },
    [canvasMat, cartelMat, haloMat],
  );

  useEffect(() => {
    const map = tex ? (visible ? tex.paintings.get(exhibit.id) ?? null : tex.veiled) : null;
    canvasMat.map = map;
    canvasMat.emissiveMap = map;
    canvasMat.color.set(map ? '#ffffff' : '#d9cdb5');
    canvasMat.needsUpdate = true;
    const cmap = tex ? (visible ? tex.cartels.get(exhibit.id) ?? null : veiledCartel) : null;
    cartelMat.map = cmap;
    cartelMat.emissiveMap = cmap;
    cartelMat.color.set(cmap ? '#ffffff' : '#efe7d8');
    cartelMat.needsUpdate = true;
    haloMat.map = tex?.halo ?? null;
    haloMat.color.set(isNew ? '#f4c862' : imagined ? '#8f7cff' : '#f4c862');
    haloMat.needsUpdate = true;
  }, [tex, visible, veiledCartel, exhibit.id, canvasMat, cartelMat, haloMat, isNew, imagined]);

  // Une œuvre qui apparaît en changeant d'année s'illumine un instant.
  const flash = useRef(0);
  const wasVisible = useRef(visible);
  useEffect(() => {
    if (visible && !wasVisible.current) flash.current = 1;
    wasVisible.current = visible;
  }, [visible]);

  const halo = useRef<THREE.Mesh>(null);
  useFrame((state, dt) => {
    flash.current = Math.max(0, flash.current - dt * 0.7);
    const f = reduce ? 0 : flash.current;
    canvasMat.emissiveIntensity = (visible ? 0.4 : 0.22) + live.glow * 0.22 + f * 0.9;
    cartelMat.emissiveIntensity = 0.3 + live.glow * 0.1;
    let o = f;
    if (visible && imagined) o += live.glow * 0.5;
    if (isNew) o += reduce ? 0.45 : 0.32 + 0.18 * Math.sin(state.clock.elapsedTime * 2.6);
    haloMat.opacity = Math.min(1.2, o);
    if (halo.current) halo.current.visible = o > 0.01;
  });

  const go = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 4) return;
    e.stopPropagation();
    useVisitStore.getState().goTo({ ...slot.view, id: exhibit.id });
  };
  const cy = FRAME.centerY;
  const lampY = cy + FRAME.height / 2 + 0.34;

  return (
    <group
      position={[slot.x, 0, slot.z]}
      rotation-y={slot.rotY}
      onClick={go}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = '';
      }}
    >
      <mesh ref={halo} geometry={GEO.halo} material={haloMat} position={[0, cy, 0.01]} visible={false} />
      <mesh geometry={GEO.frame} material={visible && imagined ? mats.goldHolo : mats.gold} position={[0, cy, 0.05]} />
      <mesh geometry={GEO.canvas} material={canvasMat} position={[0, cy, 0.104]} />
      {/* Lampe de tableau */}
      <mesh geometry={GEO.lampArm} material={mats.gold} position={[0, lampY, 0.17]} />
      <mesh geometry={GEO.lampBar} material={mats.gold} position={[0, lampY, 0.34]} />
      <mesh geometry={GEO.lampGlow} material={mats.lamp} position={[0, lampY - 0.032, 0.34]} rotation-x={Math.PI / 2} />
      {/* Cartel */}
      <mesh geometry={GEO.cartelBack} material={mats.gold} position={[0, CARTEL.centerY, 0.015]} />
      <mesh geometry={GEO.cartel} material={cartelMat} position={[0, CARTEL.centerY, 0.027]} />
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Chefs-d'œuvre accrochés en hauteur, au centre de chaque salle (accrochage « salon »)  */

/** À gauche le chef-d'œuvre de la salle, à droite son compagnon. */
const COMPANION: Record<string, string> = {
  tech: 'art-hero2',
  health: 'art-extra1',
  planet: 'art-hero',
  space: 'art-space',
  society: 'art-extra2',
};
const HANGING = ROOMS.flatMap((room, i) => [
  { key: ROOM_ART[room.id], side: -1 as const, z: sectionCenter(i) },
  { key: COMPANION[room.id], side: 1 as const, z: sectionCenter(i) },
]);

function Masterpieces({ mats }: { mats: Materials }) {
  const pics = HANGING.map((h) => photo(h.key));
  const textures = useTexture(pics.map((p) => p.src));
  textures.forEach((t) => {
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
  });
  return (
    <group>
      {HANGING.map((h, i) => {
        const p = pics[i];
        const aspect = p.width / p.height;
        const boxW = 2.35;
        const boxH = 1.95;
        const w = aspect >= boxW / boxH ? boxW : boxH * aspect;
        const ht = aspect >= boxW / boxH ? boxW / aspect : boxH;
        const x = h.side * (HALL.halfWidth - 0.06);
        return (
          <group key={`${h.key}-${i}`} position={[x, 5.8, h.z]} rotation-y={h.side === -1 ? Math.PI / 2 : -Math.PI / 2}>
            <mesh position-z={0.05} material={mats.gold}>
              <boxGeometry args={[w + 0.26, ht + 0.26, 0.1]} />
            </mesh>
            <mesh position-z={0.104}>
              <planeGeometry args={[w, ht]} />
              <meshStandardMaterial
                map={textures[i]}
                emissiveMap={textures[i]}
                emissive="#ffffff"
                emissiveIntensity={0.45}
                roughness={0.7}
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Socle central de chaque salle, puits de lumière et anneaux holographiques   */

function Pedestal({
  index,
  mats,
  dark,
  reduce,
  high,
}: {
  index: number;
  mats: Materials;
  dark: boolean;
  reduce: boolean;
  high: boolean;
}) {
  const p = PEDESTALS[index];
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (reduce) return;
    if (ringA.current) ringA.current.rotation.z += dt * 0.35;
    if (ringB.current) ringB.current.rotation.y += dt * 0.5;
  });
  return (
    <group position={[p.x, 0, p.z]}>
      <mesh position-y={0.14} material={mats.dado}>
        <boxGeometry args={[2.5, 0.28, 2.5]} />
      </mesh>
      <mesh position-y={0.28 + 0.55} material={mats.marble}>
        <cylinderGeometry args={[0.95, 1.02, 1.1, 48]} />
      </mesh>
      <mesh position-y={1.38} rotation-x={Math.PI / 2} material={mats.gold}>
        <torusGeometry args={[0.97, 0.045, 12, 64]} />
      </mesh>
      <group position-y={2.4} scale={0.72}>
        <Suspense fallback={null}>
          <RoomModel room={p.room} dark={dark} reduce={reduce} />
        </Suspense>
      </group>
      {/* Anneaux holographiques : ils s'allument quand le futur approche */}
      <mesh ref={ringA} position-y={1.42} rotation-x={-Math.PI / 2} material={mats.holo}>
        <ringGeometry args={[1.3, 1.34, 96, 1, 0, Math.PI * 1.6]} />
      </mesh>
      <group position-y={2.4} rotation-x={0.5}>
        <mesh ref={ringB} material={mats.holo}>
          <torusGeometry args={[1.35, 0.012, 8, 128]} />
        </mesh>
      </group>
      <mesh position-y={0.012} rotation-x={-Math.PI / 2} material={mats.strip}>
        <ringGeometry args={[1.95, 2.02, 96]} />
      </mesh>
      {/* Puits de lumière tombant de la verrière, et sa flaque au sol */}
      <mesh position-y={SKY_Y / 2} material={mats.beam}>
        <cylinderGeometry args={[1.5, 2.5, SKY_Y, 48, 1, true]} />
      </mesh>
      <mesh position-y={0.016} rotation-x={-Math.PI / 2} material={mats.pool}>
        <planeGeometry args={[6, 6]} />
      </mesh>
      <mesh position-y={0.006} rotation-x={-Math.PI / 2} material={mats.inlay}>
        <ringGeometry args={[2.3, 2.42, 96]} />
      </mesh>
      {high && <pointLight position={[0, 4.4, 1]} intensity={16} distance={9} decay={2} color="#ffe6b8" />}
    </group>
  );
}

/* -------------------------------------------------------------------------- */
/* Étoiles : visibles par la verrière quand la nuit tombe sur le musée         */

function StarDome() {
  const { camera } = useThree();
  const group = useRef<THREE.Group>(null);
  const layers = useMemo(() => {
    const make = (count: number, size: number, seed: number) => {
      let s = seed;
      const rand = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
      const pts = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        const theta = rand() * Math.PI * 2;
        const y = 0.18 + rand() * 0.82;
        const r = Math.sqrt(1 - y * y);
        pts[i * 3] = Math.cos(theta) * r * 60;
        pts[i * 3 + 1] = y * 60;
        pts[i * 3 + 2] = Math.sin(theta) * r * 60;
      }
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(pts, 3));
      const material = new THREE.PointsMaterial({
        size,
        sizeAttenuation: false,
        color: '#fff8e8',
        transparent: true,
        opacity: 0,
        depthWrite: false,
        fog: false,
        toneMapped: false,
      });
      return { geometry, material };
    };
    return [make(1400, 1.6, 7), make(260, 3, 19)];
  }, []);
  useEffect(
    () => () =>
      layers.forEach((l) => {
        l.geometry.dispose();
        l.material.dispose();
      }),
    [layers],
  );
  useFrame(() => {
    if (!group.current) return;
    group.current.position.copy(camera.position);
    group.current.visible = live.stars > 0.01;
    layers.forEach((l) => (l.material.opacity = live.stars));
  });
  return (
    <group ref={group}>
      {layers.map((l, i) => (
        <points key={i} geometry={l.geometry} material={l.material} />
      ))}
    </group>
  );
}
