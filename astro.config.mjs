// @ts-check
import { defineConfig, fontProviders } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://intentional.foo',
  integrations: [
    // The 404 and the signup confirmation are noindex, so they stay out of the sitemap too.
    sitemap({ filter: (page) => !/\/(404|waitlist-confirmed)\/?$/.test(page) }),
  ],
  // Self-hosted fonts: Astro downloads these from Fontsource at build time and
  // serves them from the site, with metric-adjusted fallbacks. Only the weights
  // the styles use, and the Latin subset.
  fonts: [
    {
      provider: fontProviders.fontsource(),
      name: 'Instrument Sans',
      cssVariable: '--font-sans',
      weights: [400, 500, 600, 700],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['system-ui', 'sans-serif'],
    },
    {
      provider: fontProviders.fontsource(),
      name: 'JetBrains Mono',
      cssVariable: '--font-mono',
      weights: [400, 500, 700],
      styles: ['normal'],
      subsets: ['latin'],
      fallbacks: ['ui-monospace', 'monospace'],
    },
  ],
  server: {
    host: '0.0.0.0',
  },
  vite: {
    plugins: [tailwindcss()]
  }
});