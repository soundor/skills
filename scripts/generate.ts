/**
 * `pnpm generate`: the website's skill pages and catalog, from skills/.
 *
 * SKILL.md and its references are the documentation; the website shows them
 * rather than copies kept in step by hand. This writes, from scratch each
 * time (the outputs are ignored by Git):
 *
 * - `website/content/docs/skills/`: an overview, a page per skill (its
 *   SKILL.md) and a page per reference, with frontmatter Fumadocs reads and
 *   links between the files turned into links between the pages;
 * - `website/src/catalog.gen.ts`: the skills and their references, for the
 *   home page;
 * - `website/content/docs/changelog.md`: the changelog from CHANGELOG.md.
 *
 * It refuses to write anything while `pnpm validate` would fail.
 */

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, normalize, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { stringify } from 'yaml';

import { linkPath, readSkills, type Skill } from './skills.ts';

export const repository = 'https://github.com/soundor/skills';
/** The skills' pages on the website. */
export const skillsUrl = '/docs/skills';

/** The install command for one skill, or for all of them. */
export function installCommand(name?: string): string {
  return `npx skills add soundor/skills${name ? ` --skill ${name}` : ''}`;
}

/** The URL of a skill's page, or of one of its references. */
export function pageUrl(skill: string, reference?: string): string {
  return `${skillsUrl}/${skill}${reference ? `/${reference}` : ''}`;
}

/**
 * The description's first sentence: what the skill does, for the catalog.
 * The rest says when to use it, which the skill's page shows.
 */
export function summary(description: string): string {
  const match = /^(.+?[.!?])(?:\s|$)/.exec(description);
  return (match?.[1] ?? description).trim();
}

/**
 * `markdown` (from `file`, in `skill`) with its relative links pointed at
 * the website: SKILL.md and references at their pages, any other file at
 * GitHub. Code blocks are left as they are.
 */
export function rewriteLinks(
  markdown: string,
  skill: Pick<Skill, 'name' | 'directory'>,
  file: string,
): string {
  const rewrite = (target: string): string => {
    if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith('#')) {
      return target;
    }
    const fragment = /#.*$/.exec(target)?.[0] ?? '';
    const path = normalize(join(dirname(file), linkPath(target)))
      .split(sep)
      .join('/');
    if (path === 'SKILL.md') return pageUrl(skill.name) + fragment;
    const reference = /^references\/([^/]+)\.md$/.exec(path);
    if (reference) return pageUrl(skill.name, reference[1]) + fragment;
    return `${repository}/blob/main/${skill.directory}/${path}${fragment}`;
  };
  return outsideCode(markdown, (part) =>
    part
      .replace(
        /\]\(\s*<?([^)\s>]+)>?((?:\s+"[^"]*")?\s*)\)/g,
        (_, target: string, title: string) => `](${rewrite(target)}${title})`,
      )
      .replace(
        /^(\s*\[[^\]]+\]:\s*)<?(\S+?)>?((?:\s+"[^"]*")?\s*)$/gm,
        (_, label: string, target: string, title: string) =>
          `${label}${rewrite(target)}${title}`,
      ),
  );
}

/** `markdown` with `change` applied to everything outside fenced code. */
export function outsideCode(
  markdown: string,
  change: (prose: string) => string,
): string {
  return markdown
    .split(/(^(?:```|~~~)[^\n]*\n[\s\S]*?^(?:```|~~~)[^\n]*$)/m)
    .map((part, index) => (index % 2 === 1 ? part : change(part)))
    .join('');
}

function page(frontmatter: Record<string, unknown>, body: string): string {
  return `---\n${stringify(frontmatter, { lineWidth: 0 })}---\n\n${body.trim()}\n`;
}

/** The page of one skill: how to install it, then its SKILL.md. */
export function skillPage(skill: Skill): string {
  const references =
    skill.references.length === 0
      ? ''
      : [
          '',
          '## References',
          '',
          'The skill reads these when a task needs them:',
          '',
          ...skill.references.map(
            (reference) =>
              `- [${reference.title}](${pageUrl(skill.name, reference.slug)})`,
          ),
        ].join('\n');
  const intro = [
    '<!-- Generated from SKILL.md by scripts/generate.ts. Edit the skill, not this page. -->',
    '',
    '```npm',
    installCommand(skill.name),
    '```',
    '',
    `[SKILL.md on GitHub](${repository}/blob/main/${skill.directory}/SKILL.md)`,
    '',
    '## When an agent uses it',
    '',
    skill.description,
    '',
    '## Instructions',
    '',
    '',
  ].join('\n');
  // The page's title replaces the skill's own; its other headings sit under
  // "Instructions".
  const body = outsideCode(
    rewriteLinks(skill.body, skill, 'SKILL.md').replace(/^\s*# [^\n]*\n+/, ''),
    (prose) =>
      prose.replace(/^(#{2,5}) /gm, (_, hashes: string) => `${hashes}# `),
  );
  return page(
    { title: skill.name, description: summary(skill.description) },
    `${intro}${body}${references}`,
  );
}

/** The overview of every skill, at /docs/skills. */
export function overviewPage(skills: readonly Skill[]): string {
  const rows = skills.map(
    (skill) =>
      `| [${skill.name}](${pageUrl(skill.name)}) | ${summary(skill.description).replace(/\|/g, '\\|')} |`,
  );
  const commands = skills.map((skill) => installCommand(skill.name));
  return page(
    {
      title: 'All skills',
      description: `The ${skills.length} Soundor skills, and the command that installs each.`,
    },
    [
      '<!-- Generated from skills/ by scripts/generate.ts. -->',
      '',
      'Each skill is a directory in the repository with a `SKILL.md` and, where it needs them, reference files the agent reads on demand. Install all of them:',
      '',
      '```npm',
      installCommand(),
      '```',
      '',
      '| Skill | What it does |',
      '| ----- | ------------ |',
      ...rows,
      '',
      '## Install one skill',
      '',
      ...commands.flatMap((command) => ['```npm', command, '```', '']),
    ].join('\n'),
  );
}

export interface CatalogEntry {
  readonly name: string;
  readonly summary: string;
  readonly description: string;
  readonly url: string;
  readonly source: string;
  readonly install: string;
  readonly references: readonly { title: string; url: string }[];
}

export function catalog(skills: readonly Skill[]): CatalogEntry[] {
  return skills.map((skill) => ({
    name: skill.name,
    summary: summary(skill.description),
    description: skill.description,
    url: pageUrl(skill.name),
    source: `${repository}/tree/main/${skill.directory}`,
    install: installCommand(skill.name),
    references: skill.references.map((reference) => ({
      title: reference.title,
      url: pageUrl(skill.name, reference.slug),
    })),
  }));
}

/** Writes the pages and the catalog under `root`. */
export function generate(root: string): readonly Skill[] {
  const { skills, problems } = readSkills(root);
  if (problems.length > 0) {
    for (const problem of problems) {
      console.error(`${problem.file}: ${problem.message}`);
    }
    throw new Error(
      'The skills have problems (pnpm validate): nothing was generated.',
    );
  }

  const content = join(root, 'website', 'content', 'docs', 'skills');
  rmSync(content, { recursive: true, force: true });
  mkdirSync(content, { recursive: true });
  writeFileSync(join(content, 'index.md'), overviewPage(skills));
  writeFileSync(
    join(content, 'meta.json'),
    `${JSON.stringify({ title: 'Skills', pages: ['index', ...skills.map((s) => s.name)] }, null, 2)}\n`,
  );

  for (const skill of skills) {
    const directory = join(content, skill.name);
    mkdirSync(directory);
    writeFileSync(join(directory, 'index.md'), skillPage(skill));
    writeFileSync(
      join(directory, 'meta.json'),
      `${JSON.stringify({ title: skill.name, pages: skill.references.map((r) => r.slug) }, null, 2)}\n`,
    );
    for (const reference of skill.references) {
      const body = [
        `<!-- Generated from ${skill.directory}/${reference.file} by scripts/generate.ts. Edit the skill, not this page. -->`,
        '',
        `[${skill.name}](${pageUrl(skill.name)}) reads this reference when a task needs it. [Source on GitHub](${repository}/blob/main/${skill.directory}/${reference.file})`,
        '',
        rewriteLinks(reference.body, skill, reference.file),
      ].join('\n');
      writeFileSync(
        join(directory, `${reference.slug}.md`),
        page(
          {
            title: reference.title,
            description: `A reference of the ${skill.name} skill.`,
          },
          body,
        ),
      );
    }
  }

  writeFileSync(
    join(root, 'website', 'src', 'catalog.gen.ts'),
    [
      '// Generated from skills/ by scripts/generate.ts: do not edit.',
      '',
      `export const skills = ${JSON.stringify(catalog(skills), null, 2)} as const;`,
      '',
    ].join('\n'),
  );
  return skills;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const skills = generate(root);
  const changelog = readFileSync(join(root, 'CHANGELOG.md'), 'utf8');
  writeFileSync(
    join(root, 'website/content/docs/changelog.md'),
    page(
      {
        title: 'Changelog',
        description: 'New skills, improvements, and fixes.',
      },
      changelog.replace(/^# Changelog\r?\n/, ''),
    ),
  );
  const references = skills.reduce((n, s) => n + s.references.length, 0);
  console.log(
    `Generated ${skills.length} skill pages and ${references} reference pages in ${relative(root, join(root, 'website/content/docs/skills'))}.`,
  );
}
