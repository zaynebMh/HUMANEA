import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import marbleUrl from '../../assets/marble-texture.jpg';

/** Or massif poli, comme les filets du logo. */
export function Gold({ emissive = 0 }: { emissive?: number }) {
  return (
    <meshPhysicalMaterial
      color="#d4af37"
      metalness={1}
      roughness={0.24}
      clearcoat={0.6}
      clearcoatRoughness={0.2}
      envMapIntensity={1.5}
      emissive="#8a6420"
      emissiveIntensity={emissive}
    />
  );
}

/** Marbre veiné, avec un léger vernis. */
export function Marble({ tint = '#ffffff', repeat = 1 }: { tint?: string; repeat?: number }) {
  const map = useTexture(marbleUrl);
  map.colorSpace = THREE.SRGBColorSpace;
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(repeat, repeat);
  return <meshPhysicalMaterial map={map} color={tint} roughness={0.32} clearcoat={0.7} clearcoatRoughness={0.25} envMapIntensity={0.9} />;
}

/** Couleur des filets fins selon le thème. */
export const goldLine = (dark: boolean) => (dark ? '#e3c77f' : '#a07a28');
