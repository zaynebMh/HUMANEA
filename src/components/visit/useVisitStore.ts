import { create } from 'zustand';

export type VirtualKey = 'forward' | 'back' | 'left' | 'right';

interface VisitState {
  year: number;
  /** Œuvre la plus proche, face au visiteur. */
  nearId: string | null;
  /** Salle où se trouve le visiteur (-1 = vestibule). */
  roomIndex: number;
  /** Position et orientation pour le mini-plan. */
  pose: { x: number; z: number; yaw: number };
  /** Destination de la visite guidée (null = déplacement libre). */
  target: { x: number; z: number; yaw?: number; pitch?: number; id?: string } | null;
  virtual: Set<VirtualKey>;
  /** Accrochage des œuvres (0 → 1) et scène prête. */
  progress: number;
  ready: boolean;
  /** L'audioguide est en train de parler (l'ambiance sonore baisse alors). */
  speaking: boolean;
  setSpeaking: (speaking: boolean) => void;
  setProgress: (progress: number) => void;
  setReady: (ready: boolean) => void;
  setYear: (year: number) => void;
  setNear: (id: string | null) => void;
  setRoom: (index: number) => void;
  setPose: (pose: { x: number; z: number; yaw: number }) => void;
  goTo: (target: VisitState['target']) => void;
  press: (key: VirtualKey, down: boolean) => void;
}

export const useVisitStore = create<VisitState>((set) => ({
  year: 2026,
  nearId: null,
  roomIndex: -1,
  pose: { x: 0, z: 5.2, yaw: 0 },
  target: null,
  virtual: new Set(),
  progress: 0,
  ready: false,
  speaking: false,
  setSpeaking: (speaking) => set({ speaking }),
  setProgress: (progress) => set({ progress }),
  setReady: (ready) => set({ ready }),
  setYear: (year) => set({ year }),
  setNear: (nearId) => set((s) => (s.nearId === nearId ? s : { nearId })),
  setRoom: (roomIndex) => set((s) => (s.roomIndex === roomIndex ? s : { roomIndex })),
  setPose: (pose) => set({ pose }),
  goTo: (target) => set({ target }),
  press: (key, down) =>
    set((s) => {
      const next = new Set(s.virtual);
      if (down) next.add(key);
      else next.delete(key);
      return { virtual: next };
    }),
}));
