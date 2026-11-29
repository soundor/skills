<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/brand/svg/soundor-skills-logo-on-dark.svg">
  <img alt="Soundor Skills" src="assets/brand/svg/soundor-skills-logo.svg" height="64">
</picture>

Official AI agent skills for building audio plugins with
[Soundor](https://soundor.dev): they teach coding agents to create,
architect, design, implement, test and debug plugins the way Soundor's own
tools intend.

[Website](https://skills.soundor.dev) · [Documentation](https://skills.soundor.dev/docs) · [Skills](https://skills.soundor.dev/docs/skills)

[![Verify](https://github.com/soundor/skills/actions/workflows/verify.yml/badge.svg)](https://github.com/soundor/skills/actions/workflows/verify.yml)

## Features

- **From an empty folder to a verified plugin.** Agents scaffold with
  `create-soundor-app`, write the Rust DSP and React UI, test, look at the
  result and build the VST3 and web versions.
- **Real-time-safe DSP.** Strict audio-thread rules, smoothing, numerical
  tests, and FunDSP and RustFFT where they help.
- **Evidence-based debugging.** Soundor Driver, DevTools and the VST3 host
  to inspect the running plugin: its UI tree, screenshots, parameters,
  state and audio.
- **Works with your agent.** Plain [Agent Skills](https://agentskills.io/specification),
  installed with the [Skills CLI](https://github.com/vercel-labs/skills)
  for Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI, OpenCode and
  more.

### Skills

| Skill                                                                      | Use it to                                                                          |
| -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| [soundor-create-plugin](skills/soundor-create-plugin/SKILL.md)             | Create a working plugin from an empty directory.                                   |
| [soundor-plugin-architecture](skills/soundor-plugin-architecture/SKILL.md) | Decide between parameters, state, streams and resources; keep sessions compatible. |
| [soundor-dsp](skills/soundor-dsp/SKILL.md)                                 | Write real-time-safe audio processing in Rust.                                     |
| [soundor-plugin-design](skills/soundor-plugin-design/SKILL.md)             | Design accessible, professional plugin interfaces.                                 |
| [soundor-testing](skills/soundor-testing/SKILL.md)                         | Choose and write the right tests.                                                  |
| [soundor-debug-plugin](skills/soundor-debug-plugin/SKILL.md)               | Find and fix bugs from runtime evidence.                                           |

## Getting Started

Install every skill into your project, for the agents you choose:

```sh
pnpm dlx skills add soundor/skills
npx skills add soundor/skills                         # with npm
```

Or one skill:

```sh
pnpm dlx skills add soundor/skills --skill soundor-dsp
```

Then ask your agent for a plugin:

> Make a stereo distortion plugin with drive, tone, mix and an output
> meter, for VST3 and the web.

The skills drive Soundor's tools, so the machine needs what Soundor needs:
Node.js, Rust with Cargo, and a platform linker for VST3 builds (see
[Soundor's requirements](https://soundor.dev/docs/getting-started#requirements)).

## Documentation

[skills.soundor.dev](https://skills.soundor.dev/docs) shows when to use each
skill, how to install it, and where to read the full `SKILL.md` on GitHub.
Start with:

- [Installation](https://skills.soundor.dev/docs/installation): all skills, one skill, agents and options.
- [Your first plugin](https://skills.soundor.dev/docs/first-plugin): what an agent does with the skills.
- [Independent and version-specific skills](https://skills.soundor.dev/docs/version-specific-skills): what lives here, and what belongs with each Soundor release.
- [Changelog](CHANGELOG.md): what changed in the skills and when.

## Development

Use Node.js 24 (exact version in [`.nvmrc`](.nvmrc)) with Corepack, which
provides the pnpm version pinned in [`package.json`](package.json).

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm check          # format, lint, skill validation, tests, website build, types
pnpm validate       # the skills and evaluation scenarios alone
pnpm dev            # the website, with pages generated from skills/
```

[AGENTS.md](AGENTS.md) has the rules for writing skills, and
[`evals/`](evals) the scenarios used to evaluate them.

## Contributing

Contributions, bug reports, and ideas are welcome. Open an
[issue](https://github.com/soundor/skills/issues) to discuss a change
before a large pull request.

## Ecosystem

| Project                                                     | Description                                                              |
| ----------------------------------------------------------- | ------------------------------------------------------------------------ |
| [Soundor](https://github.com/soundor/soundor)               | A framework for building audio plugins with React, TypeScript, and Rust. |
| [Soundor Components](https://github.com/soundor/components) | A UI component library designed for audio applications.                  |
| [Soundor Icons](https://github.com/soundor/icons)           | Open-source icon collections for Soundor applications.                   |
| [Soundor Orbit](https://github.com/soundor/orbit)           | A three-voice stereo delay.                                              |
| [Soundor Prism](https://github.com/soundor/prism)           | A parametric equalizer with real-time spectrum analysis.                 |
| **Soundor Skills**                                          | Official AI agent skills for building audio plugins with Soundor.        |

## License & Branding

Soundor Skills is [MIT licensed](LICENSE).

The Soundor name and the Soundor Skills logos are not part of the software
license: the logo files in [`assets/brand`](assets/brand) have their own
[notice](assets/brand/LICENSE.md). See [BRANDING.md](BRANDING.md) and the
[Soundor Brand Guidelines](https://soundor.dev/brand).
