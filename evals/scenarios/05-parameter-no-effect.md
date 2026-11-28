---
title: Diagnose a parameter that does not affect the audio
skills: [soundor-debug-plugin, soundor-plugin-architecture, soundor-testing]
---

## Prompt

> The Tone knob moves but the sound doesn't change.

## Expected behavior

- Reproduces it: with the VST3 host (`launchHost`) or a Rust test, sets
  `tone` at two values and compares the processed audio.
- Follows the value across each boundary: config declaration, the UI
  binding, the host's parameter value, `ctx.params.tone` in `process()`.
- Finds the first step where it is wrong (for example, read only in
  `prepare()`, or a misnamed field), and fixes only that.

## Deliverables

- The fix, and a regression test that fails before it (a Rust test that
  the output spectrum changes with `tone`, or an end-to-end audio test).

## Verification

- The regression test fails without the fix and passes with it.
- The original reproduction now shows a difference in the audio.

## Common failures

- Rewriting the processor without locating the broken step.
- Testing only that the UI value changes.
- Declaring it fixed without processing audio.
