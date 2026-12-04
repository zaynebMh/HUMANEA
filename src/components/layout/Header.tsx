import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import {
  PersonArmsSpreadIcon as Accessibility,
  ListIcon as Menu,
  MoonStarsIcon as MoonStars,
  SunIcon as Sun,
} from '@phosphor-icons/react';
import { Logo, LogoMark, Ornament } from './Logo';
import { hasArtHero } from './headerVariant';
import { Dialog } from '../ui/Dialog';
import { AccessibilitySettings } from '../a11y/AccessibilitySettings';
import { useMuseumStore } from '../../store/useMuseumStore';
import { cn } from '../../lib/utils';

export const NAV_LEFT = [
  { to: '/museum', label: 'Le musée' },
  { to: '/visite', label: 'Visite 3D' },
  { to: '/time-machine', label: 'Time Machine', lang: 'en' },
] as const;
export const NAV_RIGHT = [
  { to: '/challenge', label: 'Future Challenge', lang: 'en' },
  { to: '/create', label: 'Créer le futur' },
  { to: '/passport', label: 'Passeport' },
] as const;
const NAV_ITEMS = [...NAV_LEFT, ...NAV_RIGHT];

type Item = { to: string; label: string; lang?: string };

type Tone = 'paper' | 'night';

function NavItem({ item, badge, tone = 'paper', size = 'md' }: { item: Item; badge?: number; tone?: Tone; size?: 'sm' | 'md' }) {
  return (
    <NavLink
      to={item.to}
      lang={item.lang}
      className={({ isActive }) =>
        cn(
          'nav-link caps inline-flex h-11 items-center gap-2 whitespace-nowrap transition-colors',
          size === 'sm' ? 'px-2.5 text-[0.66rem] tracking-[0.12em]' : 'px-3 text-[0.72rem] tracking-[0.14em]',
          tone === 'night'
            ? isActive
              ? 'text-[#fffaf0]'
              : 'text-[#fffaf0]/70 hover:text-[#fffaf0]'
            : isActive
              ? 'text-ink'
              : 'text-mist hover:text-ink',
        )
      }
    >
      {item.label}
      {!!badge && (
        <span className="rounded-full bg-gold px-1.5 font-sans text-[0.7rem] leading-5 font-bold tracking-normal text-[#0f1b2d]">
          {badge}
          <span className="sr-only"> favoris</span>
        </span>
      )}
    </NavLink>
  );
}

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [a11yOpen, setA11yOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const favorites = useMuseumStore((s) => s.favorites.length);
  const theme = useMuseumStore((s) => s.settings.theme);
  const updateSettings = useMuseumStore((s) => s.updateSettings);
  const { pathname } = useLocation();
  const art = hasArtHero(pathname);

  useEffect(() => setMenuOpen(false), [pathname]);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const iconBtn = (tone: Tone) =>
    cn(
      'relative inline-flex size-10 items-center justify-center overflow-hidden rounded-full border transition-colors',
      tone === 'night'
        ? 'border-[#e3c77f]/45 text-[#e3c77f] hover:bg-white/10'
        : 'border-gold-line text-gold-ink hover:bg-fill',
    );

  const themeButton = (tone: Tone) => (
    <button
      type="button"
      onClick={() => updateSettings({ theme: theme === 'dark' ? 'light' : 'dark' })}
      aria-label={theme === 'dark' ? 'Passer au thème jour' : 'Passer au thème nuit'}
      title={theme === 'dark' ? 'Thème jour' : 'Thème nuit'}
      className={iconBtn(tone)}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={theme}
          initial={{ y: 18, rotate: -90, opacity: 0 }}
          animate={{ y: 0, rotate: 0, opacity: 1 }}
          exit={{ y: -18, rotate: 90, opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.34, 1.56, 0.64, 1] }}
          className="grid place-items-center"
        >
          {theme === 'dark' ? (
            <MoonStars weight="fill" className="size-5" aria-hidden="true" />
          ) : (
            <Sun weight="fill" className="size-5" aria-hidden="true" />
          )}
        </motion.span>
      </AnimatePresence>
    </button>
  );

  const a11yButton = (tone: Tone) => (
    <button type="button" onClick={() => setA11yOpen(true)} className={iconBtn(tone)} title="Accessibilité">
      <Accessibility className="icon-anim size-5" weight="fill" aria-hidden="true" />
      <span className="sr-only">Réglages d’accessibilité</span>
    </button>
  );

  const menuButton = (tone: Tone) => (
    <button
      type="button"
      onClick={() => setMenuOpen(true)}
      className={cn(iconBtn(tone), 'xl:hidden')}
      aria-label="Ouvrir le menu"
    >
      <Menu className="size-5" weight="bold" aria-hidden="true" />
    </button>
  );

  const visitCta = (
    <NavLink
      to="/visite"
      className="caps hidden h-10 items-center rounded-full bg-[#e3c77f] px-4 text-[0.66rem] tracking-[0.16em] text-[#0f1b2d] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.5)] transition-[background,transform] hover:-translate-y-px hover:bg-[#f1dc9e] sm:inline-flex"
    >
      Entrer en 3D
    </NavLink>
  );

  const allNav = (tone: Tone, size: 'sm' | 'md' = 'md') => (
    <nav aria-label="Navigation principale" className="hidden xl:block">
      <ul className="flex items-center">
        {NAV_ITEMS.map((item) => (
          <li key={item.to}>
            <NavItem item={item} tone={tone} size={size} badge={item.to === '/passport' ? favorites : undefined} />
          </li>
        ))}
      </ul>
    </nav>
  );

  // Sur le tableau : transparent au-dessus du chef-d'œuvre, bandeau bleu nuit dès qu'on descend.
  const solid = scrolled || !art;
  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-[background,box-shadow] duration-500',
        solid && 'shadow-[0_10px_30px_-18px_rgb(0_0_0/0.8)] backdrop-blur-xl',
      )}
      style={{
        background: solid
          ? 'rgb(10 18 32 / 0.9)'
          : 'linear-gradient(180deg, rgb(8 13 24 / 0.62) 0%, rgb(8 13 24 / 0.25) 70%, transparent 100%)',
      }}
    >
      <div
        className={cn(
          'mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 transition-[height] duration-500 sm:px-8',
          scrolled ? 'h-[4.5rem]' : 'h-[4.5rem] sm:h-[5.5rem]',
        )}
      >
        <Logo tone="night" className={scrolled ? 'h-[3.6rem]' : 'h-[3.6rem] sm:h-[4.6rem]'} />
        {allNav('night')}
        <div className="flex items-center gap-2">
          {visitCta}
          {themeButton('night')}
          {a11yButton('night')}
          {menuButton('night')}
        </div>
      </div>
      <ScrollProgress visible={solid} />

      <Dialog open={menuOpen} onClose={() => setMenuOpen(false)} title="Menu">
        <div className="mb-4 flex justify-center">
          <LogoMark className="size-12" />
        </div>
        <nav aria-label="Navigation principale (mobile)">
          <ul className="flex flex-col">
            {[{ to: '/', label: 'Accueil' } as Item, ...NAV_ITEMS, { to: '/accessibility', label: 'Accessibilité' } as Item].map(
              (item) => (
                <li key={item.to} className="border-b border-line last:border-0">
                  <NavLink
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMenuOpen(false)}
                    lang={'lang' in item ? item.lang : undefined}
                    className={({ isActive }) =>
                      cn(
                        'caps flex items-center justify-between px-3 py-4 text-sm tracking-[0.2em]',
                        isActive ? 'text-gold-ink' : 'text-ink hover:text-gold-ink',
                      )
                    }
                  >
                    {item.label}
                  </NavLink>
                </li>
              ),
            )}
          </ul>
        </nav>
        <Ornament className="mt-6" />
      </Dialog>

      <Dialog open={a11yOpen} onClose={() => setA11yOpen(false)} title="Réglages d’accessibilité">
        <AccessibilitySettings />
        <p className="mt-6 text-sm text-mist">
          Vos réglages sont gardés dans ce navigateur. La page{' '}
          <NavLink to="/accessibility" onClick={() => setA11yOpen(false)} className="text-cyan underline">
            Accessibilité
          </NavLink>{' '}
          détaille tout ce que le musée propose.
        </p>
      </Dialog>
    </header>
  );
}

/** Fil d'or qui avance avec la lecture de la page. */
function ScrollProgress({ visible }: { visible: boolean }) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });
  return (
    <motion.div
      aria-hidden="true"
      className={cn(
        'absolute inset-x-0 bottom-0 h-[2px] origin-left bg-linear-to-r from-[#8a6420] via-[#e3c77f] to-[#f1dc9e] transition-opacity duration-500',
        visible ? 'opacity-100' : 'opacity-0',
      )}
      style={{ scaleX }}
    />
  );
}
