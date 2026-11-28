/**
 * The repository's skills, read from `skills/<name>/SKILL.md` and their
 * `references/*.md`, and checked against the Agent Skills specification
 * (https://agentskills.io/specification) and this repository's own rules.
 * `validate.ts` reports the problems; `generate.ts` turns the skills into
 * the website's pages.
 */

import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, normalize, relative, sep } from 'node:path';

import { parse } from 'yaml';

/** The specification's limits. */
export const limits = {
  name: 64,
  description: 1024,
  compatibility: 500,
  /** "Keep your main SKILL.md under 500 lines." */
  bodyLines: 500,
} as const;

/** The frontmatter fields the specification defines. */
const fields = new Set([
  'name',
  'description',
  'license',
  'compatibility',
  'metadata',
  'allowed-tools',
]);

/** Lowercase letters, digits and single hyphens, not at either end. */
const namePattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Every skill here is a Soundor skill, and says so in its name. */
export const namePrefix = 'soundor-';

export interface Reference {
  /** The file, from the skill's directory: `references/realtime.md`. */
  readonly file: string;
  /** The file name without `.md`: the page's slug on the website. */
  readonly slug: string;
  /** Its `# ` heading. */
  readonly title: string;
  /** Its Markdown, without the heading. */
  readonly body: string;
}

export interface Skill {
  readonly name: string;
  readonly description: string;
  readonly license?: string;
  readonly compatibility?: string;
  readonly metadata: Readonly<Record<string, string>>;
  /** The skill's directory, from the repository root: `skills/soundor-dsp`. */
  readonly directory: string;
  /** SKILL.md's Markdown, after the frontmatter. */
  readonly body: string;
  /** Its reference files, in the order SKILL.md first links them. */
  readonly references: readonly Reference[];
}

export interface Problem {
  /** The file, from the repository root. */
  readonly file: string;
  readonly message: string;
}

export interface Result {
  readonly skills: readonly Skill[];
  readonly problems: readonly Problem[];
}

/** Splits `---` YAML frontmatter from the Markdown after it. */
export function splitFrontmatter(
  text: string,
): { yaml: string; body: string } | undefined {
  const match = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  return match ? { yaml: match[1]!, body: match[2]! } : undefined;
}

/**
 * The relative link targets of a Markdown file: `[text](target)` and
 * `[label]: target`, outside code. URLs with a scheme, and links within the
 * page (`#…`), are left out.
 */
export function relativeLinks(markdown: string): string[] {
  const prose = markdown
    .replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[^\n]*$/gm, '')
    .replace(/`[^`\n]*`/g, '');
  const targets = [
    ...prose.matchAll(/\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g),
    ...prose.matchAll(/^\s*\[[^\]]+\]:\s*<?(\S+?)>?(?:\s+"[^"]*")?\s*$/gm),
  ].map((match) => match[1]!);
  return targets.filter(
    (target) => !/^[a-z][a-z0-9+.-]*:/i.test(target) && !target.startsWith('#'),
  );
}

/** A link target without its fragment and query, decoded. */
export function linkPath(target: string): string {
  return decodeURIComponent(target.replace(/[?#].*$/, ''));
}

function lines(text: string): number {
  return text.replace(/\n$/, '').split('\n').length;
}

function isWithin(root: string, path: string): boolean {
  return path === root || path.startsWith(root + sep);
}

/**
 * Reads and checks every skill under `<root>/skills`. Skills with problems
 * are still returned where they could be read, so one run reports all of
 * them.
 */
export function readSkills(root: string): Result {
  const problems: Problem[] = [];
  const skills: Skill[] = [];
  const skillsDir = join(root, 'skills');
  const report = (file: string, message: string) =>
    problems.push({ file: relative(root, file) || file, message });

  if (!existsSync(skillsDir)) {
    report(skillsDir, 'The skills/ directory is missing.');
    return { skills, problems };
  }

  const entries = readdirSync(skillsDir).sort();
  for (const entry of entries) {
    const directory = join(skillsDir, entry);
    if (entry.startsWith('.') || !statSync(directory).isDirectory()) {
      report(
        directory,
        'Only skill directories belong in skills/: move or remove this file.',
      );
      continue;
    }
    const skill = readSkill(root, directory, report);
    if (skill) skills.push(skill);
  }

  if (skills.length === 0 && problems.length === 0) {
    report(skillsDir, 'There are no skills in skills/.');
  }

  const seen = new Map<string, string>();
  for (const skill of skills) {
    const earlier = seen.get(skill.name);
    if (earlier) {
      report(
        join(root, skill.directory, 'SKILL.md'),
        `The name "${skill.name}" is already used by ${earlier}: names must be unique.`,
      );
    }
    seen.set(skill.name, skill.directory);
  }

  return { skills, problems };
}

function readSkill(
  root: string,
  directory: string,
  report: (file: string, message: string) => void,
): Skill | undefined {
  const dirName = directory.split(sep).at(-1)!;
  const file = join(directory, 'SKILL.md');
  if (!existsSync(file)) {
    report(
      directory,
      'SKILL.md is missing: every skill directory needs one, with name and description frontmatter.',
    );
    return undefined;
  }

  const split = splitFrontmatter(readFileSync(file, 'utf8'));
  if (!split) {
    report(
      file,
      'SKILL.md must start with YAML frontmatter between two `---` lines.',
    );
    return undefined;
  }

  let data: unknown;
  try {
    data = parse(split.yaml);
  } catch (error) {
    report(
      file,
      `The frontmatter is not valid YAML: ${(error as Error).message}`,
    );
    return undefined;
  }
  if (typeof data !== 'object' || data === null || Array.isArray(data)) {
    report(file, 'The frontmatter must be a YAML mapping of fields.');
    return undefined;
  }
  const frontmatter = data as Record<string, unknown>;

  for (const key of Object.keys(frontmatter)) {
    if (!fields.has(key)) {
      report(
        file,
        `Unknown frontmatter field "${key}": the specification defines ${[...fields].join(', ')}. Put anything else under metadata.`,
      );
    }
  }

  const { name, description, license, compatibility, metadata } = frontmatter;
  if (typeof name !== 'string' || name.length === 0) {
    report(file, 'The required `name` field is missing or not a string.');
  } else {
    if (name.length > limits.name) {
      report(
        file,
        `\`name\` has ${name.length} characters; the limit is ${limits.name}.`,
      );
    }
    if (!namePattern.test(name)) {
      report(
        file,
        `\`name\` "${name}" may only contain lowercase letters, digits and single hyphens, and must not start or end with a hyphen.`,
      );
    }
    if (name !== dirName) {
      report(
        file,
        `\`name\` "${name}" must match its directory, "${dirName}": rename one of them.`,
      );
    }
    if (!name.startsWith(namePrefix)) {
      report(file, `\`name\` "${name}" must start with "${namePrefix}".`);
    }
  }

  if (typeof description !== 'string' || description.trim().length === 0) {
    report(
      file,
      'The required `description` field is missing or empty: say what the skill does and when an agent should use it.',
    );
  } else if (description.length > limits.description) {
    report(
      file,
      `\`description\` has ${description.length} characters; the limit is ${limits.description}.`,
    );
  }

  if (license !== undefined && typeof license !== 'string') {
    report(file, '`license` must be a string.');
  }
  if (compatibility !== undefined) {
    if (
      typeof compatibility !== 'string' ||
      compatibility.length === 0 ||
      compatibility.length > limits.compatibility
    ) {
      report(
        file,
        `\`compatibility\` must be a string of 1 to ${limits.compatibility} characters.`,
      );
    }
  }
  const meta: Record<string, string> = {};
  if (metadata !== undefined) {
    if (
      typeof metadata !== 'object' ||
      metadata === null ||
      Array.isArray(metadata)
    ) {
      report(file, '`metadata` must be a mapping of string keys to strings.');
    } else {
      for (const [key, value] of Object.entries(metadata)) {
        if (typeof value === 'string') {
          meta[key] = value;
        } else {
          report(
            file,
            `\`metadata.${key}\` must be a string: quote it ("${String(value)}").`,
          );
        }
      }
    }
  }
  if (
    frontmatter['allowed-tools'] !== undefined &&
    typeof frontmatter['allowed-tools'] !== 'string'
  ) {
    report(file, '`allowed-tools` must be a space-separated string.');
  }

  const body = split.body;
  if (body.trim().length === 0) {
    report(file, 'SKILL.md has no instructions after its frontmatter.');
  }
  const bodyLines = lines(body);
  if (bodyLines > limits.bodyLines) {
    report(
      file,
      `SKILL.md's body has ${bodyLines} lines; keep it under ${limits.bodyLines} and move detail into references/.`,
    );
  }

  // References: linked from SKILL.md, one level deep, each with a title.
  const linked = checkLinks(directory, file, body, report);
  const referencesDir = join(directory, 'references');
  const referenceFiles = existsSync(referencesDir)
    ? readdirSync(referencesDir).sort()
    : [];
  if (existsSync(referencesDir) && referenceFiles.length === 0) {
    report(
      referencesDir,
      'references/ is empty: remove it, or add the files SKILL.md links.',
    );
  }

  const references: Reference[] = [];
  for (const entry of referenceFiles) {
    const path = join(referencesDir, entry);
    if (statSync(path).isDirectory()) {
      report(
        path,
        'Keep references one level deep: no directories in references/.',
      );
      continue;
    }
    if (!entry.endsWith('.md')) continue;
    const text = readFileSync(path, 'utf8');
    const heading = /^# (.+)\n+/.exec(text);
    if (!heading) {
      report(path, 'A reference starts with a `# Title` line.');
    }
    if (!linked.has(path)) {
      report(
        path,
        'SKILL.md does not link this reference: an agent never finds it. Link it where it applies, or remove it.',
      );
    }
    checkLinks(directory, path, text, report);
    references.push({
      file: `references/${entry}`,
      slug: entry.slice(0, -'.md'.length),
      title: heading?.[1]!.trim() ?? entry,
      body: heading ? text.slice(heading[0].length) : text,
    });
  }

  const order = [...linked.keys()];
  references.sort(
    (a, b) =>
      order.indexOf(join(directory, a.file)) -
      order.indexOf(join(directory, b.file)),
  );

  if (typeof name !== 'string' || typeof description !== 'string') {
    return undefined;
  }
  return {
    name,
    description: description.trim(),
    ...(typeof license === 'string' ? { license } : {}),
    ...(typeof compatibility === 'string' ? { compatibility } : {}),
    metadata: meta,
    directory: relative(root, directory).split(sep).join('/'),
    body,
    references,
  };
}

/**
 * Checks the relative links of `file` (inside the skill at `directory`):
 * each names a file that exists, inside the skill. Returns the files linked,
 * in order.
 */
function checkLinks(
  directory: string,
  file: string,
  markdown: string,
  report: (file: string, message: string) => void,
): Map<string, true> {
  const linked = new Map<string, true>();
  for (const target of relativeLinks(markdown)) {
    const path = linkPath(target);
    if (path === '') continue;
    const resolved = normalize(join(dirname(file), path));
    if (!isWithin(directory, resolved)) {
      report(
        file,
        `The link "${target}" leaves the skill's directory: skills are installed one at a time, so name another skill instead of linking into it, and link to the web for anything else.`,
      );
      continue;
    }
    if (!existsSync(resolved)) {
      report(file, `The link "${target}" names a file that does not exist.`);
      continue;
    }
    linked.set(resolved, true);
  }
  return linked;
}
