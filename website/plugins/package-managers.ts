import convert from 'npm-to-yarn';

/**
 * Commands as tabs for pnpm and npm, pnpm first, as on soundor.dev:
 * Fumadocs' `remarkNpm` turns an `npm` code block into them
 * (`npx skills add …` becomes `pnpm dlx skills add …`).
 */
export const packageManagers = (['pnpm', 'npm'] as const).map((name) => ({
  name,
  command: (command: string) =>
    command
      .split('\n')
      .map((line) => convert(line, name))
      .join('\n'),
}));
