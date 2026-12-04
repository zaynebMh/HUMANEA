import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useMuseumStore } from '../../store/useMuseumStore';

/**
 * Animations au défilement, sur toutes les pages : quand un élément entre à l'écran,
 * les titres se dévoilent comme un rideau, les cartes et les images montent en douceur
 * (en cascade dans une grille) et les filets dorés se dessinent depuis le centre.
 * Rien n'est animé si l'on a choisi de réduire les animations.
 */
const SELECTOR = [
  'h1',
  'h2',
  'h3',
  'article',
  'figure',
  '.glass',
  'dl',
  '.arch',
  '.gold-rule',
  '[data-reveal]',
].join(',');

const EXCLUDE = '[data-no-reveal], dialog, form, header, footer, [role="dialog"], [aria-live]';

function kindOf(el: Element) {
  if (el.classList.contains('gold-rule')) return 'sr-draw';
  if (/^H[1-3]$/.test(el.tagName)) return 'sr-mask';
  return 'sr-up';
}

export function ScrollReveal() {
  const { pathname } = useLocation();
  const reduce = useMuseumStore((s) => s.settings.reduceMotion);

  useEffect(() => {
    const main = document.getElementById('contenu');
    if (!main || reduce || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add('sr-in');
          io.unobserve(e.target);
        });
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0 },
    );

    const tag = (root: ParentNode) => {
      root.querySelectorAll(SELECTOR).forEach((el) => {
        if (!(el instanceof HTMLElement) || el.dataset.sr) return;
        if (el.closest(EXCLUDE)) return;
        if (el.parentElement?.closest('.sr')) return; // déjà animé avec son parent
        el.dataset.sr = '1';
        // Cascade : les éléments frères d'une grille ou d'une liste arrivent l'un après l'autre.
        const li = el.closest('li');
        const host = li && main.contains(li) ? li : el;
        const siblings = host.parentElement ? Array.from(host.parentElement.children) : [];
        const index = Math.max(0, siblings.indexOf(host));
        if (siblings.length > 1) el.style.setProperty('--sr-d', `${(index % 6) * 80}ms`);
        el.classList.add('sr', kindOf(el));
        io.observe(el);
      });
    };

    // On attend que la page (chargée à la demande) soit rendue.
    const start = window.setTimeout(() => tag(main), 30);
    const mo = new MutationObserver((records) => {
      for (const r of records) {
        r.addedNodes.forEach((n) => {
          if (n instanceof HTMLElement) {
            if (n.matches(SELECTOR)) tag(n.parentElement ?? main);
            else tag(n);
          }
        });
      }
    });
    mo.observe(main, { childList: true, subtree: true });

    return () => {
      window.clearTimeout(start);
      mo.disconnect();
      io.disconnect();
      // Au changement de page ou de réglage, tout reste visible.
      main.querySelectorAll('.sr').forEach((el) => el.classList.add('sr-in'));
    };
  }, [pathname, reduce]);

  return null;
}
