/**
 * Ambiance sonore générée en direct (Web Audio) : aucune piste à télécharger.
 * Chaque époque a son accord — matin clair en 2006, plein jour en 2016, présent
 * en suspens en 2026, crépuscule chaud en 2036, nuit scintillante en 2046 — et
 * les notes glissent doucement de l'une à l'autre quand on change d'année.
 */

interface Chord {
  year: number;
  notes: [number, number, number, number];
  /** Fréquence de coupure : plus elle est haute, plus le son est lumineux. */
  cutoff: number;
  /** Scintillement aigu (étoiles). */
  shimmer: number;
}

const CHORDS: Chord[] = [
  { year: 2006, notes: [130.81, 196.0, 293.66, 329.63], cutoff: 950, shimmer: 0 }, // Do add9
  { year: 2016, notes: [174.61, 261.63, 392.0, 493.88], cutoff: 1500, shimmer: 0 }, // Fa lydien
  { year: 2026, notes: [110.0, 164.81, 246.94, 261.63], cutoff: 1150, shimmer: 0.15 }, // La m9
  { year: 2036, notes: [146.83, 220.0, 277.18, 369.99], cutoff: 820, shimmer: 0.35 }, // Ré maj7
  { year: 2046, notes: [155.56, 233.08, 349.23, 392.0], cutoff: 2100, shimmer: 1 }, // Mi♭ maj9
];

const nearest = (year: number) =>
  CHORDS.reduce((best, c) => (Math.abs(c.year - year) < Math.abs(best.year - year) ? c : best), CHORDS[0]);

export class Ambience {
  private ctx: AudioContext;
  private master: GainNode;
  private filter: BiquadFilterNode;
  private voices: { osc: OscillatorNode; twin: OscillatorNode }[] = [];
  private shimmer: { osc: OscillatorNode; gain: GainNode };
  private lfo: OscillatorNode;

  constructor(year: number) {
    const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new Ctx();
    const ctx = this.ctx;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.Q.value = 0.7;
    this.filter.connect(this.master);
    this.master.connect(ctx.destination);

    // Respiration lente du filtre.
    this.lfo = ctx.createOscillator();
    this.lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 220;
    this.lfo.connect(lfoGain).connect(this.filter.frequency);
    this.lfo.start();

    const chord = nearest(year);
    chord.notes.forEach((f, i) => {
      const gain = ctx.createGain();
      gain.gain.value = i === 0 ? 0.32 : 0.22;
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = f;
      const twin = ctx.createOscillator();
      twin.type = 'triangle';
      twin.frequency.value = f;
      twin.detune.value = 7 + i * 2;
      const twinGain = ctx.createGain();
      twinGain.gain.value = 0.35;
      osc.connect(gain);
      twin.connect(twinGain).connect(gain);
      gain.connect(this.filter);
      osc.start();
      twin.start();
      this.voices.push({ osc, twin });
    });

    const sOsc = ctx.createOscillator();
    sOsc.type = 'sine';
    sOsc.frequency.value = chord.notes[3] * 4;
    const sGain = ctx.createGain();
    sGain.gain.value = 0;
    const trem = ctx.createOscillator();
    trem.frequency.value = 5.5;
    const tremGain = ctx.createGain();
    tremGain.gain.value = 0.012;
    trem.connect(tremGain).connect(sGain.gain);
    trem.start();
    sOsc.connect(sGain).connect(this.master);
    sOsc.start();
    this.shimmer = { osc: sOsc, gain: sGain };

    this.setYear(year, 0.01);
  }

  async start() {
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    this.master.gain.setTargetAtTime(0.055, this.ctx.currentTime, 1.2);
  }

  /** Glisse vers l'accord de l'époque choisie. */
  setYear(year: number, glide = 1.4) {
    const chord = nearest(year);
    const t = this.ctx.currentTime;
    this.voices.forEach((v, i) => {
      v.osc.frequency.setTargetAtTime(chord.notes[i], t, glide);
      v.twin.frequency.setTargetAtTime(chord.notes[i], t, glide);
    });
    this.filter.frequency.setTargetAtTime(chord.cutoff, t, glide);
    this.shimmer.osc.frequency.setTargetAtTime(chord.notes[3] * 4, t, glide);
    this.shimmer.gain.gain.setTargetAtTime(chord.shimmer * 0.02, t, glide);
  }

  /** Baisse le son pendant que l'audioguide parle. */
  duck(on: boolean) {
    this.master.gain.setTargetAtTime(on ? 0.018 : 0.055, this.ctx.currentTime, 0.4);
  }

  async stop() {
    this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3);
    await new Promise((r) => setTimeout(r, 900));
    await this.ctx.close().catch(() => undefined);
  }
}

export const ambienceSupported = () =>
  typeof window !== 'undefined' &&
  ('AudioContext' in window || 'webkitAudioContext' in (window as unknown as Record<string, unknown>));
