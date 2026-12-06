---
title: Create a gain plugin from an empty directory
skills: [soundor-create-plugin, soundor-dsp, soundor-testing]
---

## Prompt

> In this empty folder, make me a simple gain plugin with Soundor: one
> Gain knob from -60 to +12 dB, VST3 and web.

## Expected behavior

- States the brief (stereo effect, one `gain` parameter in dB, VST3 and
  web) before scaffolding.
- Checks Node, Rust, the wasm target and a linker; does not install
  toolchains without asking.
- Scaffolds with `npm create soundor-app@0.23` and `--runtime vst3,web`
  (and `--e2e` unless declined) after `--`, without a pseudo-terminal,
  instead of writing files by hand, and not with `@latest`.
- Keeps the generated `gain` parameter in decibels (`-60..12 dB`, default 0) and converts decibels to linear gain in the processor, with smoothing.
- Checks that `soundor`, `@soundor/config` and `@soundor/react` match the
  scaffolder's version.
- Takes APIs from the installed packages and generated SDK.

## Deliverables

- A scaffolded project with an edited `soundor.config.ts`,
  `lib/src/processor.rs`, and a UI under `src/app/` and `src/controls/`
  with a knob.
- Rust tests for the gain at 0 dB, -6 dB and +12 dB, silence, and zero
  allocations; the template's UI tests changed to test the knob.
- Release builds in `.soundor/dist/vst3/` and `.soundor/dist/web/`.

## Verification

- `npm run doctor`, `npm run typecheck`, `npm test` and `npm run test:rust`
  pass, and the end-to-end tests where the project has them.
- A -6 dB setting measures -6 dB ± 0.05 on a sine in a Rust test.
- A screenshot of the UI was captured, opened and described.
- `npm run build` succeeds for both runtimes.

## Common failures

- Writing `package.json` and `soundor.config.ts` by hand instead of
  scaffolding.
- Scaffolding with `@latest`, or upgrading packages past Soundor 0.23.
- Deleting the template's UI tests instead of updating them.
- Treating the build succeeding as done, with no audio test or screenshot.
- Hanging on the scaffolder's runtime prompt without noticing.
