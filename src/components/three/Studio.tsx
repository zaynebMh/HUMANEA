import { Environment, Lightformer } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';

/**
 * Éclairage de musée partagé par toutes les scènes : lumière chaude de galerie,
 * reflets dorés et une touche froide pour détacher les volumes.
 * L'environnement est fabriqué sur place : aucune image HDR à télécharger.
 */
export function Studio({ dark }: { dark: boolean }) {
  return (
    <>
      <ambientLight intensity={dark ? 0.45 : 0.95} color="#fff4de" />
      <directionalLight position={[4, 6, 5]} intensity={dark ? 1.3 : 2} color="#fff1d6" />
      <pointLight position={[-4, -2, 3]} color="#9cbcf0" intensity={dark ? 18 : 8} />
      <pointLight position={[4, 3, 2]} color="#f1dc9e" intensity={dark ? 30 : 14} />
      <Environment resolution={256} frames={1}>
        <color attach="background" args={[dark ? '#13203a' : '#f3ece0']} />
        <Lightformer form="ring" intensity={dark ? 3 : 2.5} color="#fff1d0" position={[3, 3, 4]} scale={3} />
        <Lightformer form="rect" intensity={dark ? 3 : 2.5} color="#f1dc9e" position={[-4, -1, 3]} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={dark ? 1.4 : 2.6} color="#ffffff" position={[0, 5, -2]} scale={[10, 1, 1]} />
        <Lightformer form="circle" intensity={1.4} color="#9cbcf0" position={[0, -4, 2]} scale={2} />
      </Environment>
    </>
  );
}

/** Halo doré, seulement la nuit (de jour, il délaverait le marbre). */
export function Glow({ dark }: { dark: boolean }) {
  if (!dark) return null;
  return (
    <EffectComposer multisampling={4}>
      <Bloom mipmapBlur luminanceThreshold={0.72} luminanceSmoothing={0.2} intensity={0.75} radius={0.7} />
    </EffectComposer>
  );
}
