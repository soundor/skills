# AGENTS.md

This file provides guidance to coding agents (Claude Code, Codex, Cursor and
others) when working in this repository.

## What this repository is

`soundor/skills`: the official, version-independent
[Agent Skills](https://agentskills.io/specification) for building audio
plugins with Soundor, in [`skills/`](skills), and the website that shows
them, [skills.soundor.dev](https://skills.soundor.dev), in
[`website/`](website) (Fumadocs on TanStack Start, prerendered, deployed to
GitHub Pages). It is one private package: no workspace, no published
package, no installer. Users install the skills with the
[Skills CLI](https://github.com/vercel-labs/skills)
(`npx skills add soundor/skills`), which reads `skills/` from GitHub.

- `skills/<name>/SKILL.md` and `skills/<name>/references/*.md`: the skills,
  and the only source of their documentation.
- `scripts/skills.ts`: reads and validates the skills; `scripts/validate.ts`
  runs it (and checks `evals/`); `scripts/generate.ts` writes the website's
  skill summaries (`website/content/docs/skills/`) and catalog
  (`website/src/catalog.gen.ts`), both ignored by Git.
- `website/content/docs/*.mdx`: the site's own guides.
- `evals/`: evaluation scenarios, run by hand (see its README).

## Commands

pnpm 12 and Node 24, a single private package.

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm check            # format, lint, validate, test, build: what CI's Check job runs
pnpm validate         # skills and evals only
pnpm test             # node --test scripts/**/*.test.ts
pnpm dev              # generate, then the website with live reload
pnpm build            # generate, prerender the site to website/dist/client, typecheck
pnpm format:fix
pnpm lint:fix
```

Run `pnpm check` before finishing a change.

## Writing skills

- **Follow the specification.** `name` is lowercase letters, digits and
  single hyphens, at most 64 characters, equal to the directory name, and
  starts with `soundor-`. `description` (at most 1024 characters) opens
  with one short sentence saying what the skill does (the website's catalog
  shows that sentence), then what it covers, then "Use when …" with the
  situations that should activate it. Only the specification's frontmatter
  fields; anything else under `metadata`, as strings.
- **Progressive disclosure.** `SKILL.md` holds the workflow and the rules
  an agent needs every time, well under 500 lines (the validator enforces
  the limit). Detail goes into `references/*.md`, one level deep, each
  starting with a `# Title`, each linked from `SKILL.md` where it applies.
  No empty directories or placeholder files.
- **Actionable.** Steps, decisions, commands, checklists and "Before you
  finish" criteria an agent can verify. Not essays, not copies of
  Soundor's documentation.
- **Independent.** Each skill works when it is the only one installed. Name
  another skill (`the soundor-testing skill`) instead of linking to its
  files; relative links must stay inside the skill.
- **Aligned with one release.** Every `SKILL.md` names the versions it is
  aligned with (now Soundor 0.26, Components 0.14, Icons 0.8) and tells
  agents to stay on them, to warn on projects with other versions, and to
  take exact APIs from the installed packages. Move all skills to a new
  release together, in one PR. Otherwise teach workflows that carry across
  releases; name only APIs you verified, and follow the lookup order below.
- **Agent-neutral.** No instructions that only one agent can follow.
- **Changelog.** When a skill change alters what agents do, use `feat:`
  for new capabilities or workflows and `fix:` for corrections in commit
  messages and PR titles. Add a dated entry to `CHANGELOG.md` in the same
  PR. Use `docs:` for wording or formatting changes that leave behavior
  unchanged.
- **Recommended libraries.** FunDSP and RustFFT only, for DSP. Do not
  recommend another without a concrete reason agreed in an issue.

## Looking up version-specific APIs

1. **Start with what the project has installed.** Check the version of the
   package that owns the API; add-ons can be versioned independently. Use the
   installed CLI's `--help` for commands and flags, TypeScript declarations
   and JSDoc for exact APIs, and `.soundor/generated/` for the plugin contract
   and Rust SDK. Read shipped source when you need to confirm behavior.
2. **Use the official websites for context.** Start with [Soundor](https://soundor.dev/docs),
   [Components](https://components.soundor.dev/docs), or
   [Icons](https://icons.soundor.dev/docs) for concepts, examples, feature
   planning, and known limitations. The sites describe the currently deployed
   version, so verify capabilities against the installed version before using them.
3. **Use GitHub as a last resort.** If local files leave a version-specific
   question unanswered, read the Markdown or source at the release tag matching
   the exact version of the relevant package.

## Verify every claim

Check every command, API, file path and capability against the Soundor
repositories (`soundor/soundor`, `components`, `icons`, `orbit`, `prism`)
at their current `main`, and run it where you can: scaffold a project, run
its tests, drive it with Soundor Driver. Do not describe unreleased or
planned features as available; say what is planned as planned. Link to
upstream sources (soundor.dev, docs.rs, the DSP references) instead of
reproducing them.

## The website

- Never edit `website/content/docs/skills/` or `website/src/catalog.gen.ts`:
  change the skill and run `pnpm generate` (`dev` and `build` do).
- A new skill needs nothing else to appear: the catalog, sidebar, search,
  sitemap and install commands come from `skills/`. Give it an icon in
  `website/src/routes/index.tsx` if the generic one does not fit.
- Umami's tracker is in the pages only when the build has
  `UMAMI_WEBSITE_ID`, the organization's Actions variable (never hardcoded
  or copied into the repository), which `website.yml` passes and requires;
  local and pull-request builds have none (`website/plugins/analytics.ts`,
  `website/src/components/analytics.tsx`). Track nothing beyond page views
  and the existing events (`github_click`, `download_click`,
  `install_command_copy`).
- The privacy policy and brand guidelines are soundor.dev's; link them.

## Rules

- Follow the organization's standards in
  [`soundor/.github`](https://github.com/soundor/.github/tree/main/standards):
  documentation, tooling, CI, security. Reuse what other Soundor
  repositories do.
- pnpm only, through Corepack. Exact dependency versions, the
  `packageManager` hash, the Node version in `.nvmrc`, and full commit SHAs
  with a version comment for every action. Commit `pnpm-lock.yaml` with any
  dependency change.
- Oxfmt and Oxlint; no Prettier, ESLint or Markdownlint.
- Do not modify the logo files in `assets/brand` or make new logos.
- Change only this repository. Gaps found in Soundor's packages are
  follow-up work there; repository and organization settings are changed by
  a maintainer.
