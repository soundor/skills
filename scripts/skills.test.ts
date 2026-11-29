import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';

import { readScenarios } from './evals.ts';
import {
  catalog,
  generate,
  outsideCode,
  rewriteLinks,
  summary,
} from './generate.ts';
import { readSkills, relativeLinks } from './skills.ts';

const repository = fileURLToPath(new URL('..', import.meta.url));

/** A repository in a temporary directory, with `files` in it. */
function fixture(files: Record<string, string>): string {
  const root = mkdtempSync(join(tmpdir(), 'soundor-skills-'));
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), text);
  }
  return root;
}

const skill = (name: string, body = '# Title\n\nDo it.\n', extra = '') =>
  `---\nname: ${name}\ndescription: Does a thing. Use when testing.\n${extra}---\n\n${body}`;

function messages(root: string): string[] {
  return readSkills(root).problems.map((p) => `${p.file}: ${p.message}`);
}

describe('the repository', () => {
  test('its skills are valid', () => {
    const { skills, problems } = readSkills(repository);
    assert.deepEqual(problems, []);
    assert.ok(skills.length >= 6);
  });

  test('its evaluation scenarios name existing skills', () => {
    const names = new Set(readSkills(repository).skills.map((s) => s.name));
    const { scenarios, problems } = readScenarios(repository, names);
    assert.deepEqual(problems, []);
    assert.ok(scenarios.length >= 8);
  });
});

describe('validation', () => {
  test('accepts a minimal skill', () => {
    assert.deepEqual(
      messages(fixture({ 'skills/soundor-a/SKILL.md': skill('soundor-a') })),
      [],
    );
  });

  test('requires SKILL.md in every skill directory', () => {
    const root = fixture({ 'skills/soundor-a/notes.md': 'x' });
    assert.match(messages(root).join('\n'), /SKILL\.md is missing/);
  });

  test('requires frontmatter', () => {
    const root = fixture({ 'skills/soundor-a/SKILL.md': '# No frontmatter' });
    assert.match(messages(root).join('\n'), /YAML frontmatter/);
  });

  test('reports invalid YAML', () => {
    const root = fixture({
      'skills/soundor-a/SKILL.md': '---\nname: [soundor-a\n---\n\nx',
    });
    assert.match(messages(root).join('\n'), /not valid YAML/);
  });

  test('checks the name against the specification and the directory', () => {
    const root = fixture({
      'skills/soundor-a/SKILL.md': skill('Soundor--A'),
      'skills/other/SKILL.md': skill('other'),
    });
    const all = messages(root).join('\n');
    assert.match(all, /lowercase letters, digits and single hyphens/);
    assert.match(all, /must match its directory/);
    assert.match(all, /must start with "soundor-"/);
  });

  test('limits the name and description', () => {
    const long = `soundor-${'a'.repeat(60)}`;
    const root = fixture({
      [`skills/${long}/SKILL.md`]: `---\nname: ${long}\ndescription: ${'d'.repeat(1025)}\n---\n\nx`,
    });
    const all = messages(root).join('\n');
    assert.match(all, /the limit is 64/);
    assert.match(all, /the limit is 1024/);
  });

  test('rejects fields the specification does not define', () => {
    const root = fixture({
      'skills/soundor-a/SKILL.md': skill('soundor-a', 'x', 'version: 1\n'),
    });
    assert.match(
      messages(root).join('\n'),
      /Unknown frontmatter field "version"/,
    );
  });

  test('requires string metadata values', () => {
    const root = fixture({
      'skills/soundor-a/SKILL.md': skill(
        'soundor-a',
        'x',
        'metadata:\n  version: 1.0\n',
      ),
    });
    assert.match(
      messages(root).join('\n'),
      /metadata\.version` must be a string/,
    );
  });

  test('limits the body to 500 lines', () => {
    const root = fixture({
      'skills/soundor-a/SKILL.md': skill('soundor-a', 'line\n'.repeat(501)),
    });
    assert.match(messages(root).join('\n'), /keep it under 500/);
  });

  test('finds missing files, links out of the skill, and orphan references', () => {
    const root = fixture({
      'skills/soundor-a/SKILL.md': skill(
        'soundor-a',
        'See [gone](references/gone.md), [b](../soundor-b/SKILL.md) and [ok](references/ok.md#part).\n',
      ),
      'skills/soundor-a/references/ok.md':
        '# Ok\n\nBack to [the skill](../SKILL.md).\n',
      'skills/soundor-a/references/orphan.md': '# Orphan\n',
      'skills/soundor-b/SKILL.md': skill('soundor-b'),
    });
    const all = messages(root).join('\n');
    assert.match(
      all,
      /"references\/gone\.md" names a file that does not exist/,
    );
    assert.match(all, /leaves the skill's directory/);
    assert.match(all, /orphan\.md: SKILL\.md does not link this reference/);
    assert.doesNotMatch(all, /ok\.md/);
  });

  test('ignores links in code', () => {
    assert.deepEqual(
      relativeLinks('```md\n[a](missing.md)\n```\n`[b](x.md)` [c](real.md)'),
      ['real.md'],
    );
  });
});

describe('website generation', () => {
  test('points links at the pages', () => {
    const where = { name: 'soundor-a', directory: 'skills/soundor-a' };
    assert.equal(
      rewriteLinks(
        '[r](references/x.md#y) [s](scripts/run.sh) [w](https://a.b)',
        where,
        'SKILL.md',
      ),
      '[r](/docs/skills/soundor-a/x#y) [s](https://github.com/soundor/skills/blob/main/skills/soundor-a/scripts/run.sh) [w](https://a.b)',
    );
    assert.equal(
      rewriteLinks('[up](../SKILL.md) [sib](y.md)', where, 'references/x.md'),
      '[up](/docs/skills/soundor-a) [sib](/docs/skills/soundor-a/y)',
    );
    assert.equal(
      rewriteLinks('```\n[r](references/x.md)\n```', where, 'SKILL.md'),
      '```\n[r](references/x.md)\n```',
    );
  });

  test('changes only prose', () => {
    assert.equal(
      outsideCode('a\n```\na\n```\na', (t) => t.replaceAll('a', 'b')),
      'b\n```\na\n```\nb',
    );
  });

  test('summarises a description by its first sentence', () => {
    assert.equal(summary('Does a thing. Use when testing.'), 'Does a thing.');
  });

  test('writes a page per skill and reference, and the catalog', () => {
    const root = fixture({
      'skills/soundor-a/SKILL.md': skill(
        'soundor-a',
        '# A\n\n## Steps\n\nRead [the ref](references/ref.md).\n',
      ),
      'skills/soundor-a/references/ref.md': '# The ref\n\nDetails.\n',
      'website/src/.keep': '',
    });
    const skills = generate(root);
    const docs = join(root, 'website/content/docs/skills');
    const page = readFileSync(join(docs, 'soundor-a/index.md'), 'utf8');
    assert.match(page, /^---\ntitle: soundor-a\n/);
    assert.match(page, /npx skills add soundor\/skills --skill soundor-a/);
    assert.match(page, /### Steps/);
    assert.match(page, /\(\/docs\/skills\/soundor-a\/ref\)/);
    const reference = readFileSync(join(docs, 'soundor-a/ref.md'), 'utf8');
    assert.match(reference, /^---\ntitle: The ref\n/);
    assert.doesNotMatch(reference, /^# The ref/m);
    const meta = JSON.parse(readFileSync(join(docs, 'meta.json'), 'utf8'));
    assert.deepEqual(meta.pages, ['index', 'soundor-a']);
    const generated = readFileSync(
      join(root, 'website/src/catalog.gen.ts'),
      'utf8',
    );
    assert.match(generated, /"name": "soundor-a"/);
    assert.deepEqual(
      catalog(skills).map((entry) => entry.references),
      [[{ title: 'The ref', url: '/docs/skills/soundor-a/ref' }]],
    );
  });

  test('refuses to generate from invalid skills', () => {
    const root = fixture({ 'skills/soundor-a/SKILL.md': '# none' });
    assert.throws(() => generate(root), /nothing was generated/);
  });
});
