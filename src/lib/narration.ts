/**
 * Voix du narrateur « Le Conteur ».
 * Les fichiers audio sont fournis avec le site (Piper, voix fr_FR « tom »), donc la voix
 * est la même sur tous les appareils. Si un fichier manque ou refuse de jouer,
 * la voix du navigateur (Web Speech API) prend le relais avec le même texte.
 *
 * Chaque œuvre a un seul fichier : la version courte (année, titre, résumé) puis,
 * après une pause, le problème, l'impact et l'histoire. `cut` marque cette pause :
 * la visite guidée s'arrête là, la fiche lit tout.
 */
import { speak, speechSupported, stopSpeaking } from './speech';
import meta from '../assets/narration/meta.json';

const FILES = import.meta.glob<string>('../assets/narration/*.mp3', { eager: true, import: 'default' });
const URLS: Record<string, string> = {};
for (const [path, url] of Object.entries(FILES)) {
  const id = path.split('/').pop()!.replace(/\.mp3$/, '');
  URLS[id] = url;
}
const CUTS = meta as Record<string, { duration: number; cut: number | null }>;

export type NarrationKind = 'court' | 'fiche';

export const NARRATOR_CREDIT = 'Voix : Piper (Open Home Foundation, GPL-3.0), modèle fr_FR « tom » (Tjiho, AGPL-3.0)';

let audio: HTMLAudioElement | null = null;
let session = 0;
let unlocked = false;
let idleWaiters: Array<() => void> = [];

function element() {
  if (!audio && typeof Audio !== 'undefined') {
    audio = new Audio();
    audio.preload = 'auto';
  }
  return audio;
}

function settleIdle() {
  const waiters = idleWaiters;
  idleWaiters = [];
  waiters.forEach((w) => w());
}

/** Une narration enregistrée existe-t-elle pour cette clé ? */
export const hasNarration = (id: string) => id in URLS;

/** Le site peut-il faire parler le narrateur (fichier audio ou voix du navigateur) ? */
export const narrationSupported = () => typeof Audio !== 'undefined' || speechSupported();

/**
 * À appeler dans un clic : certains téléphones (iOS) n'autorisent ensuite
 * le son déclenché sans clic, comme l'enchaînement de la visite guidée,
 * que si l'élément audio a déjà joué une fois pendant un geste.
 */
export function primeNarration() {
  const el = element();
  if (!el || unlocked || !URLS.intro) return;
  unlocked = true;
  if (!el.src) el.src = URLS.intro;
  el.muted = true;
  el.play()
    .then(() => {
      if (el.muted) {
        el.pause();
        el.muted = false;
      }
    })
    .catch(() => {
      el.muted = false;
      unlocked = false;
    });
}

function halt() {
  session += 1;
  stopSpeaking();
  const el = audio;
  if (el && !el.paused) el.pause();
}

function busy() {
  return Boolean((audio && !audio.paused && !audio.muted) || (speechSupported() && window.speechSynthesis.speaking));
}

/**
 * Arrête la narration en cours, sans appeler son `onEnd`.
 * Ceux qui attendaient le silence (`whenNarrationIdle`) sont prévenus juste après,
 * si rien d'autre n'a repris la parole entre-temps.
 */
export function stopNarration() {
  halt();
  window.setTimeout(() => {
    if (!busy()) settleIdle();
  }, 0);
}

/**
 * Joue la narration d'une œuvre (ou l'introduction, clé « intro »).
 * `fallbackText` est lu par la voix du navigateur si l'audio ne part pas.
 * `onEnd` est appelé une fois, à la fin naturelle ou en cas d'échec ; jamais après `stopNarration`.
 */
export function playNarration(id: string, kind: NarrationKind, fallbackText: string, onEnd?: () => void) {
  halt();
  const token = session;
  let done = false;
  const finish = () => {
    if (done || token !== session) return;
    done = true;
    cleanup();
    onEnd?.();
    settleIdle();
  };
  let fellBack = false;
  const fallback = () => {
    if (done || fellBack || token !== session) return;
    fellBack = true;
    cleanup();
    if (!speak(fallbackText, finish)) finish();
  };

  const el = element();
  const url = URLS[id];
  const cut = kind === 'court' ? CUTS[id]?.cut ?? null : null;
  let raf = 0;
  const check = () => {
    if (token !== session || !el) return;
    if (cut !== null && el.currentTime >= cut) {
      el.pause();
      finish();
      return;
    }
    raf = requestAnimationFrame(check);
  };
  const onTime = () => {
    if (el && cut !== null && el.currentTime >= cut) {
      el.pause();
      finish();
    }
  };
  function cleanup() {
    cancelAnimationFrame(raf);
    if (!el) return;
    el.removeEventListener('ended', finish);
    el.removeEventListener('error', fallback);
    el.removeEventListener('timeupdate', onTime);
  }

  if (!el || !url) {
    fallback();
    return;
  }
  el.muted = false;
  if (!el.src.endsWith(url)) el.src = url;
  el.currentTime = 0;
  el.addEventListener('ended', finish);
  el.addEventListener('error', fallback);
  el.addEventListener('timeupdate', onTime);
  el.play()
    .then(() => {
      unlocked = true;
      if (cut !== null) raf = requestAnimationFrame(check);
    })
    .catch(fallback);
}

/** Appelle `run` dès que plus rien ne parle (tout de suite si rien ne parle). Renvoie une fonction d'annulation. */
export function whenNarrationIdle(run: () => void) {
  let cancelled = false;
  const go = () => {
    if (!cancelled) run();
  };
  if (!busy()) {
    queueMicrotask(go);
  } else {
    idleWaiters.push(go);
  }
  return () => {
    cancelled = true;
  };
}

/** Textes de secours, identiques aux enregistrements. */
export function narrationText(
  exhibit: { year: number; title: string; status: string; summary: string; problem: string; impact: string; story: string },
  kind: NarrationKind,
) {
  const verdict = exhibit.status === 'imagined' ? ' Attention : ceci est un futur imaginé.' : '';
  const short = `${exhibit.year}. ${exhibit.title}.${verdict} ${exhibit.summary}`;
  if (kind === 'court') return short;
  return `${short} Le problème. ${exhibit.problem} L'impact. ${exhibit.impact} L'histoire. ${exhibit.story}`;
}

export const INTRO_TEXT =
  "Bienvenue au musée HUMANÉA. Ici, vingt ans de réussites vérifiées rencontrent vingt ans d'avenir imaginé. " +
  "Des vaccins aux télescopes, des forêts aux étoiles, chaque œuvre raconte ce que l'humanité a su faire, et ce qu'elle pourrait faire demain. " +
  'Suivez-moi. La visite commence.';
