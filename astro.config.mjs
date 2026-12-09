// @ts-check
import { defineConfig } from 'astro/config';

import tailwindcss from '@tailwindcss/vite';
import sitemap from '@astrojs/sitemap';

// https://astro.build/config
export default defineConfig({
  site: 'https://intentional.foo',
  integrations: [
    // The 404 and the signup confirmation are noindex, so they stay out of the sitemap too.
    sitemap({ filter: (page) => !/\/(404|waitlist-confirmed)\/?$/.test(page) }),
  ],
  server: {
    host: '0.0.0.0',
  },
  vite: {
    plugins: [tailwindcss()]
  }
});