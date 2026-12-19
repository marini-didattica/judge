import { withBase } from './utils/base';

export const SITE_NAME = 'Marini Judge';
export const SITE_DESCRIPTION =
  'Problemi di programmazione in Python con correzione automatica nel browser.';

/** Main didattica site (landing page). */
export const MAIN_SITE_URL = 'https://didattica.mattia-marini.com/';

/** Material site. */
export const MATERIAL_URL = 'https://materiale.didattica.mattia-marini.com/';

/** Sections of this site shown in the centre of the navbar. */
export const navLinks = [
  { href: withBase('/'), label: 'Problemi' },
  { href: withBase('/contests/'), label: 'Contests' },
  { href: withBase('/guida/'), label: 'Guida' },
];

/** Links to the other sites, shown before the user controls. */
export const siteLinks = [
  { href: MAIN_SITE_URL, label: 'Sito principale' },
  { href: MATERIAL_URL, label: 'Materiale' },
];
