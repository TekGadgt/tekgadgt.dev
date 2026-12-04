// @ts-check
import { defineConfig } from 'astro/config';
import keystatic from '@keystatic/astro';
import markdoc from '@astrojs/markdoc';
import cloudflare from '@astrojs/cloudflare';
import react from '@astrojs/react';

// https://astro.build/config
// Keystatic's admin UI requires React and server-rendered routes.
export default defineConfig({
  site: 'https://ryanmcgovern.dev',
  // Every page stays prerendered (static assets never invoke the Worker);
  // only Keystatic's injected /keystatic and /api/keystatic routes run in it.
  output: 'static',
  adapter: cloudflare({
    // No runtime image endpoint; the site doesn't use astro:assets
    imageService: 'compile',
    // Pages read content with Keystatic's createReader (node:fs), which
    // finds nothing under workerd and silently prerenders empty pages
    prerenderEnvironment: 'node',
  }),
  // Nothing uses Astro.session; without this the adapter provisions a KV namespace
  session: false,
  integrations: [
    react(),
    keystatic(),
    markdoc(),
  ],
});
