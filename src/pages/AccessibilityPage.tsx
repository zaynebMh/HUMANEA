import { Page, PageHeader, Container } from '../components/layout/Page';
import { AccessibilitySettings } from '../components/a11y/AccessibilitySettings';
import { StatusBadge } from '../components/ui/StatusBadge';

const FEATURES = [
  {
    title: 'Navigation au clavier',
    text: 'Tous les liens, filtres, jeux et formulaires s’utilisent avec Tab, Maj+Tab, Entrée, Espace et les flèches. Un lien « Aller au contenu » apparaît à la première tabulation, et le focus est toujours visible.',
  },
  {
    title: 'Lecteurs d’écran',
    text: 'Structure en titres et repères, illustrations décrites par un texte alternatif, changements de page annoncés, résultats de recherche et réponses aux jeux annoncés sans déplacer le focus.',
  },
  {
    title: 'Couleurs et contrastes',
    text: 'Tous les textes respectent un contraste d’au moins 4,5:1 sur le fond. Une information n’est jamais donnée par la couleur seule : chaque état a aussi une icône ou un texte.',
  },
  {
    title: 'Animations',
    text: 'Le réglage « Réduire les animations » suit par défaut la préférence de votre système et coupe le portail, les fondus et le défilement animé.',
  },
  {
    title: 'Lecture',
    text: 'Texte courant en Newsreader, dessinée pour la lecture à l’écran, en 17 px minimum ; option « Police très lisible » (Atkinson Hyperlegible Next, conçue pour les personnes malvoyantes) ; taille du texte réglable jusqu’à 140 % ; espacement de lecture ; lecture audio de chaque fiche lorsque le navigateur le permet.',
  },
  {
    title: 'Tous les écrans',
    text: 'Mise en page pensée pour mobile, tablette et ordinateur, sans défilement horizontal imposé, avec des zones tactiles d’au moins 40 pixels.',
  },
];

export default function AccessibilityPage() {
  return (
    <Page title="Accessibilité">
      <PageHeader
        title="Un musée pour tout le monde"
        lead="Le sujet de la Nuit de l’Info demandait un musée ouvert à toutes et à tous. Voici ce que HUMANÉA met en place, et les réglages que vous pouvez changer dès maintenant."
      />
      <Container className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <ul className="grid gap-6 sm:grid-cols-2">
            {FEATURES.map((f) => (
              <li key={f.title} className="rounded-[1.5rem] border border-line p-6">
                <h2 className="text-lg font-semibold">{f.title}</h2>
                <p className="mt-2 text-mist">{f.text}</p>
              </li>
            ))}
          </ul>

          <section aria-labelledby="truth-title" className="mt-12">
            <h2 id="truth-title" className="text-2xl font-semibold">
              Vrai ou imaginé : toujours signalé
            </h2>
            <p className="mt-3 max-w-prose text-mist">
              Accessible veut aussi dire compréhensible. Chaque œuvre porte l’un de ces deux badges, en texte et en icône :
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <StatusBadge status="verified" />
              <StatusBadge status="imagined" />
            </div>
          </section>

          <section aria-labelledby="limits-title" className="mt-12">
            <h2 id="limits-title" className="text-2xl font-semibold">
              Limites connues
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-mist">
              <li>Les illustrations sont générées à partir de motifs : elles évoquent l’œuvre sans la représenter fidèlement.</li>
              <li>La lecture audio dépend des voix installées sur votre appareil.</li>
              <li>Le site a été construit en une nuit et n’a pas encore fait l’objet d’un audit RGAA complet.</li>
            </ul>
          </section>
        </div>

        <aside aria-labelledby="settings-title" className="glass self-start rounded-[2rem] p-6 sm:p-8 lg:sticky lg:top-24">
          <h2 id="settings-title" className="mb-6 text-xl font-semibold">
            Vos réglages
          </h2>
          <AccessibilitySettings />
        </aside>
      </Container>
    </Page>
  );
}
