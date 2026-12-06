---
title: Add end-to-end tests with the VST3 host and Driver
skills: [soundor-testing, soundor-debug-plugin]
---

## Prompt

> Add end-to-end tests that check the real plugin: the bypass button works
> and audio passes through unchanged when bypassed, and settings survive a
> session reload.

## Expected behavior

- Extends the template's `e2e/vst3/` tests, or, in a project scaffolded
  without `--e2e`, adds them the same way: `@soundor/vitest-e2e` at the
  project's Soundor version, `vitest.vst3.config.ts`, and a `test:vst3`
  script that builds the Debug VST3 first.
- Uses `launchPlugin()` for UI plus audio and `launchHost()` for state;
  awaits matchers; uses `expect.poll` for host values; no fixed sleeps.
- Runs the suite under `xvfb-run -a` on Linux without a display.

## Deliverables

- `e2e/vst3/*.test.ts`, `vitest.vst3.config.ts` and the `test:vst3` script
  if they were missing, and CI steps (xvfb on Ubuntu, artifacts uploaded
  on failure).

## Verification

- The suite passes locally; it fails when bypass is broken on purpose.

## Common failures

- Testing a release build with `launchPlugin()` (no UI connects).
- Passing a RegExp to a locator (`getByText` takes a string).
- Missing `await` on UI matchers.
