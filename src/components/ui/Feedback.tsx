import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  MedalIcon as Award,
  CheckCircleIcon as CircleCheck,
  InfoIcon as Info,
  XIcon as X,
} from '@phosphor-icons/react';
import { Link } from 'react-router-dom';
import { useToastStore } from '../../store/useToastStore';
import { cn } from '../../lib/utils';

export function PageLoader({ label = 'Ouverture de la salle…' }: { label?: string }) {
  return (
    <div role="status" className="flex min-h-[60vh] flex-col items-center justify-center gap-5 text-mist">
      <svg viewBox="0 0 64 64" className="size-16" aria-hidden="true">
        <circle cx="32" cy="32" r="26" fill="none" stroke="rgb(255 255 255 / .1)" strokeWidth="3" />
        <circle
          cx="32"
          cy="32"
          r="26"
          fill="none"
          stroke="#3be8ff"
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray="40 200"
          className="portal-ring portal-ring--c"
        />
        <circle cx="32" cy="32" r="6" fill="#8a5cff" className="portal-core" />
      </svg>
      <p>{label}</p>
    </div>
  );
}

interface EmptyStateProps {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}

export function EmptyState({ title, children, action }: EmptyStateProps) {
  return (
    <div className="glass flex flex-col items-start gap-3 rounded-3xl p-8">
      <h3 className="text-lg">{title}</h3>
      {children && <div className="max-w-prose text-mist">{children}</div>}
      {action}
    </div>
  );
}

interface BoundaryState {
  error: Error | null;
}

/** Empêche une erreur dans une page de faire tomber tout le musée. */
export class ErrorBoundary extends Component<{ children: ReactNode }, BoundaryState> {
  state: BoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('HUMANÉA — erreur de page :', error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div role="alert" className="mx-auto flex min-h-[60vh] max-w-xl flex-col justify-center gap-5 px-6">
        <h1 className="text-3xl">Cette salle n’a pas pu s’ouvrir.</h1>
        <p className="text-mist">
          Un problème est survenu en affichant la page. Réessayez ; si cela continue, revenez à l’accueil.
        </p>
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => this.setState({ error: null })}
            className="h-11 rounded-full bg-ink px-5 font-semibold text-abyss"
          >
            Réessayer
          </button>
          <Link to="/" className="glass inline-flex h-11 items-center rounded-full px-5 font-semibold">
            Revenir à l’accueil
          </Link>
        </div>
      </div>
    );
  }
}

const toneIcon = { info: Info, success: CircleCheck, badge: Award };

export function Toaster() {
  const toasts = useToastStore((s) => s.toasts);
  const dismiss = useToastStore((s) => s.dismiss);
  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-[60] flex flex-col items-center gap-2 px-4 sm:bottom-6 sm:items-end sm:px-6"
    >
      <AnimatePresence initial={false}>
        {toasts.map((t) => {
          const Icon = toneIcon[t.tone];
          return (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.98 }}
              transition={{ duration: 0.25 }}
              className={cn(
                'pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl border border-gold-line bg-night p-4 shadow-[var(--shadow-lift)]',
                t.tone === 'badge' && 'holo',
              )}
            >
              <Icon
                className={cn('mt-0.5 size-5 shrink-0', t.tone === 'badge' ? 'text-gold' : 'text-cyan')}
                aria-hidden="true"
              />
              <div className="flex-1">
                <p className="font-semibold">{t.title}</p>
                {t.description && <p className="text-sm text-mist">{t.description}</p>}
              </div>
              <button
                type="button"
                onClick={() => dismiss(t.id)}
                className="rounded-full p-1 text-mist hover:text-ink"
                aria-label="Fermer la notification"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
