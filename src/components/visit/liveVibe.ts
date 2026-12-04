import { vibeAt, type VibeValues } from './eras';

/** Ambiance courante, amortie vers celle de l'année choisie (partagée par toute la scène). */
export const live: VibeValues = vibeAt(2026);

/** Année « courante » amortie : pilote les décors qui apparaissent ou disparaissent avec le temps. */
export const liveYear = { value: 2026 };
