import { createFileRoute } from '@tanstack/react-router';

import { absolute } from '../site';
import { source } from '../source';

/** The home page and every documentation page, skills included. */
export function sitemap(): string {
  const urls = ['/', ...source.getPages().map((page) => page.url)];
  const entries = urls.map((url) => `  <url><loc>${absolute(url)}</loc></url>`);
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...entries,
    '</urlset>',
    '',
  ].join('\n');
}

export const Route = createFileRoute('/sitemap.xml')({
  server: {
    handlers: {
      GET: () =>
        new Response(sitemap(), {
          headers: { 'content-type': 'application/xml; charset=utf-8' },
        }),
    },
  },
});
