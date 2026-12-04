import { useEffect, useState } from 'react';
import type * as THREE from 'three';
import { EXHIBITS } from '../../data/exhibits';
import { ROOM_BY_ID, ROOMS } from '../../data/rooms';
import { INK } from '../museum/ExhibitArt';
import {
  beamTexture,
  cartelTexture,
  fallbackPaintingTexture,
  haloTexture,
  inscriptionTexture,
  loadCanvasFonts,
  paintingTexture,
  veiledTexture,
} from './textures';
import { useVisitStore } from './useVisitStore';

export interface GalleryTextures {
  paintings: Map<string, THREE.Texture>;
  cartels: Map<string, THREE.Texture>;
  veiled: THREE.Texture;
  inscriptions: THREE.Texture[];
  halo: THREE.Texture;
  beam: THREE.Texture;
}

// Les textures sont gardées entre deux visites : revenir dans le musée est instantané.
let cache: GalleryTextures | null = null;
let pending: Promise<GalleryTextures> | null = null;

async function build(): Promise<GalleryTextures> {
  const { setProgress } = useVisitStore.getState();
  setProgress(0.02);
  await loadCanvasFonts();
  const paintings = new Map<string, THREE.Texture>();
  const cartels = new Map<string, THREE.Texture>();
  let done = 0;
  // Par petits lots, pour laisser respirer l'interface pendant l'accrochage.
  for (let i = 0; i < EXHIBITS.length; i += 6) {
    const batch = EXHIBITS.slice(i, i + 6);
    await Promise.all(
      batch.map(async (exhibit) => {
        const room = ROOM_BY_ID[exhibit.room];
        let painting: THREE.Texture;
        try {
          painting = await paintingTexture(exhibit);
        } catch {
          painting = fallbackPaintingTexture(exhibit, room);
        }
        paintings.set(exhibit.id, painting);
        cartels.set(exhibit.id, cartelTexture(exhibit, room, INK.light[room.id]));
        done += 1;
      }),
    );
    setProgress(0.05 + (done / EXHIBITS.length) * 0.9);
    await new Promise((r) => setTimeout(r, 0));
  }
  const result: GalleryTextures = {
    paintings,
    cartels,
    veiled: veiledTexture(),
    inscriptions: ROOMS.map((r) => inscriptionTexture(r)),
    halo: haloTexture(),
    beam: beamTexture(),
  };
  setProgress(1);
  return result;
}

/** Prépare (une seule fois) toutes les toiles et tous les cartels du musée. */
export function useGalleryTextures() {
  const [textures, setTextures] = useState<GalleryTextures | null>(cache);
  useEffect(() => {
    if (cache) {
      useVisitStore.getState().setProgress(1);
      return;
    }
    let alive = true;
    pending ??= build().then((t) => (cache = t));
    pending
      .then((t) => alive && setTextures(t))
      .catch(() => {
        pending = null;
      });
    return () => {
      alive = false;
    };
  }, []);
  return textures;
}
