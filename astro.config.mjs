// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';
import { satteri } from '@astrojs/markdown-satteri';
import { docsLinks, docsTables, docsVersions } from './src/lib/docs-markdown.mjs';

// https://astro.build/config
export default defineConfig({
  site: 'https://intentional.foo',
  // Pages that moved. scripts/check-links.mjs checks that each still resolves.
  redirects: {
    '/docs/release/': '/docs/release/adopt/',
    '/docs/verify/': '/docs/cli/release-verification/',
  },
  integrations: [
    // The 404 and the signup confirmation are noindex, so they stay out of the sitemap too.
    sitemap({ filter: (page) => !/\/(404|waitlist-confirmed)\/?$/.test(page) }),
  ],
  // Self-hosted fonts, from the Fontsource packages at the versions in the
  // lockfile, so a build never fetches a font. Astro serves them from the site
  // with metric-adjusted fallbacks. Only the weights the styles use, and the
  // Latin subset.
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Instrument Sans',
      cssVariable: '--font-sans',
      fallbacks: ['system-ui', 'sans-serif'],
      options: {
        variants: [
          { weight: 400, style: 'normal', src: ['@fontsource/instrument-sans/files/instrument-sans-latin-400-normal.woff2'] },
          { weight: 500, style: 'normal', src: ['@fontsource/instrument-sans/files/instrument-sans-latin-500-normal.woff2'] },
          { weight: 600, style: 'normal', src: ['@fontsource/instrument-sans/files/instrument-sans-latin-600-normal.woff2'] },
          { weight: 700, style: 'normal', src: ['@fontsource/instrument-sans/files/instrument-sans-latin-700-normal.woff2'] },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'JetBrains Mono',
      cssVariable: '--font-mono',
      fallbacks: ['ui-monospace', 'monospace'],
      options: {
        variants: [
          { weight: 400, style: 'normal', src: ['@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2'] },
          { weight: 500, style: 'normal', src: ['@fontsource/jetbrains-mono/files/jetbrains-mono-latin-500-normal.woff2'] },
          { weight: 700, style: 'normal', src: ['@fontsource/jetbrains-mono/files/jetbrains-mono-latin-700-normal.woff2'] },
        ],
      },
    },
  ],
  markdown: {
    // Links between docs pages point at their Markdown files; this makes them the pages' URLs,
    // fills in the current version of intentional, and makes the docs' sideways-scrolling tables focusable.
    processor: satteri({ mdastPlugins: [docsLinks, docsVersions], hastPlugins: [docsTables] }),
  },
  server: {
    host: '0.0.0.0',
  },
  vite: {
    plugins: [tailwindcss()]
  }
});