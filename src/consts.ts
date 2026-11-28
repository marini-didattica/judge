import { withBase } from './utils/base';

export const SITE_NAME = 'Marini Judge';
export const SITE_DESCRIPTION =
  'Problemi di programmazione in Python con correzione automatica nel browser.';

/** Main didattica site. */
export const MAIN_SITE_URL = 'https://didattica.mattia-marini.com/';

/** Entry shown at the right of the navigation bar. */
export const mainSiteLink = { href: MAIN_SITE_URL, label: 'Sito principale' };

/** Navigation links shared by every page. */
export const navLinks = [
  { href: withBase('/'), label: 'Problemi' },
  { href: withBase('/guida'), label: 'Guida' },
];
