# HUMANÉA — Le musée des grandes réussites de l’humanité

Projet pour **La Nuit de l'Info 2026**, sujet « Musée des réussites de l'Humanité ».

> Une IA obscure nous a envoyés en 2046. Revenus en 2026, nos souvenirs du futur s'effacent déjà.
> HUMANÉA les rassemble : vingt ans de réussites **vérifiées** (2006–2026), vingt ans d'avenir
> **imaginé** (2027–2046), et une place pour les idées des visiteurs.

## Lancer le projet

Prérequis : Node.js 20.19 ou plus récent (22 recommandé).

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # vérifie les types puis construit dans dist/
npm run preview    # sert le build sur http://localhost:4173
```

Aucune clé d'API, aucun service payant : tout fonctionne en local. Les favoris, la progression,
les scores et les inventions proposées sont gardés dans le `localStorage` du navigateur.

## Déployer

**En ligne : https://zaynebmh.github.io/HUMANEA/**

Chaque push sur `main` reconstruit le site et le publie sur GitHub Pages
(`.github/workflows/deploy.yml`). À faire une seule fois : dans le dépôt, **Settings → Pages →
Build and deployment → Source : GitHub Actions**.

Le dossier `dist/` est un site statique. Le routage utilise des URL en `#/` et `base: './'`,
donc il fonctionne aussi sans configuration sur Netlify, Vercel ou n'importe quel hébergement
(commande `npm run build`, dossier `dist`).

## Ce que contient le musée

| Page | Route | Fonctionnalités |
| --- | --- | --- |
| Accueil | `#/` | La Création d’Adam en plein écran avec un collage de vraies photos, statistiques, un chapitre peint par salle, mission |
| **Visite 3D** | `#/visite` | Musée à parcourir à la première personne ; l'année choisie change les œuvres, les cartels et l'ambiance. URL partageable `?year=&exhibit=` |
| Time Machine | `#/time-machine` | Curseur 2006–2046 (clavier), années précédente/suivante, filtres vérifié/imaginé, sauts d'époque, URL partageable `?year=` |
| Le musée | `#/museum` | 5 salles en arche, recherche plein texte, filtres salle/statut/favoris, tri, URL partageable |
| Salle | `#/museum/:id` | Identité visuelle propre, parcours chronologique avec la frontière 2026, statistiques de visite |
| Fiche | `#/exhibit/:id` | Année, catégorie, description, problème, impact, histoire, source, favori, lecture audio, copie du lien, œuvres voisines |
| Future Challenge | `#/challenge` | Quiz (8 questions), Devine l'invention (6 manches), Chrono-match (3 × 4 associations), XP, niveaux, records, 11 badges |
| Créer le futur | `#/create` | Formulaire validé (résumé d'erreurs, compteurs, doublons), aperçu en direct, galerie filtrable, soutiens, suppression confirmée |
| Passeport | `#/passport` | Niveau, statistiques, favoris, badges, remise à zéro confirmée |
| Accessibilité | `#/accessibility` | Déclaration et réglages |
| Crédits | `#/credits` | Auteur, licence et source de chaque tableau et de chaque photo |

### Direction artistique (tirée du logo HUMANÉA)

- **Matières** : marbre ivoire veiné, encre bleu nuit, feuille d'or ; laurier et filets dorés comme sur le logo.
- **Typographie** : Bodoni Moda (titres, comme les lettres du logo), Cinzel (inscriptions en capitales romaines,
  navigation, boutons), Newsreader (texte courant, dessinée pour l'écran). Option « Police très lisible » (Atkinson Hyperlegible).
- **Pigments des salles** : I lapis-lazuli (technologie), II porphyre (santé), III vert-de-gris (planète),
  IV outremer (espace), V ocre d'or (société).
- **Thème jour** par défaut et **thème nuit** (bouton soleil/lune dans l'en-tête). Le logo a une version nuit.
- **En-tête** : logo centré, navigation en capitales romaines avec soulignement doré, filet d'or à losange ; il se compacte au défilement.
- **Galerie Renaissance** : chaque page s'ouvre sur un chef-d'œuvre en plein écran (Michel-Ange, Léonard de Vinci,
  Rembrandt, Bruegel, Van Gogh, Raphaël, Botticelli) qui bouge lentement (zoom documentaire et parallaxe au défilement),
  avec de grands titres, des lettrines italiques et des bords de papier déchiré entre les sections.
- **Vraies photographies** : les 41 œuvres sont illustrées par de vraies photos (NASA, ESA, CDC, NIH, photographes de
  Wikimedia Commons), posées en collage sur les tableaux. Quand une réussite ne se photographie pas (un algorithme, un
  futur pas encore arrivé), la légende l'indique : « Photo d'illustration » ou « Photo d'aujourd'hui ». Auteurs et licences
  sur la page `#/credits` et sous chaque photo.
- **Le logo HUMANÉA** dans l'en-tête (version nuit en lettres ivoire) et dans le pied de page.
- **3D temps réel** (Three.js + React Three Fiber + drei + postprocessing) : la visite du musée (`#/visite`), avec les
  vraies photos dans les cadres et les chefs-d'œuvre accrochés en hauteur au centre de chaque salle.
- **Icônes pleines** (Phosphor) qui s'animent au survol ; vitrines encadrées d'or qui s'inclinent sous la souris.

### La visite 3D (`#/visite`)

Une grande galerie en marbre : un vestibule, puis cinq salles en enfilade séparées par des arches gravées
(« SALLE II · PORPHYRE — SANTÉ ET MÉDECINE »). Les 41 œuvres sont accrochées aux murs dans des cadres dorés,
avec leur cartel et une lampe de tableau ; au centre de chaque salle, l'objet 3D de la salle trône sur un socle
sous un puits de lumière. Au fond, le logo et la plaque de l'année.

**Le temps change le musée.** Le curseur 2006–2046 (ou Page précédente / Page suivante) :
- **les œuvres** : celles qui n'ont pas encore eu lieu sont voilées (« Œuvre à venir ») ; celles de l'année
  choisie brillent d'un halo doré ; une œuvre qui apparaît s'illumine un instant ;
- **les informations** : cartels, panneau d'information, compteurs « exposées / à venir / nouvelles »,
  médaillon de sol en chiffres romains et plaque du mur du fond se mettent à jour ;
- **l'ambiance** : *Matin d'archives* (2006), *Grand jour* (2016), *Le présent* (2026), *Crépuscule doré* (2036),
  *Nuit étoilée* (2046). Entre deux repères, lumière, ciel de la verrière, brouillard, couleur des murs et du sol,
  étoiles et halos holographiques se mélangent en douceur ;
- **le décor** : cordons de velours jusqu'aux années 2020, qui s'enfoncent dans le sol pendant que des jardinières
  poussent le long des murs (leurs feuillages luisent la nuit) ; anneaux holographiques et filets lumineux au sol
  à mesure que le futur approche ;
- **le son** (optionnel) : une ambiance musicale générée en direct (Web Audio), un accord par époque, qui glisse
  d'une année à l'autre et baisse quand l'audioguide parle.

**Se déplacer** : Z Q S D / W A S D (position physique des touches) ou flèches, Maj pour marcher vite,
glisser pour regarder, molette, clic sur une œuvre (on se place devant), clic au sol ou sur le plan (on s'y rend),
boutons tactiles sur mobile. Collisions avec les murs, les arches et les socles ; itinéraires qui contournent les obstacles.

**Visite guidée** d'œuvre en œuvre (pause, précédente, suivante), racontée par **le Conteur** (voir plus bas) ;
le bouton casque coupe ou remet sa voix.
Panneau d'information façon sous-titre : titre, année, statut vérifié/imaginé, résumé, « Lire la fiche », « Écouter », favori.
Une œuvre regardée 2,5 s compte comme visitée dans le passeport ; chaque année explorée aussi.

**Qualité** : haute (sol miroir flou, halos, vignettage, lumières des socles) ou économe (choisie automatiquement
sur mobile et si l'ordinateur peine). Toiles et cartels sont dessinés en direct avec les polices du site :
aucune image à télécharger. Mouvement réduit : la visite guidée se fait sans travelling ni balancement.
Sans WebGL, la page propose la collection en 2D.

**41 œuvres** : 26 réussites vérifiées et sourcées (2006–2026), 15 visions imaginées (2027–2046).
Une fiction n'est jamais présentée comme un fait : chaque œuvre porte le badge « Réussite vérifiée »
ou « Futur imaginé », en texte et en icône.

### La voix du Conteur

Toute la narration est enregistrée à l'avance et fournie avec le site (`src/assets/narration/`, 43 MP3 mono,
40 kbit/s, environ 7 Mo) : la même voix grave et posée sur tous les téléphones et ordinateurs, sans API payante.

- un fichier par œuvre : d'abord la version courte (année, titre, avertissement « futur imaginé » s'il y a lieu,
  résumé), puis, après une pause, « Le problème », « L'impact », « L'histoire » ;
- `meta.json` donne la seconde où s'arrête la version courte : la visite guidée lit jusque-là, la fiche lit tout ;
- `intro.mp3` accueille le visiteur au lancement de la visite guidée ;
- `src/lib/narration.ts` joue les fichiers avec un seul élément audio. Si un fichier manque ou refuse de jouer,
  la voix du navigateur (Web Speech API) lit le même texte. L'ambiance musicale baisse quand le Conteur parle.

La voix est [Piper](https://github.com/OHF-Voice/piper1-gpl), modèle français `fr_FR-tom-medium`, rendue plus grave
et plus chaude avec ffmpeg. Pour régénérer après avoir ajouté ou modifié une œuvre, voir `scripts/narration.py`.

## Accessibilité

- Navigation complète au clavier, lien « Aller au contenu », focus toujours visible.
- Focus placé sur le titre à chaque changement de page ; annonces `aria-live` pour la recherche, les jeux et les notifications.
- Contrastes ≥ 4,5:1 ; aucune information portée par la couleur seule.
- Taille du texte (100 à 140 %), contraste renforcé, espacement de lecture, réduction des animations
  (suit `prefers-reduced-motion` par défaut).
- Police Atkinson Hyperlegible Next (Braille Institute), lecture audio des fiches (Web Speech API).
- Fenêtres modales en `<dialog>` natif (piège à focus et touche Échap).
- « Réduire les animations » fige aussi la 3D (rendu à la demande, sans rotation).
- Responsive du mobile au grand écran, sans défilement horizontal.

## Architecture

```
src/
  data/         rooms.ts · exhibits.ts · quiz.ts · badges.ts · seedInventions.ts
  store/        useMuseumStore.ts (Zustand + persistance) · useToastStore.ts
  hooks/        useMuseumEffects.ts (titre, réglages, badges)
  lib/          utils.ts · speech.ts
  components/
    layout/     Header · Footer · Layout · Page · Logo
    ui/         Button · Controls (Chip, Segmented, Switch, ProgressBar) · Dialog · Feedback · StatusBadge
    museum/     ExhibitArt (illustrations génératives) · patterns · Cards · FavoriteButton
    home/       Portal (repli 2D) · Starfield · Counter
    three/      HeroScene · RoomScene · RoomModel · Studio · support (WebGL, repli, visibilité)
    visit/      MuseumScene · Rig (déplacements) · navigation (collisions, itinéraires) · layout (plan)
                eras (ambiances) · EraDecor · textures (toiles, cartels, inscriptions) · ambience (son) · useVisitStore
    games/      Quiz · GuessGame · ChronoMatch · GameParts · OptionButton
    create/     InventionCard
    a11y/       AccessibilitySettings
  pages/        Home · Visit · TimeMachine · Museum · RoomPage · ExhibitPage · Challenge · CreateFuture · Passport · AccessibilityPage · NotFound
```

- **Stack** : React 19, TypeScript, Vite, Tailwind CSS 4, Framer Motion, Three.js, React Three Fiber, drei,
  postprocessing, Phosphor Icons, Zustand, React Router.
- `src/assets/` : logo (jour et nuit), veines de marbre du fond, texture de marbre de la 3D,
  `photos/` : 41 photographies et 10 tableaux en WebP (métadonnées dans `src/data/photoCredits.ts`).
- Pages chargées à la demande (`React.lazy`), `ErrorBoundary` par page, page 404.
- Hooks : `useTilt` (inclinaison des cartes), `useTheme`, `mix` (transparence de couleurs CSS).
- Illustrations : SVG générés à partir de l'identifiant de chaque œuvre et du motif de sa salle
  (circuits, cellules, courbes de niveau, orbites, réseau). Aucune image externe, site léger.

## Ajouter une œuvre

Ajoutez un objet dans `src/data/exhibits.ts` :

```ts
{
  id: 'mon-oeuvre-2030',
  title: 'Titre',
  year: 2030,
  room: 'planet',          // tech | health | planet | space | society
  status: 'imagined',      // 'verified' exige une source réelle
  category: 'Océans',
  icon: WavesIcon,         // icône Phosphor
  summary: '…', problem: '…', impact: '…', story: '…',
  source: '…',             // obligatoire pour une réussite vérifiée
}
```

Elle apparaît automatiquement dans sa salle, la Time Machine, la recherche et les jeux.
Pour qu'elle soit racontée par le Conteur, régénérez sa narration avec `scripts/narration.py` ;
sans fichier, la voix du navigateur la lit.

## Crédits

Conçu et développé pendant la Nuit de l'Info 2026. Polices sous licence SIL OFL (Bodoni Moda, Cinzel,
Newsreader, Atkinson Hyperlegible Next). Logo HUMANÉA fourni par l'équipe. Icônes Phosphor (MIT). Three.js (MIT).
Voix : Piper (Open Home Foundation, GPL-3.0), modèle fr_FR « tom » (Tjiho, AGPL-3.0) ; les enregistrements sont générés par ce modèle.
