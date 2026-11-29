import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';

// The repository's brand files, which the README shows too.
import logoDark from '../../assets/brand/svg/soundor-skills-logo-on-dark.svg?url';
import logo from '../../assets/brand/svg/soundor-skills-logo.svg?url';
import { repository, soundor } from './site';

export const layoutOptions = {
  nav: {
    title: (
      <>
        {/* The wordmark is outlined in the theme's ink: one file per theme. */}
        <img
          src={logo}
          alt="Soundor Skills"
          width={90}
          height={36}
          className="h-9 w-auto dark:hidden"
        />
        <img
          src={logoDark}
          alt="Soundor Skills"
          width={90}
          height={36}
          className="hidden h-9 w-auto dark:block"
        />
      </>
    ),
  },
  githubUrl: repository,
  links: [
    { text: 'Skills', url: '/docs/skills' },
    { text: 'Changelog', url: '/docs/changelog' },
    { text: 'Soundor', url: `${soundor}/`, external: true },
  ],
} satisfies BaseLayoutProps;
