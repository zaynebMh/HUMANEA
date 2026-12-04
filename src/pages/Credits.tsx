import { Link } from 'react-router-dom';
import { Page, PageHeader, Container } from '../components/layout/Page';
import { PHOTOS, photoNote, type Photo } from '../data/photos';
import { EXHIBIT_BY_ID } from '../data/exhibits';
import { NARRATOR_CREDIT } from '../lib/narration';

/** Toutes les images du musée, avec leur auteur, leur licence et leur page source. */
export default function Credits() {
  const art = PHOTOS.filter((p) => p.key.startsWith('art-'));
  const photos = PHOTOS.filter((p) => !p.key.startsWith('art-'));
  return (
    <Page title="Crédits">
      <PageHeader
        title="Crédits"
        lead="Les tableaux sont dans le domaine public. Les photographies viennent de la NASA, de l’ESA, des CDC et de photographes qui partagent leur travail sur Wikimedia Commons, sous licence libre. Merci à eux."
      />
      <Container className="pb-24">
        <section aria-labelledby="credits-art">
          <h2 id="credits-art" className="text-2xl font-semibold">
            Les chefs-d’œuvre
          </h2>
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {art.map((p) => (
              <CreditItem key={p.key} photo={p} />
            ))}
          </ul>
        </section>
        <section aria-labelledby="credits-photos" className="mt-16">
          <h2 id="credits-photos" className="text-2xl font-semibold">
            Les photographies des œuvres
          </h2>
          <p className="mt-2 max-w-3xl text-mist">
            Quand une réussite ne peut pas être photographiée (un algorithme, un traité, un futur pas encore arrivé),
            l’image est une photo d’illustration, et sa légende le dit.
          </p>
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {photos.map((p) => (
              <CreditItem key={p.key} photo={p} />
            ))}
          </ul>
        </section>
        <section aria-labelledby="credits-voix" className="mt-16 max-w-3xl">
          <h2 id="credits-voix" className="text-2xl font-semibold">
            La voix du Conteur
          </h2>
          <p className="mt-3 text-ink/90">
            La narration des 41 œuvres et de la visite guidée est une voix de synthèse, générée hors ligne et fournie
            avec le site : elle est la même sur tous les appareils, sans service payant ni connexion à une API.
          </p>
          <p className="mt-3 text-ink/90">
            {NARRATOR_CREDIT}.{' '}
            <a
              href="https://github.com/OHF-Voice/piper1-gpl"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-gold/60 underline-offset-4 hover:text-gold"
            >
              Piper
              <span className="sr-only"> (nouvel onglet)</span>
            </a>{' '}
            ·{' '}
            <a
              href="https://git.bksp.space/Tjiho/French-tts-model-piper"
              target="_blank"
              rel="noreferrer"
              className="underline decoration-gold/60 underline-offset-4 hover:text-gold"
            >
              modèle « tom »
              <span className="sr-only"> (nouvel onglet)</span>
            </a>
            . Si un fichier ne se charge pas, la voix de votre navigateur lit le même texte.
          </p>
        </section>
      </Container>
    </Page>
  );
}

function CreditItem({ photo }: { photo: Photo }) {
  const exhibit = EXHIBIT_BY_ID[photo.key];
  return (
    <li className="flex gap-4 rounded-2xl border border-line bg-night p-3">
      <img
        src={photo.src}
        alt=""
        loading="lazy"
        decoding="async"
        className="size-20 shrink-0 rounded-lg object-cover"
      />
      <div className="min-w-0 text-sm leading-relaxed">
        {exhibit ? (
          <Link to={`/exhibit/${exhibit.id}`} className="font-semibold text-ink underline-offset-2 hover:underline">
            {exhibit.title}
          </Link>
        ) : (
          <p className="font-semibold text-ink">{photo.caption}</p>
        )}
        {exhibit && <p className="text-mist">{photoNote(photo, exhibit)}</p>}
        <p className="text-mist">
          {photo.author} ·{' '}
          {photo.licenseUrl ? (
            <a href={photo.licenseUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">
              {photo.license}
            </a>
          ) : (
            photo.license
          )}{' '}
          ·{' '}
          <a href={photo.source} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">
            source
            <span className="sr-only"> : Wikimedia Commons, nouvel onglet</span>
          </a>
        </p>
      </div>
    </li>
  );
}
