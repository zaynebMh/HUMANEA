import {
  ArrowCounterClockwiseIcon as RotateCcw,
} from '@phosphor-icons/react';
import { useMuseumStore } from '../../store/useMuseumStore';
import { Segmented, Switch } from '../ui/Controls';
import type { Settings } from '../../types';

const SIZES: { value: `${Settings['fontScale']}`; label: string }[] = [
  { value: '0', label: '100 %' },
  { value: '1', label: '112 %' },
  { value: '2', label: '125 %' },
  { value: '3', label: '140 %' },
];

export function AccessibilitySettings() {
  const settings = useMuseumStore((s) => s.settings);
  const update = useMuseumStore((s) => s.updateSettings);
  const reset = useMuseumStore((s) => s.resetSettings);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <p className="mb-2 font-semibold" aria-hidden="true">
          Thème
        </p>
        <Segmented
          label="Thème"
          value={settings.theme}
          options={[
            { value: 'light', label: 'Jour' },
            { value: 'dark', label: 'Nuit' },
          ]}
          onChange={(v) => update({ theme: v })}
        />
      </div>
      <div>
        <p className="mb-2 font-semibold" aria-hidden="true">
          Taille du texte
        </p>
        <Segmented
          label="Taille du texte"
          value={`${settings.fontScale}`}
          options={SIZES}
          onChange={(v) => update({ fontScale: Number(v) as Settings['fontScale'] })}
          className="flex-wrap"
        />
      </div>
      <Switch
        checked={settings.reduceMotion}
        onChange={(v) => update({ reduceMotion: v })}
        label="Réduire les animations"
        description="Coupe le portail animé, les fondus et les défilements."
      />
      <Switch
        checked={settings.highContrast}
        onChange={(v) => update({ highContrast: v })}
        label="Contraste renforcé"
        description="Textes plus clairs, bordures visibles, fonds opaques."
      />
      <Switch
        checked={settings.legibleFont}
        onChange={(v) => update({ legibleFont: v })}
        label="Police très lisible"
        description="Remplace les caractères à empattements par Atkinson Hyperlegible, conçue pour les personnes malvoyantes."
      />
      <Switch
        checked={settings.readableSpacing}
        onChange={(v) => update({ readableSpacing: v })}
        label="Espacement de lecture"
        description="Plus d’espace entre les lettres, les mots et les lignes."
      />
      <button
        type="button"
        onClick={reset}
        className="inline-flex items-center gap-2 self-start rounded-full px-3 py-2 text-sm font-semibold text-mist hover:bg-fill hover:text-ink"
      >
        <RotateCcw className="size-4" aria-hidden="true" />
        Rétablir les réglages d’origine
      </button>
    </div>
  );
}
