import { useEffect, type ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { useLocation } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { HEADER_OVERLAY, hasArtHero } from './headerVariant';
import { ScrollReveal } from './ScrollReveal';
import { Toaster } from '../ui/Feedback';
import { useApplySettings, useBadgeWatcher } from '../../hooks/useMuseumEffects';
import { useMuseumStore } from '../../store/useMuseumStore';
import { cn } from '../../lib/utils';

export function Layout({ children }: { children: ReactNode }) {
  useApplySettings();
  useBadgeWatcher();
  const reduceMotion = useMuseumStore((s) => s.settings.reduceMotion);
  const { pathname } = useLocation();
  const immersive = pathname === '/visite';

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  useEffect(() => {
    document.documentElement.dataset.header = HEADER_OVERLAY ? 'overlay' : 'flow';
  }, []);

  return (
    <MotionConfig reducedMotion={reduceMotion ? 'always' : 'never'}>
      <a
        href="#contenu"
        onClick={(e) => {
          e.preventDefault();
          const main = document.getElementById('contenu');
          main?.focus();
          main?.scrollIntoView();
        }}
        className="sr-only z-[70] rounded-full bg-ink px-5 py-3 font-semibold text-abyss focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Aller au contenu
      </a>
      <Header />
      <main
        id="contenu"
        tabIndex={-1}
        className={cn('outline-none', HEADER_OVERLAY && !hasArtHero(pathname) && 'pt-[4.5rem] sm:pt-[5.5rem]')}
      >
        {children}
      </main>
      {!immersive && <Footer />}
      <ScrollReveal />
      <Toaster />
    </MotionConfig>
  );
}
