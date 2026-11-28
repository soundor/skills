/**
 * `pnpm validate`: checks every skill (scripts/skills.ts) and every
 * evaluation scenario (evals/scenarios), prints each problem with its file,
 * and exits with 1 when there is any. CI runs it.
 */

import { fileURLToPath } from 'node:url';

import { readScenarios } from './evals.ts';
import { readSkills } from './skills.ts';

const root = fileURLToPath(new URL('..', import.meta.url));

const { skills, problems } = readSkills(root);
const evals = readScenarios(root, new Set(skills.map((skill) => skill.name)));
const all = [...problems, ...evals.problems];

for (const problem of all) {
  // GitHub Actions shows these as annotations on the file.
  if (process.env['GITHUB_ACTIONS']) {
    console.log(`::error file=${problem.file}::${problem.message}`);
  } else {
    console.error(`${problem.file}: ${problem.message}`);
  }
}

if (all.length > 0) {
  console.error(
    `\n${all.length} problem${all.length === 1 ? '' : 's'} in skills/ and evals/.`,
  );
  process.exit(1);
}

const references = skills.reduce(
  (count, skill) => count + skill.references.length,
  0,
);
console.log(
  `${skills.length} skills, ${references} references and ${evals.scenarios.length} evaluation scenarios are valid.`,
);
