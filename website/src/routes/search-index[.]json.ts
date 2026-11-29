import { createFileRoute } from '@tanstack/react-router';
import { createFromSource } from 'fumadocs-core/search/server';

import { source } from '../source';

// Every page, the generated skill pages included, in the static search index.
const search = createFromSource(source, { language: 'english' });

export const Route = createFileRoute('/search-index.json')({
  server: { handlers: { GET: () => search.staticGET() } },
});
