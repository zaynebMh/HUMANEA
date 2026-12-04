/** L'en-tête flotte au-dessus de la page et se pose en transparence sur les tableaux. */
export const HEADER_OVERLAY = true;

/** Pages qui s'ouvrent sur un chef-d'œuvre en plein écran : l'en-tête y est transparent tant qu'on n'a pas défilé. */
export const hasArtHero = (pathname: string) => pathname === '/' || /^\/museum\/[^/]+$/.test(pathname);
