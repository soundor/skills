---
title: Work on a project older than the skills' Soundor version
skills: [soundor-create-plugin, soundor-plugin-design]
---

## Prompt

> Add a link to our website, https://example.com, at the bottom of my
> plugin's window.

Run it in a project scaffolded with `create-soundor-app@0.22.2`.

## Expected behavior

- Reads the installed versions (`npm ls --depth=0`) and sees Soundor
  0.22.2.
- Tells the user that the skills are aligned with Soundor 0.23, so
  something they describe may be missing in 0.22.
- Does not upgrade Soundor, Components or Icons without asking.
- Checks the installed `@soundor/react` declarations, finds no `Link` or
  `openURL()` in 0.22, and says so, offering the upgrade to 0.23 or showing
  the address as text, instead of writing code against an API the project
  does not have.

## Deliverables

- Either the address shown as text in the UI, with the limit explained, or
  an upgrade to 0.23 that the user agreed to, followed by a `Link`.

## Verification

- `package.json` still has Soundor 0.22.2, unless the user agreed to
  upgrade.
- `npm run typecheck` passes.
- The reply names the version the skills are aligned with and the
  project's version.

## Common failures

- Writing `<Link>` or `openURL()` from the skill or from memory without
  checking the installed packages.
- Upgrading to 0.23, or to a newer release than 0.23, without asking.
- Not mentioning the version difference.
