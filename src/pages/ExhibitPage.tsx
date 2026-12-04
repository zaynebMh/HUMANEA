import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  CubeIcon as Cube,
  ArrowLeftIcon as ArrowLeft,
  ArrowRightIcon as ArrowRight,
  LinkSimpleIcon as LinkIcon,
  StopIcon as Square,
  SpeakerHighIcon as Volume2,
} from '@phosphor-icons/react';
import { Page, Container } from '../components/layout/Page';
import { Button, ButtonLink } from '../components/ui/Button';
import { StatusBadge } from '../components/ui/StatusBadge';
import { MovingImage } from '../components/art/Art';
import { exhibitPhoto, photoNote } from '../data/photos';
import { ExhibitCard } from '../components/museum/Cards';
import { FavoriteButton } from '../components/museum/FavoriteButton';
import { EXHIBIT_BY_ID, exhibitsByRoom } from '../data/exhibits';
import { ROOM_BY_ID } from '../data/rooms';
import { useMuseumStore } from '../store/useMuseumStore';
import { toast } from '../store/useToastStore';
import { narrationSupported, narrationText, playNarration, stopNarration } from '../lib/narration';
import { cn } from '../lib/utils';
import NotFound from './NotFound';

export default function ExhibitPage() {
  const { exhibitId = '' } = useParams();
  const exhibit = EXHIBIT_BY_ID[exhibitId];
  const markVisited = useMuseumStore((s) => s.markVisited);
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    if (exhibit) markVisited(exhibit.id);
    return () => {
      stopNarration();
      setSpeaking(false);
    };
  }, [exhibit, markVisited]);

  if (!exhibit) return <NotFound />;

  const room = ROOM_BY_ID[exhibit.room];
  const pic = exhibitPhoto(exhibit);
  const siblings = exhibitsByRoom(room.id);
  const index = siblings.findIndex((e) => e.id === exhibit.id);
  const prev = siblings[index - 1];
  const next = siblings[index + 1];
  const related = siblings.filter((e) => e.id !== exhibit.id).slice(0, 3);
  const imagined = exhibit.status === 'imagined';
  const ExhibitIcon = exhibit.icon;

  const toggleSpeech = () => {
    if (speaking) {
      stopNarration();
      setSpeaking(false);
      return;
    }
    setSpeaking(true);
    playNarration(exhibit.id, 'fiche', narrationText(exhibit, 'fiche'), () => setSpeaking(false));
  };

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast('Lien copié', 'Partagez cette œuvre avec qui vous voulez.', 'success');
    } catch {
      toast('Copie impossible', 'Votre navigateur bloque le presse-papiers. Copiez l’adresse de la page.');
    }
  };

  return (
    <Page title={exhibit.title}>
      <Container className="pt-8">
        <nav aria-label="Fil d’Ariane">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-mist">
            <li>
              <Link to="/museum" className="hover:text-ink">
                Le musée
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link to={`/museum/${room.id}`} className="hover:text-ink">
                {room.nameFr}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="text-ink">
              {exhibit.title}
            </li>
          </ol>
        </nav>

        <div className="mt-8 grid gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
          <figure className="lg:sticky lg:top-28 lg:self-start">
            <div
              className={cn(
                'theme-dark relative overflow-hidden rounded-sm bg-[#0b1220] p-2.5 shadow-card',
                imagined ? 'holo' : 'frame',
              )}
            >
              <MovingImage
                photo={pic}
                alt={photoNote(pic, exhibit)}
                priority
                variant={imagined ? 'b' : 'a'}
                className="aspect-[4/3]"
              />
              <span
                className="pointer-events-none absolute top-5 left-5 inline-flex items-center gap-2 rounded-full bg-black/45 py-1.5 pr-3.5 pl-1.5 text-sm font-semibold text-[#fffaf0] backdrop-blur-md"
                aria-hidden="true"
              >
                <span
                  className="grid size-8 place-items-center rounded-full"
                  style={{ background: `linear-gradient(135deg, ${room.accent}, ${room.accent2})` }}
                >
                  <ExhibitIcon className="size-4.5 text-white" weight="fill" />
                </span>
                {exhibit.year}
              </span>
            </div>
            <figcaption className="mt-3 text-sm leading-relaxed text-mist">
              <span className="text-ink">{photoNote(pic, exhibit)}.</span>{' '}
              Photo : {pic.author},{' '}
              {pic.licenseUrl ? (
                <a href={pic.licenseUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">
                  {pic.license}
                </a>
              ) : (
                pic.license.toLowerCase()
              )}
              ,{' '}
              <a href={pic.source} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-ink">
                Wikimedia Commons
                <span className="sr-only"> (nouvel onglet)</span>
              </a>
              .
            </figcaption>
          </figure>

          <article>
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={exhibit.status} />
              <span className="text-sm text-mist">{exhibit.category}</span>
            </div>
            <p className="mt-6 font-display text-5xl font-bold tabular-nums" style={{ color: room.ink }}>
              {exhibit.year}
            </p>
            <h1 className="mt-3 text-[clamp(2rem,4.5vw,3.25rem)] leading-[1.05] font-semibold outline-none">
              {exhibit.title}
            </h1>
            <p className="mt-6 text-xl leading-relaxed text-ink/90">{exhibit.summary}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              <FavoriteButton id={exhibit.id} title={exhibit.title} variant="full" />
              {narrationSupported() && (
                <Button onClick={toggleSpeech} aria-pressed={speaking}>
                  {speaking ? <Square className="size-4" aria-hidden="true" /> : <Volume2 className="size-5" aria-hidden="true" />}
                  {speaking ? 'Arrêter la lecture' : 'Écouter la fiche'}
                </Button>
              )}
              <Button onClick={copyLink}>
                <LinkIcon className="size-4" aria-hidden="true" />
                Copier le lien
              </Button>
              <ButtonLink to={`/visite?year=${exhibit.year}&exhibit=${exhibit.id}`}>
                <Cube className="size-5" aria-hidden="true" />
                Voir dans le musée 3D
              </ButtonLink>
            </div>

            <dl className="mt-12 space-y-8">
              <div className="border-l-2 pl-5" style={{ borderColor: room.ink }}>
                <dt className="font-display text-sm font-semibold">Le problème</dt>
                <dd className="mt-2 text-lg text-ink/90">{exhibit.problem}</dd>
              </div>
              <div className="border-l-2 pl-5" style={{ borderColor: room.ink }}>
                <dt className="font-display text-sm font-semibold">L’impact sur l’humanité</dt>
                <dd className="mt-2 text-lg text-ink/90">{exhibit.impact}</dd>
              </div>
            </dl>

            <figure className="glass mt-12 rounded-3xl p-7">
              <figcaption className="font-display text-sm font-semibold" style={{ color: room.ink }}>
                L’histoire
              </figcaption>
              <blockquote className="mt-3 text-xl leading-relaxed">{exhibit.story}</blockquote>
            </figure>

            <p className="mt-8 text-sm text-mist">
              {imagined ? (
                <>
                  Ceci est une <strong className="text-violet-soft">vision imaginée</strong> pour {exhibit.year}. Elle n’a
                  pas (encore) eu lieu.
                </>
              ) : (
                <>
                  <strong className="text-verified">Source :</strong> {exhibit.source}
                </>
              )}
            </p>
          </article>
        </div>

        <nav aria-label="Œuvres voisines" className="mt-20 grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
          {prev ? (
            <ButtonLink to={`/exhibit/${prev.id}`} className="h-auto justify-start rounded-3xl px-6 py-4 text-left">
              <ArrowLeft className="size-5 shrink-0" aria-hidden="true" />
              <span>
                <span className="block text-sm font-normal text-mist">Œuvre précédente, {prev.year}</span>
                {prev.title}
              </span>
            </ButtonLink>
          ) : (
            <span />
          )}
          {next && (
            <ButtonLink to={`/exhibit/${next.id}`} className="h-auto justify-end rounded-3xl px-6 py-4 text-right">
              <span>
                <span className="block text-sm font-normal text-mist">Œuvre suivante, {next.year}</span>
                {next.title}
              </span>
              <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
            </ButtonLink>
          )}
        </nav>

        <section aria-labelledby="related-title" className="mt-20">
          <h2 id="related-title" className="text-2xl font-semibold">
            Dans la même salle
          </h2>
          <ul className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((e) => (
              <li key={e.id}>
                <ExhibitCard exhibit={e} />
              </li>
            ))}
          </ul>
        </section>
      </Container>
    </Page>
  );
}
