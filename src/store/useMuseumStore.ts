import { create } from 'zustand';
import { createJSONStorage, persist, type StateStorage } from 'zustand/middleware';
import { XP } from '../data/badges';
import type { GameId, Invention, Settings } from '../types';

/** localStorage peut être indisponible (navigation privée, quota) : on ne plante jamais. */
const memory = new Map<string, string>();
const safeStorage: StateStorage = {
  getItem: (key) => {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memory.get(key) ?? null;
    }
  },
  setItem: (key, value) => {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      memory.set(key, value);
    }
  },
  removeItem: (key) => {
    try {
      window.localStorage.removeItem(key);
    } catch {
      memory.delete(key);
    }
  },
};

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const defaultSettings = (): Settings => ({
  theme: 'light',
  fontScale: 0,
  reduceMotion: prefersReducedMotion(),
  highContrast: false,
  readableSpacing: false,
  legibleFont: false,
});

interface Progress {
  favorites: string[];
  visited: string[];
  yearsSeen: number[];
  xp: number;
  best: Record<GameId, number>;
  gamesPlayed: number;
  inventions: Invention[];
  supported: string[];
  unlockedBadges: string[];
}

const emptyProgress = (): Progress => ({
  favorites: [],
  visited: [],
  yearsSeen: [],
  xp: 0,
  best: { quiz: 0, guess: 0, chrono: 0 },
  gamesPlayed: 0,
  inventions: [],
  supported: [],
  unlockedBadges: [],
});

interface MuseumState extends Progress {
  settings: Settings;
  toggleFavorite: (id: string) => boolean;
  markVisited: (id: string) => void;
  markYear: (year: number) => void;
  recordGame: (game: GameId, score: number, xpGain: number) => { newBest: boolean };
  addInvention: (invention: Invention) => void;
  removeInvention: (id: string) => void;
  toggleSupport: (id: string) => void;
  unlockBadges: (ids: string[]) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  resetSettings: () => void;
  resetProgress: () => void;
}

export const useMuseumStore = create<MuseumState>()(
  persist(
    (set, get) => ({
      ...emptyProgress(),
      settings: defaultSettings(),

      toggleFavorite: (id) => {
        const isFav = get().favorites.includes(id);
        set((s) => ({ favorites: isFav ? s.favorites.filter((f) => f !== id) : [...s.favorites, id] }));
        return !isFav;
      },

      markVisited: (id) => {
        if (get().visited.includes(id)) return;
        set((s) => ({ visited: [...s.visited, id], xp: s.xp + XP.visit }));
      },

      markYear: (year) => {
        if (get().yearsSeen.includes(year)) return;
        set((s) => ({ yearsSeen: [...s.yearsSeen, year], xp: s.xp + XP.year }));
      },

      recordGame: (game, score, xpGain) => {
        const newBest = score > get().best[game];
        set((s) => ({
          best: newBest ? { ...s.best, [game]: score } : s.best,
          xp: s.xp + xpGain,
          gamesPlayed: s.gamesPlayed + 1,
        }));
        return { newBest };
      },

      addInvention: (invention) =>
        set((s) => ({ inventions: [invention, ...s.inventions], xp: s.xp + XP.invention })),

      removeInvention: (id) =>
        set((s) => ({
          inventions: s.inventions.filter((i) => i.id !== id),
          supported: s.supported.filter((x) => x !== id),
        })),

      toggleSupport: (id) =>
        set((s) => ({
          supported: s.supported.includes(id) ? s.supported.filter((x) => x !== id) : [...s.supported, id],
        })),

      unlockBadges: (ids) =>
        set((s) => ({ unlockedBadges: [...new Set([...s.unlockedBadges, ...ids])] })),

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      resetSettings: () => set({ settings: defaultSettings() }),

      resetProgress: () => set({ ...emptyProgress() }),
    }),
    {
      name: 'humanea-v1',
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      // Fusion défensive : une ancienne sauvegarde incomplète ne casse pas le musée.
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<MuseumState>;
        return {
          ...current,
          ...p,
          best: { ...current.best, ...(p.best ?? {}) },
          settings: { ...current.settings, ...(p.settings ?? {}) },
        };
      },
    },
  ),
);
