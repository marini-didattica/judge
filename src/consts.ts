import { withBase } from './utils/base';

export const SITE_NAME = 'Marini Judge';
export const SITE_DESCRIPTION =
  'Problemi di programmazione in Python con correzione automatica nel browser.';

/** Navigation links shared by every page. */
export const navLinks = [
  { href: withBase('/'), label: 'Problemi' },
  { href: withBase('/docs'), label: 'Documentazione' },
];
