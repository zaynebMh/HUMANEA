import { useEffect, useRef, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useDocumentTitle } from '../../hooks/useMuseumEffects';
import { cn } from '../../lib/utils';
import { Ornament } from './Logo';

let firstPage = true;

interface PageProps {
  title: string;
  children: ReactNode;
  className?: string;
}

/**
 * Enveloppe de chaque page : titre du document, fondu d'entrée,
 * et focus déplacé sur le titre principal pour les lecteurs d'écran.
 */
export function Page({ title, children, className }: PageProps) {
  useDocumentTitle(title);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (firstPage) {
      firstPage = false;
      return;
    }
    const h1 = ref.current?.querySelector('h1');
    if (h1) {
      h1.setAttribute('tabindex', '-1');
      h1.focus({ preventScroll: true });
    }
  }, []);

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.35 }}
      className={cn('pb-24', className)}
    >
      {children}
    </motion.div>
  );
}

export function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('mx-auto w-full max-w-7xl px-5 sm:px-8', className)}>{children}</div>;
}

/** En-tête de page sobre : un titre et un paragraphe, sans étiquette décorative. */
export function PageHeader({
  title,
  titleLang,
  lead,
  children,
}: {
  title: string;
  titleLang?: string;
  lead: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Container className="pt-14 pb-10 sm:pt-20">
      <h1 lang={titleLang} className="text-[clamp(2.5rem,6.5vw,5rem)] leading-[1] font-semibold outline-none">
        {title}
      </h1>
      <Ornament className="mt-6 max-w-xs" />
      <div className="mt-6 max-w-2xl text-[1.15rem] leading-relaxed text-mist">{lead}</div>
      {children}
    </Container>
  );
}
