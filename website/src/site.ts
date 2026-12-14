/** The site's own address, for canonical URLs, Open Graph and the sitemap. */
export const siteUrl = 'https://skills.soundor.dev';
export const siteName = 'Soundor Skills';
export const siteDescription =
  'Official agent skills for creating, designing, developing, testing and debugging audio plugins with Soundor.';
export const repository = 'https://github.com/soundor/skills';
export const soundor = 'https://soundor.dev';

/** An absolute URL on the site, for `path` such as `/docs/skills`. */
export function absolute(path: string): string {
  return new URL(path, siteUrl).href;
}

/** GitHub Pages serves HTML pages at directory URLs. Keep file URLs unchanged. */
export function pageUrl(path: string): string {
  return absolute(`${path.replace(/\/$/, '')}/`);
}

/** The tags every page has for its title, description and address. */
export function pageHead(options: {
  title: string;
  description: string;
  path: string;
}) {
  const url = pageUrl(options.path);
  return {
    meta: [
      { title: options.title },
      { name: 'description', content: options.description },
      { property: 'og:title', content: options.title },
      { property: 'og:description', content: options.description },
      { property: 'og:url', content: url },
    ],
    links: [{ rel: 'canonical', href: url }],
  };
}
