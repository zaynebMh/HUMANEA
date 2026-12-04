import { lazy, Suspense, useState, type ReactNode } from 'react';
import { hasWebGL, Scene3DBoundary } from './support';
import type { Room } from '../../types';

// La 3D (Three.js) n'est téléchargée que lorsqu'une page en a besoin.
export const HeroScene = lazy(() => import('./HeroScene'));
const RoomScene = lazy(() => import('./RoomScene'));

export type { Pointer } from './HeroScene';
export { hasWebGL, Scene3DBoundary };

interface Room3DProps {
  room: Room;
  dark: boolean;
  reduce: boolean;
  variant: 'hero' | 'vitrine';
  /** Version 2D affichée sans WebGL, pendant le chargement ou en cas d'erreur. */
  fallback: ReactNode;
}

/** Objet 3D d'une salle, avec repli 2D automatique. */
export function Room3D({ fallback, ...props }: Room3DProps) {
  const [failed, setFailed] = useState(false);
  if (failed || !hasWebGL()) return <>{fallback}</>;
  return (
    <Scene3DBoundary fallback={fallback} onError={() => setFailed(true)}>
      <Suspense fallback={fallback}>
        <RoomScene {...props} />
      </Suspense>
    </Scene3DBoundary>
  );
}
