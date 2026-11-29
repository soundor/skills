/** Generate the website's skill summaries, catalog, and changelog. */

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

import { stringify } from 'yaml';

import { readSkills, type Skill } from './skills.ts';

const repository = 'https://github.com/soundor/skills';
const skillsUrl = '/docs/skills';

function installCommand(name?: string): string {
  return `npx skills add soundor/skills${name ? ` --skill ${name}` : ''}`;
}

function pageUrl(skill: string): string {
  return `${skillsUrl}/${skill}`;
}

/** The description's first sentence, for the catalog and page header. */
export function summary(description: string): string {
  const match = /^(.+?[.!?])(?:\s|$)/.exec(description);
  return (match?.[1] ?? description).trim();
}

function page(frontmatter: Record<string, unknown>, body: string): string {
  return `---\n${stringify(frontmatter, { lineWidth: 0 })}---\n\n${body.trim()}\n`;
}

function skillPage(skill: Skill): string {
  const description = summary(skill.description);
  const useWhen = /(?:^|\.\s+)(Use when\b.*)$/s.exec(skill.description)?.[1];
  return page(
    { title: skill.name, description },
    [
      ...(useWhen && useWhen !== description ? [useWhen, ''] : []),
      '```npm',
      installCommand(skill.name),
      '```',
      '',
      `[Read SKILL.md on GitHub](${repository}/blob/main/${skill.directory}/SKILL.md)`,
    ].join('\n'),
  );
}

/** The overview of every skill, at /docs/skills. */
function overviewPage(skills: readonly Skill[]): string {
  const rows = skills.map(
    (skill) =>
      `| [${skill.name}](${pageUrl(skill.name)}) | ${summary(skill.description).replace(/\|/g, '\\|')} |`,
  );
  const commands = skills.map((skill) => installCommand(skill.name));
  return page(
    {
      title: 'Overview',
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

function catalog(skills: readonly Skill[]) {
  return skills.map((skill) => ({
    name: skill.name,
    summary: summary(skill.description),
    url: pageUrl(skill.name),
  }));
}

/** Writes the skill pages and the homepage catalog under `root`. */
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
    writeFileSync(join(content, `${skill.name}.md`), skillPage(skill));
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
  console.log(
    `Generated ${skills.length} skill pages in ${relative(root, join(root, 'website/content/docs/skills'))}.`,
  );
}
