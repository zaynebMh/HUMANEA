#!/usr/bin/env python3
"""
Régénère la voix du Conteur (src/assets/narration/*.mp3 et meta.json).

Prérequis : Python 3.10+, ffmpeg, `pip install piper-tts`, et le modèle
fr_FR-tom-medium (.onnx + .onnx.json) téléchargé depuis
https://huggingface.co/rhasspy/piper-voices/tree/main/fr/fr_FR/tom/medium

1. Exporter les œuvres en JSON (depuis la racine du projet) :
     npx esbuild src/data/exhibits.ts --bundle --format=esm --platform=node \\
       --loader:.webp=empty --outfile=/tmp/ex.mjs
     node -e "import('/tmp/ex.mjs').then(m => console.log(JSON.stringify(m.EXHIBITS.map(\\
       ({id, title, year, status, summary, problem, impact, story}) => \\
       ({id, title, year, status, summary, problem, impact, story})))))" > /tmp/exhibits.json
2. Lancer :
     python3 scripts/narration.py /tmp/exhibits.json chemin/vers/fr_FR-tom-medium.onnx [id ...]
   Sans id, tout est régénéré ; avec des id, seulement ces œuvres (« intro » pour l'accueil).
"""
import concurrent.futures as cf
import json
import os
import re
import subprocess
import sys
import tempfile

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'assets', 'narration')

# Sigles et noms que la voix lit mal tels quels.
FIX = [
    (r'\bCRISPR-Cas9\b', 'Crisper Cas 9'), (r'\bCRISPR\b', 'Crisper'), (r'\bCASP(\d+)', r'Casp \1'),
    (r'\bCOP(\d+)', r'COP \1'), (r'\bM87\b', 'M 87'), (r'\bR21\b', 'R 21'), (r'\bCO2\b', 'C O 2'),
    (r'\bJPL-Caltech\b', 'J P L Caltech'), (r'\bMOOC\b', 'mouc'), (r'\bIA\b', 'I A'), (r'\bARN\b', 'A R N'),
    (r'\bADN\b', 'A D N'), (r'\bOMSA\b', 'O M S A'), (r'\bOMS\b', 'O M S'), (r'\bOMM\b', 'O M M'),
    (r'\bOIE\b', 'O I E'), (r'\bHPV\b', 'H P V'), (r'\bFDA\b', 'F D A'), (r'\bFAO\b', 'F A O'),
    (r'\bPNUE\b', 'P N U E'), (r'\bBBNJ\b', 'B B N J'), (r'\bRTS\b', 'R T S'), (r'\bLED\b', 'L E D'),
    (r'\bESA\b', 'E S A'), (r'°C', ' degrés'), (r'HUMANÉA', 'Humané a'),
]

# Le timbre du Conteur : voix abaissée d'environ un ton, tempo rétabli, chaleur et présence, volume normalisé.
CHAIN = ('asetrate=41013,aresample=44100,atempo=1.13,highpass=f=70,equalizer=f=120:t=q:w=1:g=3,'
         'equalizer=f=3500:t=q:w=1.2:g=2.5,acompressor=threshold=-20dB:ratio=3:attack=5:release=80:makeup=3,'
         'loudnorm=I=-16:TP=-1.5:LRA=7,aresample=22050')
FACTOR = (44100 / 41013) / 1.13  # effet de la chaîne sur la durée
PAUSE = 0.7  # silence entre la version courte et la suite

INTRO = ("Bienvenue au musée HUMANÉA. Ici, vingt ans de réussites vérifiées rencontrent vingt ans d'avenir imaginé. "
         "Des vaccins aux télescopes, des forêts aux étoiles, chaque œuvre raconte ce que l'humanité a su faire, "
         "et ce qu'elle pourrait faire demain. Suivez-moi. La visite commence.")


def say(text):
    for a, b in FIX:
        text = re.sub(a, b, text)
    return re.sub(r'\s+', ' ', text).strip()


def duration(path):
    out = subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path])
    return float(out.decode())


def main():
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    exhibits, model, only = sys.argv[1], sys.argv[2], set(sys.argv[3:])
    tmp = tempfile.mkdtemp(prefix='conteur-')

    def piper(text, wav):
        subprocess.run([sys.executable, '-m', 'piper', '-m', model, '-f', wav, '--length-scale', '0.95',
                        '--sentence-silence', '0.3'], input=say(text).encode(), check=True, capture_output=True)

    def build(item):
        key, short, rest = item
        wa, wb, out = f'{tmp}/{key}-a.wav', f'{tmp}/{key}-b.wav', os.path.join(OUT, f'{key}.mp3')
        piper(short, wa)
        if rest:
            piper(rest, wb)
            cmd = ['ffmpeg', '-v', 'error', '-y', '-i', wa, '-i', wb, '-filter_complex',
                   f'[0:a]apad=pad_dur={PAUSE}[a0];[a0][1:a]concat=n=2:v=0:a=1,{CHAIN}']
        else:
            cmd = ['ffmpeg', '-v', 'error', '-y', '-i', wa, '-af', CHAIN]
        subprocess.run(cmd + ['-ac', '1', '-c:a', 'libmp3lame', '-b:a', '40k', out], check=True)
        cut = round((duration(wa) + PAUSE / 2) * FACTOR, 2) if rest else None
        return key, round(duration(out), 2), cut

    items = []
    for e in json.load(open(exhibits, encoding='utf-8')):
        verdict = ' Attention : ceci est un futur imaginé.' if e['status'] == 'imagined' else ''
        short = f"{e['year']}. {e['title']}.{verdict} {e['summary']}"
        rest = f"Le problème. {e['problem']} L'impact. {e['impact']} L'histoire. {e['story']}"
        items.append((e['id'], short, rest))
    items.append(('intro', INTRO, None))
    if only:
        items = [i for i in items if i[0] in only]

    meta_path = os.path.join(OUT, 'meta.json')
    meta = json.load(open(meta_path)) if os.path.exists(meta_path) else {}
    with cf.ThreadPoolExecutor(2) as pool:
        for key, dur, cut in pool.map(build, items):
            meta[key] = {'duration': dur, 'cut': cut}
            print(f'{key}: {dur} s' + (f', version courte {cut} s' if cut else ''))
    json.dump(meta, open(meta_path, 'w'), indent=1)


if __name__ == '__main__':
    main()
