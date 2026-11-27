import { Marked } from 'marked';
import { createHighlighter, type Highlighter } from 'shiki';

/**
 * Images live next to the problem statement (usually in `assets/`) and are
 * emitted by Vite with a content hash. Resolve Markdown image paths against
 * that map so `![](assets/foo.png)` works in both dev and production.
 */
const assetUrls = import.meta.glob('/content/raw/**/*.{png,jpg,jpeg,gif,svg,webp,avif}', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

let highlighterPromise: Promise<Highlighter> | null = null;

function getHighlighter(): Promise<Highlighter> {
  highlighterPromise ??= createHighlighter({
    themes: ['github-light', 'github-dark'],
    langs: ['python', 'bash', 'javascript', 'json', 'text', 'cpp', 'html', 'css'],
  });
  return highlighterPromise;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function resolveAsset(problemDir: string, href: string): string {
  if (/^(?:[a-z]+:)?\/\//i.test(href) || href.startsWith('data:') || href.startsWith('#')) {
    return href;
  }
  try {
    const url = new URL(href, `https://judge.local${problemDir}/`);
    const key = url.pathname;
    const resolved = assetUrls[key];
    if (resolved) return resolved;
    console.warn(`[judge] missing asset "${href}" (looked for ${key})`);
  } catch {
    // Fall through to the original href.
  }
  return href;
}

/**
 * Render problem statements and editorials. The source is authored by the
 * teacher, so raw HTML is allowed; there is no untrusted Markdown on the site.
 */
export async function renderMarkdown(markdown: string, problemDir: string): Promise<string> {
  const highlighter = await getHighlighter();

  const marked = new Marked({
    gfm: true,
    breaks: false,
  });

  marked.use({
    renderer: {
      code({ text, lang }) {
        const language = (lang || 'text').trim().split(/\s+/)[0];
        try {
          return highlighter.codeToHtml(text, {
            lang: language,
            themes: { light: 'github-light', dark: 'github-dark' },
            defaultColor: false,
          });
        } catch {
          return `<pre class="shiki"><code>${escapeHtml(text)}</code></pre>`;
        }
      },
      image({ href, title, text }) {
        const src = resolveAsset(problemDir, href);
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
        return `<img src="${escapeHtml(src)}" alt="${escapeHtml(text)}"${titleAttr} loading="lazy" />`;
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const isExternal = /^(?:https?:)?\/\//i.test(href);
        const attrs = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
        return `<a href="${escapeHtml(href)}"${titleAttr}${attrs}>${text}</a>`;
      },
    },
  });

  return marked.parse(markdown) as string;
}
