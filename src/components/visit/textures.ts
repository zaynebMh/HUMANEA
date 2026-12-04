import * as THREE from 'three';
import { exhibitPhoto } from '../../data/photos';
import type { Exhibit, Room } from '../../types';
import { roman } from './roman';

/**
 * Les textures de la visite sont dessinées dans des <canvas> : les vraies photographies des œuvres,
 * recadrées au format des cadres, et les cartels écrits avec les polices du site.
 */

const FONTS = {
  display: '"Bodoni Moda Variable", "Bodoni Moda", Georgia, serif',
  caps: '"Cinzel Variable", "Cinzel", Georgia, serif',
  body: '"Newsreader Variable", "Newsreader", Georgia, serif',
};

/** Attend que les polices soient prêtes, sinon le canvas dessinerait avec une police de secours. */
export async function loadCanvasFonts() {
  if (typeof document === 'undefined' || !document.fonts) return;
  await Promise.allSettled([
    document.fonts.load(`700 48px ${FONTS.display}`),
    document.fonts.load(`600 24px ${FONTS.caps}`),
    document.fonts.load(`400 22px ${FONTS.body}`),
    document.fonts.load(`italic 400 22px ${FONTS.body}`),
  ]);
}

/** Crée un canvas ; `scale` réduit la mémoire graphique sans changer les coordonnées de dessin. */
function canvas(w: number, h: number, scale = 1) {
  const c = document.createElement('canvas');
  c.width = Math.round(w * scale);
  c.height = Math.round(h * scale);
  const ctx = c.getContext('2d')!;
  if (scale !== 1) ctx.scale(scale, scale);
  return { c, ctx };
}

/** Les cartels sont nombreux : on les dessine à 80 % pour économiser la mémoire. */
const CARTEL_SCALE = 0.8;

function toTexture(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = w;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function goldGradient(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const g = ctx.createLinearGradient(0, 0, w, h);
  g.addColorStop(0, '#f1dc9e');
  g.addColorStop(0.5, '#c9a24a');
  g.addColorStop(1, '#8a6420');
  return g;
}

/** Le tableau : la vraie photographie de l'œuvre, recadrée au format du cadre. */
export async function paintingTexture(exhibit: Exhibit): Promise<THREE.CanvasTexture> {
  const img = new Image();
  img.decoding = 'async';
  img.src = exhibitPhoto(exhibit).src;
  await img.decode();
  const W = 640;
  const H = 400;
  const { c, ctx } = canvas(W, H);
  const scale = Math.max(W / img.naturalWidth, H / img.naturalHeight);
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  ctx.drawImage(img, (W - w) / 2, (H - h) / 2, w, h);
  return toTexture(c);
}

/** Si une photo ne se charge pas, on peint une toile simple avec le titre. */
export function fallbackPaintingTexture(exhibit: Exhibit, room: Room): THREE.CanvasTexture {
  const { c, ctx } = canvas(512, 320);
  const g = ctx.createLinearGradient(0, 0, 512, 320);
  g.addColorStop(0, room.accent);
  g.addColorStop(1, room.accent2);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 320);
  ctx.strokeStyle = goldGradient(ctx, 512, 320);
  ctx.lineWidth = 4;
  ctx.strokeRect(12, 12, 488, 296);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fffaf0';
  ctx.font = `700 34px ${FONTS.display}`;
  wrap(ctx, exhibit.title, 420)
    .slice(0, 3)
    .forEach((line, i) => ctx.fillText(line, 256, 140 + i * 40));
  ctx.font = `600 22px ${FONTS.caps}`;
  ctx.fillText(String(exhibit.year), 256, 92);
  return toTexture(c);
}

/** Tableau voilé : l'œuvre n'a pas encore eu lieu à l'année choisie. */
export function veiledTexture(): THREE.CanvasTexture {
  const { c, ctx } = canvas(640, 400, 0.8);
  const g = ctx.createLinearGradient(0, 0, 0, 400);
  g.addColorStop(0, '#2a3550');
  g.addColorStop(1, '#151d33');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 640, 400);
  // plis du voile
  for (let i = 0; i < 14; i++) {
    ctx.strokeStyle = `rgba(241, 233, 214, ${0.04 + (i % 3) * 0.02})`;
    ctx.lineWidth = 18;
    ctx.beginPath();
    ctx.moveTo(i * 50 - 40, 0);
    ctx.bezierCurveTo(i * 50 + 10, 140, i * 50 - 30, 260, i * 50 + 20, 400);
    ctx.stroke();
  }
  ctx.strokeStyle = goldGradient(ctx, 640, 400);
  ctx.lineWidth = 3;
  ctx.strokeRect(14, 14, 612, 372);
  // sablier
  ctx.fillStyle = '#d9b56a';
  ctx.beginPath();
  ctx.moveTo(290, 140);
  ctx.lineTo(350, 140);
  ctx.lineTo(320, 200);
  ctx.closePath();
  ctx.moveTo(290, 260);
  ctx.lineTo(350, 260);
  ctx.lineTo(320, 200);
  ctx.closePath();
  ctx.fill();
  ctx.font = `600 22px ${FONTS.caps}`;
  ctx.textAlign = 'center';
  ctx.letterSpacing = '6px';
  ctx.fillText('ŒUVRE À VENIR', 320, 312);
  return toTexture(c);
}

/** Le cartel : la plaque d'information à côté de l'œuvre, comme dans un vrai musée. */
export function cartelTexture(exhibit: Exhibit, room: Room, pigment: string): THREE.CanvasTexture {
  const W = 760;
  const H = 448;
  const { c, ctx } = canvas(W, H, CARTEL_SCALE);
  ctx.fillStyle = '#fbf7ee';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = goldGradient(ctx, W, H);
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, W - 20, H - 20);
  ctx.lineWidth = 1.5;
  ctx.strokeRect(22, 22, W - 44, H - 44);

  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = pigment;
  ctx.font = `600 26px ${FONTS.caps}`;
  ctx.letterSpacing = '5px';
  ctx.fillText(`SALLE ${room.numeral}  ·  ${exhibit.year}`, 50, 76);

  ctx.letterSpacing = '0px';
  ctx.fillStyle = '#0f1b2d';
  ctx.font = `700 42px ${FONTS.display}`;
  const title = wrap(ctx, exhibit.title, W - 100).slice(0, 3);
  title.forEach((line, i) => ctx.fillText(line, 50, 136 + i * 48));

  const after = 136 + title.length * 48 + 6;
  ctx.fillStyle = '#7d5a12';
  ctx.font = `italic 400 26px ${FONTS.body}`;
  ctx.fillText(exhibit.category, 50, after);

  ctx.fillStyle = '#3d3628';
  ctx.font = `400 25px ${FONTS.body}`;
  const summary = wrap(ctx, exhibit.summary, W - 100);
  const room4 = Math.max(0, Math.floor((H - 70 - after) / 32));
  summary.slice(0, room4).forEach((line, i, arr) => {
    const text = i === arr.length - 1 && summary.length > arr.length ? `${line.replace(/[,.;:]?$/, '')}…` : line;
    ctx.fillText(text, 50, after + 40 + i * 32);
  });

  // statut : sceau ou esquisse
  const verified = exhibit.status === 'verified';
  ctx.font = `600 20px ${FONTS.caps}`;
  ctx.letterSpacing = '3px';
  const label = verified ? 'RÉUSSITE VÉRIFIÉE' : 'FUTUR IMAGINÉ';
  const lw = ctx.measureText(label).width + 40;
  ctx.fillStyle = verified ? 'rgba(31, 91, 138, 0.1)' : 'rgba(79, 63, 154, 0.1)';
  ctx.strokeStyle = verified ? '#1f5b8a' : '#4f3f9a';
  ctx.setLineDash(verified ? [] : [6, 5]);
  ctx.lineWidth = 2;
  const bx = W - 50 - lw;
  const by = H - 70;
  ctx.beginPath();
  ctx.roundRect(bx, by - 28, lw, 40, 20);
  ctx.fill();
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = verified ? '#1f5b8a' : '#4f3f9a';
  ctx.fillText(label, bx + 20, by);
  return toTexture(c);
}

/** Cartel voilé pour une œuvre à venir. */
export function veiledCartelTexture(year: number): THREE.CanvasTexture {
  const W = 760;
  const H = 448;
  const { c, ctx } = canvas(W, H, CARTEL_SCALE);
  ctx.fillStyle = '#efe7d8';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = goldGradient(ctx, W, H);
  ctx.lineWidth = 6;
  ctx.strokeRect(10, 10, W - 20, H - 20);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7d5a12';
  ctx.font = `600 28px ${FONTS.caps}`;
  ctx.letterSpacing = '6px';
  ctx.fillText('À VENIR', W / 2, 190);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = '#3d3628';
  ctx.font = `italic 400 28px ${FONTS.body}`;
  ctx.fillText(`Cette réussite n’a pas encore eu lieu en ${year}.`, W / 2, 250);
  ctx.fillText('Avancez dans le temps pour la découvrir.', W / 2, 290);
  return toTexture(c);
}

/** Écrit une ligne centrée en réduisant la police si elle déborde. */
function fitText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, maxWidth: number, font: (px: number) => string, size: number) {
  let px = size;
  ctx.font = font(px);
  while (ctx.measureText(text).width > maxWidth && px > 12) {
    px -= 2;
    ctx.font = font(px);
  }
  ctx.fillText(text, x, y);
}

/** Inscription gravée au-dessus de l'arche de chaque salle. */
export function inscriptionTexture(room: Room): THREE.CanvasTexture {
  const W = 1400;
  const H = 260;
  const { c, ctx } = canvas(W, H);
  ctx.fillStyle = '#0f1b2d';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = goldGradient(ctx, W, H);
  ctx.lineWidth = 8;
  ctx.strokeRect(14, 14, W - 28, H - 28);
  ctx.lineWidth = 2;
  ctx.strokeRect(32, 32, W - 64, H - 64);
  ctx.textAlign = 'center';
  ctx.fillStyle = goldGradient(ctx, W, H);
  ctx.letterSpacing = '14px';
  fitText(ctx, `SALLE ${room.numeral} · ${room.pigment.toUpperCase()}`, W / 2, 92, W - 160, (px) => `600 ${px}px ${FONTS.caps}`, 34);
  ctx.letterSpacing = '6px';
  fitText(ctx, room.nameFr.toUpperCase(), W / 2, 162, W - 140, (px) => `700 ${px}px ${FONTS.caps}`, 60);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = '#e3c77f';
  fitText(ctx, room.tagline, W / 2, 216, W - 200, (px) => `italic 400 ${px}px ${FONTS.body}`, 32);
  return toTexture(c);
}

/** Médaillon de sol du vestibule : l'année choisie, en chiffres romains. */
export function medallionTexture(year: number): THREE.CanvasTexture {
  const S = 768;
  const { c, ctx } = canvas(S, S);
  const r = S / 2;
  ctx.translate(r, r);
  const g = ctx.createRadialGradient(0, 0, 40, 0, 0, r);
  g.addColorStop(0, '#16233d');
  g.addColorStop(1, '#0c1628');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, r - 4, 0, Math.PI * 2);
  ctx.fill();
  const gold = goldGradient(ctx, S, S);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(0, 0, r - 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, r - 40, 0, Math.PI * 2);
  ctx.stroke();
  // rayons de la rose des vents
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const inner = i % 10 === 0 ? r - 92 : r - 64;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * inner, Math.sin(a) * inner);
    ctx.lineTo(Math.cos(a) * (r - 44), Math.sin(a) * (r - 44));
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e3c77f';
  ctx.font = `600 34px ${FONTS.caps}`;
  ctx.letterSpacing = '12px';
  ctx.fillText('ANNO', 0, -88);
  ctx.fillStyle = gold;
  ctx.font = `700 ${year >= 2038 ? 92 : 104}px ${FONTS.caps}`;
  ctx.letterSpacing = '6px';
  ctx.fillText(roman(year), 0, 24);
  ctx.fillStyle = '#f1e9d6';
  ctx.font = `italic 400 54px ${FONTS.body}`;
  ctx.letterSpacing = '0px';
  ctx.fillText(String(year), 0, 104);
  return toTexture(c);
}

/** Plaque du mur du fond : l'année et le nom de l'ambiance. */
export function yearPlaqueTexture(year: number, vibe: string): THREE.CanvasTexture {
  const W = 1200;
  const H = 300;
  const { c, ctx } = canvas(W, H);
  ctx.fillStyle = '#0f1b2d';
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = goldGradient(ctx, W, H);
  ctx.lineWidth = 8;
  ctx.strokeRect(12, 12, W - 24, H - 24);
  ctx.lineWidth = 2;
  ctx.strokeRect(30, 30, W - 60, H - 60);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e3c77f';
  ctx.font = `600 34px ${FONTS.caps}`;
  ctx.letterSpacing = '14px';
  ctx.fillText(`ANNO ${roman(year)}`, W / 2, 96);
  ctx.fillStyle = '#f1e9d6';
  ctx.font = `700 78px ${FONTS.display}`;
  ctx.letterSpacing = '0px';
  ctx.fillText(`${year} · ${vibe}`, W / 2, 182);
  ctx.fillStyle = '#e3c77f';
  ctx.font = `italic 400 34px ${FONTS.body}`;
  ctx.fillText('The future is our greatest achievement.', W / 2, 240);
  return toTexture(c);
}

/** Halo radial pour les lueurs additives (œuvres nouvelles, futur imaginé). */
export function haloTexture(): THREE.CanvasTexture {
  const { c, ctx } = canvas(256, 256);
  const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 128);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.45)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  return toTexture(c);
}

/** Dégradé vertical pour les puits de lumière (alphaMap : blanc en haut, noir en bas). */
export function beamTexture(): THREE.CanvasTexture {
  const { c, ctx } = canvas(4, 128);
  const g = ctx.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#ffffff');
  g.addColorStop(0.55, '#7a7a7a');
  g.addColorStop(1, '#000000');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 128);
  const t = toTexture(c);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}
