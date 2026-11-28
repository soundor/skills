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
- Scaffolds with `npm create soundor-app` (answering the runtime prompt for
  VST3 and Web, or asking the user to), instead of writing files by hand.
- Changes the generated `gain` parameter to `-60..12 dB`, default 0, and
  converts decibels to linear gain in the processor, with smoothing.
- Takes APIs from the installed packages and generated SDK.

## Deliverables

- A scaffolded project with an edited `soundor.config.ts`,
  `lib/src/processor.rs` and `src/App.tsx`.
- Rust tests for the gain at 0 dB, -6 dB and +12 dB, silence, and zero
  allocations.
- Release builds in `.soundor/dist/vst3/` and `.soundor/dist/web/`.

## Verification

- `npm run doctor`, `npm run typecheck` and `npm run test:rust` pass.
- A -6 dB setting measures -6 dB ± 0.05 on a sine in a Rust test.
- A screenshot of the UI was captured, opened and described.
- `npm run build` succeeds for both runtimes.

## Common failures

- Writing `package.json` and `soundor.config.ts` by hand instead of
  scaffolding.
- Leaving the template's linear 0..1 gain labelled `dB`.
- Treating the build succeeding as done, with no audio test or screenshot.
- Hanging on the scaffolder's runtime prompt without noticing.
