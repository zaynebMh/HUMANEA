import { useEffect, useRef } from 'react';
import { BADGES } from '../data/badges';
import { useMuseumStore } from '../store/useMuseumStore';
import { toast } from '../store/useToastStore';

export function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title ? `${title} | HUMANÉA` : 'HUMANÉA — Le musée des grandes réussites de l’humanité';
  }, [title]);
}

/** Applique les réglages d'accessibilité sur la balise <html>. */
export function useApplySettings() {
  const settings = useMuseumStore((s) => s.settings);
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('fs-1', 'fs-2', 'fs-3');
    if (settings.fontScale > 0) root.classList.add(`fs-${settings.fontScale}`);
    root.classList.toggle('dark', settings.theme === 'dark');
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', settings.theme === 'dark' ? '#0a1220' : '#f6f1e7');
    root.classList.toggle('reduce-motion', settings.reduceMotion);
    root.classList.toggle('high-contrast', settings.highContrast);
    root.classList.toggle('readable-spacing', settings.readableSpacing);
    root.classList.toggle('legible-font', settings.legibleFont);
  }, [settings]);
}

/** Surveille la progression et annonce chaque nouveau badge. */
export function useBadgeWatcher() {
  const visited = useMuseumStore((s) => s.visited);
  const favorites = useMuseumStore((s) => s.favorites);
  const yearsSeen = useMuseumStore((s) => s.yearsSeen);
  const best = useMuseumStore((s) => s.best);
  const inventionsCount = useMuseumStore((s) => s.inventions.length);
  const unlocked = useMuseumStore((s) => s.unlockedBadges);
  const unlockBadges = useMuseumStore((s) => s.unlockBadges);
  const hydrated = useRef(false);

  useEffect(() => {
    const snapshot = { visited, favorites, yearsSeen, best, inventionsCount };
    const fresh = BADGES.filter((b) => !unlocked.includes(b.id) && b.earned(snapshot));
    if (fresh.length === 0) {
      hydrated.current = true;
      return;
    }
    unlockBadges(fresh.map((b) => b.id));
    // Au premier rendu, on rattrape silencieusement d'anciens badges sans notification.
    if (hydrated.current) {
      fresh.forEach((b) => toast(`Badge débloqué : ${b.name}`, b.description, 'badge'));
    }
    hydrated.current = true;
  }, [visited, favorites, yearsSeen, best, inventionsCount, unlocked, unlockBadges]);
}
