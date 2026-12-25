# Changelog

Changes to the Soundor skills, newest first. Add a dated entry when a change
affects how agents use the skills, including new or renamed skills, workflow
changes, important corrections, and compatibility notes.

## 2026-12-25

- Aligned all six skills with Soundor 0.26, Soundor Components 0.14 and
  Soundor Icons 0.8. Updated the scaffolding, runtime and test package pins,
  the website guides and the affected evaluation scenarios.
- Documented temporary state lifetimes, preset resets, stored preset values
  and audition. Added guidance for audio enum state and skipping DSP work
  used only by a visible editor.
- Updated the design guidance for the dark default theme and `Plot.safeZone`.

## 2026-12-06

- Aligned all six skills with Soundor 0.23, Soundor Components 0.9 and
  Soundor Icons 0.5. Agents start new projects on those versions
  (`npm create soundor-app@0.23`, `@soundor/components@0.9`,
  `@soundor/icons@0.5`), do not upgrade past them on their own (patch
  releases are fine), and on a project with another version work with what
  is installed and tell the user that the skills are aligned with 0.23.
  They take exact APIs from the installed packages, not from memory.
- The 0.23 template: the UI in `src/app/`, `src/controls/` and `src/ui/`
  with `src/main.tsx` as its entry; the Rust crate (library `plugin`) comes
  with the template, and `soundor gen` writes only under `.soundor/`. UI
  and Rust tests are included; `--e2e` adds end-to-end tests of the VST3
  (`npm run test:vst3`) and the web build (`npm run test:web`). Agents
  update the template's tests with the plugin instead of deleting them.
- Examples use the new starter UI: the readout `0.0 dB` and the
  `Reset Gain` button.
- A resizable editor scales by default from 0.23; `resize: 'layout'` opts
  into reflow. `Link` and `openURL()` open web pages, on user input, and
  `testHost.openedURLs()` checks them in UI tests.

- The VST3 install command links with `ln -sn` instead of `ln -sfn`, so it
  never replaces something already in the user's plugin folder.
- Check FunDSP's newest release with `cargo info fundsp` instead of
  reading crates.io's page.

## 2026-12-05

- Do not install the built VST3 into the user's plugin folders (such as
  linking it into `~/.vst3`) unless they ask: give them the command
  instead.
- Scaffold with `create-soundor-app`'s flags (`--runtime`, `--pm`), new in
  Soundor 0.22.2, instead of answering its prompts through a
  pseudo-terminal. With npm they go after `--`. Older versions still need
  the user's terminal.
- After scaffolding, check that the CLI, config and React packages match
  the scaffolder's version: right after a release it can fall back to older
  ones that do not match the template.
- The new project's `gain` holds decibels (−60 to +12 dB) from 0.22.2. The
  Rust, UI, end-to-end and Driver examples now use it: plain values in dB,
  and the label's `Gain: 0.0 dB`.

## 2026-12-04

- Say which value each tool's parameter calls take: Rust and UI tests use
  ids and plain values, while end-to-end tests, the Driver and the VST3
  host use labels and normalized positions unless given `{ plain }`. Rust
  fields are snake_case ids. The new project's `gain` is a 0 to 1 value
  labelled `dB` and should not be copied.
- Corrected the generated Rust path to `soundor::Parameters` (in
  `plugin.rs`) and the parameter location to `schema.parameters` in
  debugging. Dropped the stale Soundor Components version from the
  controls reference.
- Test meters and spectra in Rust with `TestProcessor::stream()` and
  `stream_buffer()`, and caught panics with `has_failed()`.
- Check Node with `npm view soundor engines.node` and Driver flags with
  `npx soundor driver --help`. Added a "Before you finish" checklist to
  `soundor-debug-plugin`.
- Updated all six skills for Soundor 0.22: use the versioned schema and
  Rust migrations, distinguish saved documents from host automation, and
  use built-in user presets. Test migrations against saved fixtures and
  use restore reports to diagnose compatibility issues.

## 2026-11-30

- Verify exact APIs using installed CLI help, type declarations and comments,
  the generated SDK, and shipped code. Use current docs for examples, planning,
  and known limitations, with matching GitHub release tags as a last resort.

## 2026-11-29

- Published the first six skills: `soundor-create-plugin`,
  `soundor-plugin-architecture`, `soundor-plugin-design`, `soundor-dsp`,
  `soundor-debug-plugin`, and `soundor-testing`.
- The skills cover creating, designing, developing, debugging, and testing
  audio plugins. For exact APIs, they direct agents to the Soundor version
  installed in the project.
