import { Page, Container } from '../components/layout/Page';
import { ButtonLink } from '../components/ui/Button';

export default function NotFound() {
  return (
    <Page title="Page introuvable">
      <Container className="flex min-h-[60vh] flex-col justify-center py-20">
        <p className="font-display text-7xl font-bold text-violet-soft">404</p>
        <h1 className="mt-4 text-[clamp(2rem,5vw,3.5rem)] leading-tight font-semibold outline-none">
          Cette époque n’existe pas encore.
        </h1>
        <p className="mt-4 max-w-xl text-lg text-mist">
          L’adresse ne correspond à aucune salle ni à aucune œuvre. Elle a peut-être été mal recopiée.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink to="/" variant="primary">
            Revenir à l’accueil
          </ButtonLink>
          <ButtonLink to="/museum">Ouvrir le musée</ButtonLink>
        </div>
      </Container>
    </Page>
  );
}
