import {
  PulseIcon as Activity,
  SpiralIcon as Aperture,
  AtomIcon as Atom,
  BookOpenTextIcon as BookOpen,
  RobotIcon as Bot,
  BrainIcon as Brain,
  ChurchIcon as Church,
  CloudSunIcon as CloudSun,
  CpuIcon as Cpu,
  DnaIcon as Dna,
  DroneIcon as Drone,
  FishIcon as Fish,
  FlagIcon as Flag,
  FootprintsIcon as Footprints,
  GlobeHemisphereWestIcon as Globe,
  GraduationCapIcon as GraduationCap,
  HandCoinsIcon as HandCoins,
  HeartbeatIcon as HeartPulse,
  TranslateIcon as Languages,
  StackIcon as Layers,
  LeafIcon as Leaf,
  MicroscopeIcon as Microscope,
  MoonIcon as Moon,
  CellTowerIcon as Radar,
  WaveformIcon as Radio,
  RecycleIcon as Recycle,
  MeteorIcon as Satellite,
  ShieldIcon as Shield,
  DeviceMobileIcon as Smartphone,
  SunIcon as Sun,
  SunHorizonIcon as Sunrise,
  SyringeIcon as Syringe,
  TargetIcon as Target,
  BinocularsIcon as Telescope,
  TreeEvergreenIcon as TreePine,
  WavesIcon as Waves,
  GrainsIcon as Wheat,
  WifiHighIcon as Wifi,
  WindIcon as Wind,
  WrenchIcon as Wrench,
  LightningIcon as Zap,
} from '@phosphor-icons/react';
import type { Exhibit } from '../types';

/**
 * Règle d'honnêteté du musée :
 * - status "verified" : réussite réelle, datée et sourcée (2006–2026).
 * - status "imagined" : vision du futur (2027–2046), toujours présentée comme une fiction.
 */
export const EXHIBITS: Exhibit[] = [
  /* ---------------- TECHNOLOGY & AI ---------------- */
  {
    id: 'smartphone-2007',
    title: 'Le smartphone tactile grand public',
    year: 2007,
    room: 'tech',
    status: 'verified',
    category: 'Informatique mobile',
    icon: Smartphone,
    summary:
      "En 2007, les smartphones à grand écran tactile arrivent dans le grand public. Internet, cartes, photos et applications tiennent désormais dans une poche.",
    problem:
      "Accéder à Internet en déplacement passait par des claviers minuscules et des écrans très limités.",
    impact:
      "Le téléphone devient l'ordinateur principal de milliards de personnes, et souvent leur tout premier accès à Internet.",
    story:
      "Beaucoup doutaient qu'on accepte d'écrire sans touches physiques. Quelques années plus tard, faire glisser un doigt sur une vitre était devenu aussi naturel que tourner une page.",
    source: "Annonce de l'iPhone par Apple, 9 janvier 2007",
  },
  {
    id: 'raspberry-pi-2012',
    title: "Raspberry Pi, l'ordinateur à 35 dollars",
    year: 2012,
    room: 'tech',
    status: 'verified',
    category: 'Éducation numérique',
    icon: Cpu,
    summary:
      "Une carte de la taille d'une carte bancaire, vendue 35 dollars, conçue pour apprendre la programmation en bricolant.",
    problem:
      "Les ordinateurs étaient trop chers ou trop fermés pour que les élèves osent les démonter et expérimenter.",
    impact:
      "Des dizaines de millions d'exemplaires vendus, utilisés dans les écoles, les fablabs, la recherche et l'industrie.",
    story:
      "Ses créateurs, à Cambridge, voyaient baisser le niveau en programmation des candidats à l'université. Leur réponse : un ordinateur si bon marché qu'on n'a pas peur de le casser.",
    source: 'Fondation Raspberry Pi, lancement en février 2012',
  },
  {
    id: 'alphago-2016',
    title: 'AlphaGo bat un champion du monde de go',
    year: 2016,
    room: 'tech',
    status: 'verified',
    category: 'Intelligence artificielle',
    icon: Brain,
    summary:
      'En mars 2016, le programme AlphaGo de DeepMind bat Lee Sedol, l’un des meilleurs joueurs de go au monde, par quatre victoires à une.',
    problem:
      "Le go compte plus de positions possibles que d'atomes dans l'Univers observable : calculer tous les coups est impossible.",
    impact:
      "La preuve qu'une machine peut apprendre par elle-même des stratégies que les humains n'avaient jamais envisagées.",
    story:
      "Au 37e coup de la deuxième partie, AlphaGo joue un coup que les commentateurs prennent pour une erreur. C'était un coup de génie, étudié depuis par les joueurs du monde entier.",
    source: 'Match DeepMind Challenge, Séoul, mars 2016',
  },
  {
    id: 'alphafold-2020',
    title: 'AlphaFold prédit la forme des protéines',
    year: 2020,
    room: 'tech',
    status: 'verified',
    category: 'IA pour la science',
    icon: Microscope,
    summary:
      'Lors de la compétition scientifique CASP14, en 2020, AlphaFold 2 prédit la structure 3D des protéines avec une précision proche des mesures en laboratoire.',
    problem:
      "Déterminer la forme d'une seule protéine pouvait demander des années de travail expérimental.",
    impact:
      'Plus de 200 millions de structures prédites et mises en accès libre pour les chercheurs du monde entier. Le prix Nobel de chimie 2024 a récompensé ces travaux.',
    story:
      'Le problème du repliement des protéines résistait depuis cinquante ans. Après CASP14, ses organisateurs ont estimé qu’il était, pour l’essentiel, résolu.',
    source: 'CASP14 (2020) ; prix Nobel de chimie 2024',
  },
  {
    id: 'assistants-ia-2022',
    title: "Les assistants d'IA conversationnels",
    year: 2022,
    room: 'tech',
    status: 'verified',
    category: 'Intelligence artificielle',
    icon: Bot,
    summary:
      'Fin 2022, les assistants conversationnels fondés sur de grands modèles de langage deviennent accessibles au grand public.',
    problem:
      "Pour utiliser une machine, il fallait apprendre ses commandes. On peut désormais lui parler en langage courant.",
    impact:
      "Des centaines de millions de personnes s'en servent pour apprendre, écrire, coder ou traduire, ce qui pose aussi de nouvelles questions sur la fiabilité de l'information.",
    story:
      "Leur adoption a été l'une des plus rapides de l'histoire du numérique. Ce musée en retient une leçon : une IA peut se tromper avec aplomb, d'où l'importance de vérifier ses sources.",
    source: 'Lancement public de ChatGPT par OpenAI, novembre 2022',
  },
  {
    id: 'traducteur-2031',
    title: 'Le traducteur universel hors ligne',
    year: 2031,
    room: 'tech',
    status: 'imagined',
    category: 'Langues',
    icon: Languages,
    summary:
      'Des écouteurs traduisent n’importe quelle conversation en temps réel, sans connexion, dans plus de 200 langues.',
    problem:
      "Des milliards de personnes restaient exclues des soins, des études ou du travail faute de parler la bonne langue.",
    impact:
      'Les langues rares sont enregistrées et transmises au lieu de disparaître ; voyager, soigner et apprendre devient possible partout.',
    story:
      'Dans notre vision, le premier test public a lieu dans un hôpital de campagne : une médecin et un berger se comprennent pour la première fois sans interprète.',
  },
  {
    id: 'ia-un-watt-2036',
    title: "L'IA d'un watt",
    year: 2036,
    room: 'tech',
    status: 'imagined',
    category: 'Informatique durable',
    icon: Zap,
    summary:
      'Des puces inspirées du cerveau font tourner un assistant complet avec la puissance d’une petite LED.',
    problem:
      "Les centres de données consommaient une part croissante de l'électricité mondiale.",
    impact:
      "L'IA devient utilisable partout, même loin du réseau électrique, avec une empreinte énergétique minime.",
    story:
      'Le cerveau humain fonctionne avec une vingtaine de watts. Les ingénieurs imaginés ici l’ont simplement pris comme cahier des charges.',
  },
  {
    id: 'quantique-climat-2042',
    title: "L'ordinateur quantique au service du climat",
    year: 2042,
    room: 'tech',
    status: 'imagined',
    category: 'Calcul',
    icon: Atom,
    summary:
      'Un ordinateur quantique tolérant aux erreurs simule de nouveaux matériaux capables de capter le CO₂ de l’air.',
    problem:
      'Simuler précisément les molécules dépassait la puissance de tous les ordinateurs classiques.',
    impact: 'Des matériaux découverts en quelques semaines au lieu de plusieurs décennies.',
    story:
      'Dans ce futur imaginé, la première molécule trouvée ainsi porte le nom de code « Patience », en hommage aux quarante ans d’attente.',
  },

  /* ---------------- HEALTH & MEDICINE ---------------- */
  {
    id: 'vaccin-hpv-2006',
    title: 'Le vaccin contre les papillomavirus',
    year: 2006,
    room: 'health',
    status: 'verified',
    category: 'Vaccination',
    icon: Syringe,
    summary:
      'En 2006, le premier vaccin contre les papillomavirus humains (HPV) est autorisé. Il protège contre les virus responsables de la plupart des cancers du col de l’utérus.',
    problem:
      "Le cancer du col de l'utérus tue des centaines de milliers de femmes chaque année, surtout dans les pays à faibles revenus.",
    impact:
      "Là où la vaccination est large, les infections et les lésions précancéreuses chutent fortement. L'OMS vise désormais l'élimination de ce cancer.",
    story:
      'Pour la première fois, on vaccine contre un cancer. Les chercheurs avaient compris qu’en bloquant un virus, on empêchait la maladie des décennies plus tard.',
    source: "Autorisation de la FDA, juin 2006 ; stratégie mondiale d'élimination de l'OMS (2020)",
  },
  {
    id: 'peste-bovine-2011',
    title: "L'éradication de la peste bovine",
    year: 2011,
    room: 'health',
    status: 'verified',
    category: 'Santé animale',
    icon: Wheat,
    summary:
      'En 2011, la peste bovine est officiellement déclarée éradiquée. C’est la deuxième maladie vaincue par l’humanité, après la variole.',
    problem:
      'Ce virus décimait les troupeaux et provoquait des famines en Afrique, en Asie et en Europe.',
    impact:
      "La sécurité alimentaire de millions d'éleveurs est protégée, et la preuve est faite qu'une éradication reste possible.",
    story:
      'Des vaccinateurs ont parcouru les zones les plus reculées, parfois en pleine guerre, avec un vaccin capable de supporter la chaleur sans réfrigérateur.',
    source: "Déclarations de l'OIE (aujourd'hui OMSA) et de la FAO, 2011",
  },
  {
    id: 'crispr-2012',
    title: 'Les ciseaux génétiques CRISPR-Cas9',
    year: 2012,
    room: 'health',
    status: 'verified',
    category: 'Génétique',
    icon: Dna,
    summary:
      'En 2012, Emmanuelle Charpentier et Jennifer Doudna montrent que CRISPR-Cas9 peut couper l’ADN à un endroit précis, choisi à l’avance.',
    problem: 'Modifier un gène était lent, coûteux et imprécis.',
    impact:
      "Un outil adopté par les laboratoires du monde entier, puis les premiers traitements de maladies génétiques du sang. Prix Nobel de chimie 2020.",
    story:
      "Tout est parti de l'étude d'un mécanisme de défense des bactéries contre les virus. Une recherche fondamentale, sans application en vue, a transformé la médecine.",
    source: 'Revue Science, juin 2012 ; prix Nobel de chimie 2020',
  },
  {
    id: 'arn-messager-2020',
    title: 'Les vaccins à ARN messager',
    year: 2020,
    room: 'health',
    status: 'verified',
    category: 'Vaccination',
    icon: Activity,
    summary:
      'Fin 2020, les premiers vaccins à ARN messager sont autorisés contre la Covid-19, moins d’un an après l’identification du virus.',
    problem: 'Concevoir et valider un vaccin prenait habituellement des années.',
    impact:
      'Des milliards de doses administrées, et une technologie désormais étudiée contre d’autres maladies. Prix Nobel de médecine 2023 pour Katalin Karikó et Drew Weissman.',
    story:
      "Katalin Karikó a travaillé des décennies sur l'ARN messager, souvent sans financement. Sa persévérance a permis une réponse d'une rapidité inédite face à une pandémie.",
    source: 'Autorisations de décembre 2020 ; prix Nobel de physiologie ou médecine 2023',
  },
  {
    id: 'vaccin-paludisme-2021',
    title: 'Le premier vaccin contre le paludisme',
    year: 2021,
    room: 'health',
    status: 'verified',
    category: 'Santé mondiale',
    icon: HeartPulse,
    summary:
      "En octobre 2021, l'OMS recommande pour la première fois un vaccin contre le paludisme pour les jeunes enfants : le RTS,S.",
    problem:
      'Le paludisme tue plus de 600 000 personnes par an, en majorité des enfants africains de moins de cinq ans.',
    impact:
      'Un second vaccin, le R21, est recommandé en 2023, et la vaccination s’étend dans plusieurs pays d’Afrique.',
    story:
      'Il a fallu plus de trente ans de recherche, car le parasite change de forme au cours de sa vie et échappe au système immunitaire.',
    source: "Recommandations de l'OMS, octobre 2021 et octobre 2023",
  },
  {
    id: 'grippe-universelle-2032',
    title: 'Le vaccin universel contre la grippe',
    year: 2032,
    room: 'health',
    status: 'imagined',
    category: 'Vaccination',
    icon: Shield,
    summary:
      "Une seule injection protège plusieurs années contre toutes les souches de grippe, y compris celles qui n'existent pas encore.",
    problem: 'Chaque hiver, il fallait deviner quelles souches circuleraient et refabriquer un vaccin.',
    impact: 'Fini la course annuelle aux souches ; le risque de pandémie grippale recule fortement.',
    story:
      'Dans cette vision, l’astuce consiste à viser les parties du virus qui ne changent jamais, celles qu’il ne peut pas modifier sans cesser de fonctionner.',
  },
  {
    id: 'depistage-souffle-2038',
    title: 'Le dépistage par le souffle',
    year: 2038,
    room: 'health',
    status: 'imagined',
    category: 'Diagnostic',
    icon: Wind,
    summary:
      'Souffler trente secondes dans un capteur, en pharmacie, suffit à repérer les premiers signes de plusieurs cancers.',
    problem: 'Beaucoup de cancers étaient découverts tard, quand les traitements deviennent lourds.',
    impact: 'Un dépistage précoce, rapide et sans douleur, accessible sans rendez-vous.',
    story:
      'Imaginé à partir d’une piste de recherche bien réelle : certains chiens repèrent des maladies à l’odeur. Le capteur fait la même chose, molécule par molécule.',
  },
  {
    id: 'organes-imprimes-2044',
    title: 'Les organes imprimés sur mesure',
    year: 2044,
    room: 'health',
    status: 'imagined',
    category: 'Médecine régénérative',
    icon: Layers,
    summary: 'Des bio-imprimantes fabriquent un rein à partir des propres cellules du patient.',
    problem: "Les listes d'attente de greffe étaient longues et le risque de rejet persistait toute la vie.",
    impact: 'Plus de listes d’attente, plus de traitement antirejet à vie.',
    story:
      'Dans ce futur, la première patiente greffée ainsi repart de l’hôpital avec, sous le bras, la maquette imprimée de son nouvel organe.',
  },

  /* ---------------- GREEN PLANET ---------------- */
  {
    id: 'grande-muraille-verte-2007',
    title: 'La Grande Muraille verte',
    year: 2007,
    room: 'planet',
    status: 'verified',
    category: 'Restauration des sols',
    icon: TreePine,
    summary:
      "Lancée en 2007 par l'Union africaine, la Grande Muraille verte vise à restaurer des terres dégradées sur toute la largeur du Sahel, du Sénégal à Djibouti.",
    problem:
      'La désertification menace les récoltes et pousse des millions de personnes à quitter leurs terres.',
    impact:
      "Plusieurs millions d'hectares déjà restaurés, sur un objectif de 100 millions d'ici 2030, avec une coopération entre une dizaine de pays.",
    story:
      "L'idée a évolué : plutôt qu'un mur d'arbres, c'est une mosaïque de jardins, de pâturages et de forêts gérés par les habitants eux-mêmes.",
    source: 'Union africaine, 2007 ; rapports de la Convention des Nations unies sur la lutte contre la désertification',
  },
  {
    id: 'accord-de-paris-2015',
    title: "L'Accord de Paris sur le climat",
    year: 2015,
    room: 'planet',
    status: 'verified',
    category: 'Climat',
    icon: Globe,
    summary:
      'En décembre 2015, lors de la COP21, presque tous les pays du monde adoptent un accord pour contenir le réchauffement nettement en dessous de 2 °C.',
    problem: 'Sans action commune, aucun pays ne pouvait freiner seul le changement climatique.',
    impact:
      'Chaque pays publie des engagements, révisés à la hausse tous les cinq ans. Ce cadre oriente les politiques climatiques mondiales.',
    story:
      "Quand le petit marteau vert du président de la COP s'abat, la salle se lève et applaudit longuement. Après l'échec de Copenhague en 2009, un accord universel semblait hors d'atteinte.",
    source: 'Convention-cadre des Nations unies sur les changements climatiques, COP21, Paris, décembre 2015',
  },
  {
    id: 'solaire-2020',
    title: "Le solaire devient l'électricité bon marché",
    year: 2020,
    room: 'planet',
    status: 'verified',
    category: 'Énergies renouvelables',
    icon: Sun,
    summary:
      'Entre 2010 et 2020, le coût de l’électricité produite par les grandes centrales solaires baisse de plus de 80 %.',
    problem: "L'énergie propre était jugée trop chère pour remplacer le charbon et le gaz.",
    impact:
      "Dans de nombreux pays, une nouvelle centrale solaire produit désormais l'électricité la moins chère.",
    story:
      'Chaque doublement de la production mondiale de panneaux a fait baisser leur prix. Une courbe d’apprentissage spectaculaire, portée par des millions d’installations.',
    source: "IRENA (Agence internationale pour les énergies renouvelables), coûts de production 2020",
  },
  {
    id: 'couche-ozone-2023',
    title: "La couche d'ozone se reconstitue",
    year: 2023,
    room: 'planet',
    status: 'verified',
    category: 'Atmosphère',
    icon: CloudSun,
    summary:
      "En janvier 2023, une évaluation scientifique soutenue par l'ONU confirme que la couche d'ozone est en voie de reconstitution, grâce à l'abandon des gaz qui la détruisaient.",
    problem:
      "Le trou dans la couche d'ozone exposait la vie terrestre à davantage de rayons ultraviolets.",
    impact:
      "Un retour aux niveaux de 1980 est attendu vers 2040 pour la plus grande partie du globe, et vers 2066 au-dessus de l'Antarctique.",
    story:
      'La preuve qu’un problème environnemental mondial se règle quand les pays agissent ensemble : le protocole de Montréal date de 1987, et il fonctionne.',
    source: "Évaluation scientifique de l'appauvrissement de la couche d'ozone (PNUE, OMM), janvier 2023",
  },
  {
    id: 'traite-haute-mer-2023',
    title: 'Le traité sur la haute mer',
    year: 2023,
    room: 'planet',
    status: 'verified',
    category: 'Océans',
    icon: Fish,
    summary:
      "En juin 2023, les Nations unies adoptent un traité pour protéger la biodiversité de la haute mer, ces eaux qui n'appartiennent à aucun pays.",
    problem: 'Près de la moitié de la surface de la planète échappait à toute règle commune de protection.',
    impact:
      "Il devient possible de créer des aires marines protégées au large, une étape clé vers l'objectif de protéger 30 % des océans d'ici 2030.",
    story:
      "Les négociations ont duré une quinzaine d'années. L'accord final a été trouvé au terme d'une ultime session de plus de 36 heures.",
    source: 'Accord sur la biodiversité marine des zones ne relevant pas de la juridiction nationale (BBNJ), adopté le 19 juin 2023',
  },
  {
    id: 'plastique-circulaire-2034',
    title: 'Le plastique recyclable à l’infini',
    year: 2034,
    room: 'planet',
    status: 'imagined',
    category: 'Économie circulaire',
    icon: Recycle,
    summary:
      'Un plastique se démonte en ses briques d’origine et se reconstruit sans perte de qualité, autant de fois qu’on le souhaite.',
    problem:
      'Seule une petite partie des plastiques était réellement recyclée ; le reste finissait brûlé, enfoui ou dans la nature.',
    impact: 'Les déchets plastiques deviennent une ressource et les océans cessent de se remplir.',
    story:
      'Dans cette vision, des chimistes s’inspirent des protéines, que le vivant démonte et recycle en permanence.',
  },
  {
    id: 'retour-des-coraux-2041',
    title: 'Le retour des récifs coralliens',
    year: 2041,
    room: 'planet',
    status: 'imagined',
    category: 'Océans',
    icon: Waves,
    summary:
      'Pour la première fois depuis des décennies, la surface mondiale de récifs coralliens vivants augmente.',
    problem: 'Le réchauffement des océans provoquait des épisodes massifs de blanchissement.',
    impact:
      'Les récifs protègent à nouveau les côtes et nourrissent des centaines de millions de personnes.',
    story:
      'Imaginée ici : une alliance de plongeurs bénévoles, de pêcheurs et de scientifiques replante des coraux résistants à la chaleur, fragment par fragment.',
  },
  {
    id: 'forets-2045',
    title: "Plus de forêts qu'hier",
    year: 2045,
    room: 'planet',
    status: 'imagined',
    category: 'Biodiversité',
    icon: Leaf,
    summary: 'Le monde gagne chaque année plus de forêts qu’il n’en perd, sur tous les continents.',
    problem: 'La déforestation détruisait des habitats et libérait du carbone stocké depuis des siècles.',
    impact: 'Les forêts redeviennent un puits de carbone majeur et un refuge pour la faune.',
    story:
      'Dans ce futur, chaque village peut suivre par satellite, en temps réel, la santé de la forêt qui l’entoure.',
  },

  /* ---------------- SPACE EXPLORATION ---------------- */
  {
    id: 'philae-2014',
    title: 'Philae se pose sur une comète',
    year: 2014,
    room: 'space',
    status: 'verified',
    category: 'Exploration robotique',
    icon: Satellite,
    summary:
      'Le 12 novembre 2014, le robot Philae, largué par la sonde européenne Rosetta, se pose sur la comète 67P/Tchourioumov-Guérassimenko.',
    problem:
      "Les comètes gardent des traces de la naissance du Système solaire, mais aucun engin ne s'y était jamais posé.",
    impact: 'Une première historique et des données précieuses sur la composition des comètes.',
    story:
      "Philae a rebondi deux fois avant de s'immobiliser à l'ombre d'une falaise. Il a tout de même transmis ses mesures avant que ses batteries ne s'épuisent.",
    source: 'Agence spatiale européenne (ESA) et CNES, mission Rosetta',
  },
  {
    id: 'ondes-gravitationnelles-2015',
    title: 'Les ondes gravitationnelles détectées',
    year: 2015,
    room: 'space',
    status: 'verified',
    category: 'Astrophysique',
    icon: Radio,
    summary:
      "Le 14 septembre 2015, les détecteurs LIGO enregistrent des ondes gravitationnelles, ces vibrations de l'espace-temps prédites par Einstein un siècle plus tôt.",
    problem:
      "Ces ondes sont si faibles qu'il faut mesurer une variation de longueur plus petite que la taille d'un proton.",
    impact: "Une nouvelle façon d'observer l'Univers. Prix Nobel de physique 2017.",
    story:
      "Le signal venait de la fusion de deux trous noirs, survenue il y a plus d'un milliard d'années. Il a traversé l'Univers pour faire vibrer nos instruments pendant une fraction de seconde.",
    source: 'Collaborations LIGO et Virgo, annonce de février 2016 ; prix Nobel de physique 2017',
  },
  {
    id: 'image-trou-noir-2019',
    title: "La première image d'un trou noir",
    year: 2019,
    room: 'space',
    status: 'verified',
    category: 'Astronomie',
    icon: Aperture,
    summary:
      "En avril 2019, le réseau Event Horizon Telescope dévoile la première image d'un trou noir, au cœur de la galaxie M87.",
    problem:
      "Un trou noir n'émet pas de lumière, et celui-ci se trouve à environ 55 millions d'années-lumière.",
    impact:
      "La confirmation visuelle d'une prédiction de la relativité générale, obtenue grâce à une collaboration mondiale.",
    story:
      'Huit radiotélescopes répartis sur la planète ont observé ensemble, formant un télescope virtuel de la taille de la Terre.',
    source: 'Collaboration Event Horizon Telescope, 10 avril 2019',
  },
  {
    id: 'ingenuity-2021',
    title: 'Ingenuity, premier vol sur Mars',
    year: 2021,
    room: 'space',
    status: 'verified',
    category: 'Exploration robotique',
    icon: Drone,
    summary:
      'Le 19 avril 2021, le petit hélicoptère Ingenuity de la NASA réalise le premier vol motorisé et contrôlé sur une autre planète.',
    problem:
      "L'atmosphère de Mars est environ cent fois moins dense que celle de la Terre : y voler semblait presque impossible.",
    impact:
      "Prévu pour cinq vols, il en réalise 72 et ouvre la voie à l'exploration aérienne d'autres mondes.",
    story:
      'Un petit morceau de toile du Flyer des frères Wright, le premier avion de 1903, était fixé sous ses panneaux solaires.',
    source: 'NASA/JPL-Caltech, mission Mars 2020',
  },
  {
    id: 'james-webb-2022',
    title: 'Les premières images du télescope James Webb',
    year: 2022,
    room: 'space',
    status: 'verified',
    category: 'Astronomie',
    icon: Telescope,
    summary:
      "En juillet 2022, le télescope spatial James Webb livre ses premières images, les plus profondes jamais obtenues dans l'infrarouge.",
    problem:
      'La lumière des toutes premières galaxies est si décalée vers l’infrarouge qu’elle échappait aux télescopes précédents.',
    impact:
      "Des galaxies observées quelques centaines de millions d'années après le Big Bang, et l'analyse de l'atmosphère d'exoplanètes.",
    story:
      "Son miroir de 6,5 mètres a voyagé replié comme un origami, puis s'est déployé seul à 1,5 million de kilomètres de la Terre.",
    source: 'NASA, ESA et Agence spatiale canadienne, 12 juillet 2022',
  },
  {
    id: 'dart-2022',
    title: 'DART dévie un astéroïde',
    year: 2022,
    room: 'space',
    status: 'verified',
    category: 'Défense planétaire',
    icon: Target,
    summary:
      "Le 26 septembre 2022, la sonde DART de la NASA percute volontairement l'astéroïde Dimorphos et modifie son orbite.",
    problem: "Aucune méthode n'avait été testée pour détourner un astéroïde menaçant la Terre.",
    impact:
      "La période orbitale de Dimorphos raccourcit d'environ 32 minutes : la défense planétaire devient une réalité.",
    story:
      'La caméra de la sonde a transmis des images jusqu’à la dernière seconde, montrant un rocher couvert de blocs qui grossissait à vue d’œil.',
    source: 'NASA, mission DART (Double Asteroid Redirection Test)',
  },
  {
    id: 'base-lunaire-2035',
    title: 'La base scientifique du pôle Sud lunaire',
    year: 2035,
    room: 'space',
    status: 'imagined',
    category: 'Vols habités',
    icon: Moon,
    summary:
      'Une station internationale permanente s’installe près du pôle Sud de la Lune, alimentée par la glace des cratères.',
    problem: "Chaque litre d'eau envoyé depuis la Terre coûtait une fortune.",
    impact: 'Un laboratoire pour apprendre à vivre loin de la Terre et à recycler presque tout.',
    story:
      'Dans cette vision, les équipages votent chaque mois pour donner à un cratère le nom d’une personne inspirante restée sur Terre.',
  },
  {
    id: 'radiotelescope-lunaire-2040',
    title: 'Le radiotélescope de la face cachée',
    year: 2040,
    room: 'space',
    status: 'imagined',
    category: 'Astronomie',
    icon: Radar,
    summary:
      "Un radiotélescope installé dans un cratère de la face cachée de la Lune écoute l'Univers loin du bruit radio terrestre.",
    problem: 'Nos propres émissions radio brouillaient les signaux les plus faibles et les plus anciens du cosmos.',
    impact: "On observe les « âges sombres » de l'Univers, avant l'apparition des premières étoiles.",
    story: 'La Lune elle-même sert de bouclier : sa masse bloque tout le vacarme radio de la Terre.',
  },
  {
    id: 'premiers-pas-mars-2046',
    title: 'Les premiers pas sur Mars',
    year: 2046,
    room: 'space',
    status: 'imagined',
    category: 'Vols habités',
    icon: Footprints,
    summary: 'Un équipage international pose le pied sur Mars et y installe une serre expérimentale.',
    problem: "Le voyage dure des mois, avec des risques liés aux radiations et à l'isolement.",
    impact:
      "L'humanité devient présente sur deux planètes, et les techniques de recyclage mises au point profitent aussi à la Terre.",
    story:
      'Dans ce futur imaginé, le premier message envoyé depuis la surface est une liste de remerciements à toutes celles et ceux qui ont rendu le voyage possible.',
  },

  /* ---------------- HUMANITY & SOCIETY ---------------- */
  {
    id: 'microcredit-2006',
    title: 'Le microcrédit récompensé par le prix Nobel',
    year: 2006,
    room: 'society',
    status: 'verified',
    category: 'Solidarité',
    icon: HandCoins,
    summary:
      'En 2006, Muhammad Yunus et la Grameen Bank reçoivent le prix Nobel de la paix pour avoir développé le microcrédit.',
    problem:
      "Les personnes les plus pauvres, en particulier les femmes, n'avaient pas accès aux prêts bancaires pour lancer une activité.",
    impact:
      'Le microcrédit s’est répandu dans le monde entier, avec des résultats qui varient selon les contextes et qui restent étudiés.',
    story: 'Tout commence en 1976 par un prêt de 27 dollars à 42 villageoises du Bangladesh.',
    source: 'Comité Nobel norvégien, prix Nobel de la paix 2006',
  },
  {
    id: 'nuit-de-l-info-2007',
    title: "La première Nuit de l'Info",
    year: 2007,
    room: 'society',
    status: 'verified',
    category: 'Éducation',
    icon: GraduationCap,
    summary:
      "En 2007, des étudiants de toute la France codent du coucher au lever du soleil lors de la première Nuit de l'Info.",
    problem:
      "Apprendre à travailler en équipe sur un vrai défi, sous contrainte de temps, s'enseigne mal en amphithéâtre.",
    impact:
      "Vingt éditions plus tard, des milliers d'étudiants participent chaque année. Le musée que vous visitez est né pendant l'une de ces nuits.",
    story:
      'Le principe n’a pas changé : une nuit, un sujet surprise, et des équipes qui découvrent qu’elles peuvent créer bien plus qu’elles ne l’imaginaient.',
    source: "Association La Nuit de l'Info",
  },
  {
    id: 'mooc-2012',
    title: 'Les cours en ligne ouverts à tous',
    year: 2012,
    room: 'society',
    status: 'verified',
    category: 'Éducation',
    icon: BookOpen,
    summary:
      'En 2012, de grandes universités ouvrent gratuitement leurs cours en ligne (les MOOC). Des millions de personnes s’inscrivent.',
    problem: 'Les meilleurs cours étaient réservés à celles et ceux qui pouvaient payer et se déplacer.',
    impact:
      "On peut apprendre la programmation, la biologie ou l'histoire depuis n'importe où, souvent gratuitement.",
    story:
      "À l'automne 2011, un cours d'intelligence artificielle de l'université Stanford mis en ligne réunit plus de 160 000 inscrits. Ce succès inattendu lance le mouvement.",
    source: 'Plateformes Coursera, edX et Udacity, 2012',
  },
  {
    id: 'objectifs-developpement-durable-2015',
    title: 'Les 17 Objectifs de développement durable',
    year: 2015,
    room: 'society',
    status: 'verified',
    category: 'Coopération internationale',
    icon: Flag,
    summary:
      "En septembre 2015, les 193 États membres de l'ONU adoptent 17 objectifs communs pour 2030 : pauvreté, faim, santé, éducation, climat…",
    problem: 'Les grands défis mondiaux étaient traités séparément, sans feuille de route partagée.',
    impact:
      'Un langage commun pour les États, les entreprises, les écoles et les associations, qui permet de mesurer les progrès.',
    story:
      "Pour la première fois, les objectifs s'appliquent à tous les pays, riches comme pauvres, et plus seulement aux pays en développement.",
    source: 'Assemblée générale des Nations unies, 25 septembre 2015',
  },
  {
    id: 'notre-dame-2024',
    title: 'La renaissance de Notre-Dame de Paris',
    year: 2024,
    room: 'society',
    status: 'verified',
    category: 'Patrimoine',
    icon: Church,
    summary:
      "Le 7 décembre 2024, Notre-Dame de Paris rouvre ses portes, cinq ans et demi après l'incendie d'avril 2019.",
    problem: "L'incendie avait détruit la flèche et la charpente médiévale, et fragilisé tout l'édifice.",
    impact:
      'Un chantier hors norme a fait revivre des savoir-faire anciens et formé une nouvelle génération d’artisans.',
    story:
      'Des chênes de forêts françaises ont été équarris à la hache, comme au Moyen Âge, pour reconstruire la charpente à l’identique.',
    source: 'Établissement public Rebâtir Notre-Dame de Paris',
  },
  {
    id: 'ecoles-connectees-2033',
    title: 'Toutes les écoles connectées',
    year: 2033,
    room: 'society',
    status: 'imagined',
    category: 'Éducation',
    icon: Wifi,
    summary:
      'Chaque école du monde dispose d’un accès à Internet, à des cours libres et à des outils pour apprendre.',
    problem: "Des centaines de millions d'enfants n'avaient aucun accès aux ressources numériques.",
    impact: 'Le savoir devient vraiment universel et les inégalités d’apprentissage reculent.',
    story:
      'Dans cette vision, les élèves d’un village et ceux d’une capitale suivent ensemble le même cours d’astronomie, et posent leurs questions au même télescope.',
  },
  {
    id: 'reseau-reparateurs-2038',
    title: 'Le réseau mondial des ateliers de réparation',
    year: 2038,
    room: 'society',
    status: 'imagined',
    category: 'Économie du partage',
    icon: Wrench,
    summary:
      'Dans chaque quartier, un atelier ouvert permet de réparer, prêter et partager objets et outils.',
    problem: 'On jetait des objets réparables, faute de pièces, de savoir-faire ou de lieu.',
    impact: 'Moins de déchets, plus de liens entre voisins, et le retour des métiers de la réparation.',
    story:
      'Imaginé à partir des repair cafés qui existent déjà depuis 2009 : ici, ils sont devenus aussi courants que les boulangeries.',
  },
  {
    id: 'fin-extreme-pauvrete-2043',
    title: "La fin de l'extrême pauvreté",
    year: 2043,
    room: 'society',
    status: 'imagined',
    category: 'Solidarité',
    icon: Sunrise,
    summary: "Pour la première fois de l'histoire, moins de 1 % de l'humanité vit dans l'extrême pauvreté.",
    problem:
      "Au début des années 2020, des centaines de millions de personnes vivaient encore dans l'extrême pauvreté.",
    impact: 'Chaque enfant peut manger à sa faim et aller à l’école.',
    story:
      "Dans cette vision, le succès vient d'outils déjà connus, combinés partout : éducation des filles, accès à l'énergie, aides directes et paix.",
  },
];

export const EXHIBIT_BY_ID: Record<string, Exhibit> = Object.fromEntries(EXHIBITS.map((e) => [e.id, e]));

export const FIRST_YEAR = 2006;
export const PRESENT_YEAR = 2026;
export const LAST_YEAR = 2046;

export const sortByYear = (list: Exhibit[]) =>
  [...list].sort((a, b) => a.year - b.year || a.title.localeCompare(b.title, 'fr'));

export const exhibitsByRoom = (roomId: string) => sortByYear(EXHIBITS.filter((e) => e.room === roomId));

export const YEARS_WITH_EXHIBITS = [...new Set(EXHIBITS.map((e) => e.year))].sort((a, b) => a - b);
