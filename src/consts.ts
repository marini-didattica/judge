import { withBase } from './utils/base';

export const SITE_NAME = 'Marini Judge';
export const SITE_DESCRIPTION =
  'Problemi di programmazione in Python con correzione automatica nel browser.';

/** Main didattica site. */
export const MAIN_SITE_URL = 'https://didattica.mattia-marini.com/';

/** Navigation links shared by every page. */
export const navLinks = [
  { href: withBase('/'), label: 'Problemi' },
  { href: withBase('/guida'), label: 'Guida' },
  // External apps live at the end of the bar and open in a new tab.
  { href: MAIN_SITE_URL, label: 'Sito principale' },
];
