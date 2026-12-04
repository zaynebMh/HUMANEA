import { Link } from 'react-router-dom';
import { Ornament } from './Logo';
import { ROOMS } from '../../data/rooms';
import logoDark from '../../assets/humanea-logo-dark.webp';

const ROMAN = ['I', 'II', 'III', 'IV', 'V'];

/** Pied de page bleu nuit dans les deux thèmes, comme le socle du musée. */
export function Footer() {
  return (
    <footer className="theme-dark mt-10 bg-abyss text-ink">
      <div className="gold-rule" aria-hidden="true" />
      <div className="mx-auto max-w-7xl px-5 pt-14 pb-10 sm:px-8">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div className="max-w-sm">
            <img src={logoDark} alt="HUMANÉA, le musée des grandes réussites de l’humanité" className="w-64" width={1200} height={648} loading="lazy" />
            <p className="mt-5 text-[0.95rem] text-mist">
              Les réussites datées de 2006 à 2026 sont réelles et sourcées. Celles de 2027 à 2046 sont imaginées par
              l’équipe et toujours signalées comme telles.
            </p>
          </div>

          <nav aria-label="Salles">
            <h2 className="caps mb-4 text-[0.72rem] text-gold-ink">Les salles</h2>
            <ul className="space-y-2.5 text-[0.95rem]">
              {ROOMS.map((r, i) => (
                <li key={r.id}>
                  <Link to={`/museum/${r.id}`} className="text-mist transition-colors hover:text-ink">
                    <span className="caps mr-2 text-[0.7rem] text-gold-ink">{ROMAN[i]}</span>
                    <span>{r.nameFr}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Participer">
            <h2 className="caps mb-4 text-[0.72rem] text-gold-ink">Participer</h2>
            <ul className="space-y-2.5 text-[0.95rem]">
              <li><Link to="/visite" className="text-mist hover:text-ink">Visite 3D</Link></li>
              <li><Link to="/time-machine" className="text-mist hover:text-ink">Time Machine</Link></li>
              <li><Link to="/challenge" className="text-mist hover:text-ink">Future Challenge</Link></li>
              <li><Link to="/create" className="text-mist hover:text-ink">Créer le futur</Link></li>
              <li><Link to="/passport" className="text-mist hover:text-ink">Mon passeport</Link></li>
            </ul>
          </nav>

          <nav aria-label="Informations">
            <h2 className="caps mb-4 text-[0.72rem] text-gold-ink">Informations</h2>
            <ul className="space-y-2.5 text-[0.95rem]">
              <li><Link to="/accessibility" className="text-mist hover:text-ink">Accessibilité</Link></li>
              <li><Link to="/museum" className="text-mist hover:text-ink">Toute la collection</Link></li>
              <li><Link to="/credits" className="text-mist hover:text-ink">Crédits</Link></li>
            </ul>
          </nav>
        </div>
        <Ornament className="mt-12" />
        <p className="caps mt-6 text-center text-[0.65rem] tracking-[0.3em] text-mist">
          Conçu pendant la Nuit de l’Info 2026
        </p>
      </div>
    </footer>
  );
}
