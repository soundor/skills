import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
import { fumadocsMdx } from 'fumadocs-mdx/vite';
import { defineConfig } from 'vite';

import { analytics } from './plugins/analytics.ts';
import { packageManagers } from './plugins/package-managers.ts';

// skills.soundor.dev: Fumadocs on TanStack Start, prerendered to a static
// site in dist/client. The skill pages under content/docs/skills are
// generated from ../skills by scripts/generate.ts, which `pnpm build` and
// `pnpm dev` run first.
export default defineConfig({
  plugins: [
    analytics(),
    fumadocsMdx({
      globalOptions: {
        mdxOptions: {
          remarkNpmOptions: { packageManagers, persist: { id: 'pm' } },
        },
      },
    }),
    tailwindcss(),
    tanstackStart({
      pages: [{ path: '/search-index.json' }, { path: '/sitemap.xml' }],
      prerender: { enabled: true, crawlLinks: true, failOnError: true },
    }),
    react(),
  ],
});
