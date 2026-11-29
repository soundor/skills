/**
 * The evaluation scenarios in `evals/scenarios/*.md`: Markdown with
 * frontmatter naming the scenario and the skills it exercises, and the
 * sections every scenario has. They are read by people and agents running an
 * evaluation by hand; this checks that they stay complete and name skills
 * that exist.
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { parse } from 'yaml';

import { type Problem, splitFrontmatter } from './skills.ts';

/** The sections a scenario has, in this order. */
export const sections = [
  'Prompt',
  'Expected behavior',
  'Deliverables',
  'Verification',
  'Common failures',
] as const;

export interface Scenario {
  readonly id: string;
  readonly title: string;
  readonly skills: readonly string[];
}

export function readScenarios(
  root: string,
  skillNames: ReadonlySet<string>,
): { scenarios: Scenario[]; problems: Problem[] } {
  const scenarios: Scenario[] = [];
  const problems: Problem[] = [];
  const directory = join(root, 'evals', 'scenarios');
  if (!existsSync(directory)) {
    return {
      scenarios,
      problems: [
        { file: 'evals/scenarios', message: 'The directory is missing.' },
      ],
    };
  }

  for (const entry of readdirSync(directory).sort()) {
    if (!entry.endsWith('.md')) continue;
    const file = `evals/scenarios/${entry}`;
    const report = (message: string) => problems.push({ file, message });
    const split = splitFrontmatter(
      readFileSync(join(directory, entry), 'utf8'),
    );
    if (!split) {
      report('A scenario starts with YAML frontmatter (title, skills).');
      continue;
    }
    const data = parse(split.yaml) as Record<string, unknown> | null;
    const title = data?.['title'];
    const skills = data?.['skills'];
    if (typeof title !== 'string' || title.length === 0) {
      report('`title` is missing.');
    }
    if (
      !Array.isArray(skills) ||
      skills.length === 0 ||
      !skills.every((skill) => typeof skill === 'string')
    ) {
      report('`skills` must list the names of the skills it exercises.');
      continue;
    }
    for (const skill of skills as string[]) {
      if (!skillNames.has(skill)) {
        report(`\`skills\` names "${skill}", which is not a skill in skills/.`);
      }
    }
    const headings = [...split.body.matchAll(/^## (.+)$/gm)].map((m) =>
      m[1]!.trim(),
    );
    const missing = sections.filter((section) => !headings.includes(section));
    if (missing.length > 0) {
      report(`Sections missing: ${missing.map((s) => `## ${s}`).join(', ')}.`);
    }
    scenarios.push({
      id: entry.slice(0, -'.md'.length),
      title: String(title),
      skills: skills as string[],
    });
  }

  if (scenarios.length === 0 && problems.length === 0) {
    problems.push({
      file: 'evals/scenarios',
      message: 'There are no scenarios.',
    });
  }
  return { scenarios, problems };
}
