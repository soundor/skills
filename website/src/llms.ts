import { llms } from 'fumadocs-core/source';

import { siteUrl } from './site';
import { source } from './source';

const docsLlms = llms(source, {
  // Only the site-wide bundle and per-page Markdown are prerendered.
  section: () => false,
  renderUrl: ({ url }) => new URL(url, siteUrl).href,
  renderPage: async (page) =>
    `# ${page.data.title} (${page.url})\n\n${await page.data.getText('processed')}`,
});

export async function serveLlms({ request }: { request: Request }) {
  // TanStack Start adds a trailing slash to prerender requests.
  const path = new URL(request.url).pathname.replace(/\/$/, '');
  return (await docsLlms.serve(path)) ?? new Response(null, { status: 404 });
}
