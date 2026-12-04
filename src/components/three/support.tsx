import { Component, useEffect, useState, type ReactNode, type RefObject } from 'react';

let cached: boolean | null = null;

/** Le navigateur sait-il afficher de la 3D (WebGL) ? Vérifié une seule fois. */
export function hasWebGL(): boolean {
  if (cached !== null) return cached;
  try {
    const canvas = document.createElement('canvas');
    cached = !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    cached = false;
  }
  return cached;
}

/** Vrai quand l'élément est (presque) visible : la scène 3D ne tourne qu'à ce moment-là. */
export function useInView(ref: RefObject<Element | null>, margin = '120px') {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { rootMargin: margin });
    io.observe(el);
    return () => io.disconnect();
  }, [ref, margin]);
  return visible;
}

/** Si la 3D plante (pilote graphique, mémoire), on affiche la version 2D à la place. */
export class Scene3DBoundary extends Component<
  { fallback: ReactNode; children: ReactNode; onError?: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error) {
    console.warn('HUMANÉA — 3D indisponible, affichage 2D :', error.message);
    this.props.onError?.();
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
