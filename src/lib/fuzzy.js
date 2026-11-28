/**
 * Tiny fuzzy matcher used by the problem browser.
 *
 * The dataset is small (hundreds of titles), so there is no need for an index
 * or a library: normalising and scanning every title on each keystroke is fast
 * enough and keeps the bundle small.
 */

const WORD_BOUNDARY = /[\s\-_/().[\]{}:,;]/;

/**
 * Lowercase and strip diacritics, so "Città" matches "citta".
 * @param {string} value
 * @returns {string}
 */
export function normalize(value) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * Score one query term against an already-normalised title.
 * Returns 0 when the term does not match.
 * @param {string} term
 * @param {string} text
 * @returns {number}
 */
function scoreTerm(term, text) {
  if (!term) return 0;

  // Contiguous matches always beat subsequence matches.
  const index = text.indexOf(term);
  if (index !== -1) {
    const boundary = index === 0 || WORD_BOUNDARY.test(text[index - 1]);
    return 1000 + (index === 0 ? 120 : boundary ? 60 : 0) + term.length * 4 - index;
  }

  // Subsequence match ("ftrl" -> "Fattoriale"), rewarding consecutive runs and
  // matches at the start of a word.
  let score = 0;
  let termIndex = 0;
  let previous = -2;
  let streak = 0;

  for (let i = 0; i < text.length && termIndex < term.length; i += 1) {
    if (text[i] !== term[termIndex]) continue;

    const consecutive = i === previous + 1;
    const boundary = i === 0 || WORD_BOUNDARY.test(text[i - 1]);
    streak = consecutive ? streak + 1 : 0;
    score += 10 + streak * 6 + (boundary ? 14 : 0);
    previous = i;
    termIndex += 1;
  }

  if (termIndex < term.length) return 0;

  // Prefer shorter titles when the match quality is otherwise equal.
  return score - Math.min(text.length, 200) * 0.1;
}

/**
 * Score a multi-word query against a title. Every term must match somewhere
 * (in any order); the total score is used to rank results.
 *
 * @param {string} query
 * @param {string} title
 * @returns {number} 0 when there is no match, a positive score otherwise.
 */
export function fuzzyScore(query, title) {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return 1;

  const text = normalize(title);
  let total = 0;

  for (const term of terms) {
    const score = scoreTerm(term, text);
    if (score <= 0) return 0;
    total += score;
  }

  return total;
}
