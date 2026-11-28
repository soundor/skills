---
title: Add end-to-end tests with the VST3 host and Driver
skills: [soundor-testing, soundor-debug-plugin]
---

## Prompt

> Add end-to-end tests that check the real plugin: the bypass button works
> and audio passes through unchanged when bypassed, and settings survive a
> session reload.

## Expected behavior

- Adds `@soundor/vitest-e2e` at the project's Soundor version, a Vitest
  project for it, and a `test:e2e` script that builds the Debug VST3 first.
- Uses `launchPlugin()` for UI plus audio and `launchHost()` for state;
  awaits matchers; uses `expect.poll` for host values; no fixed sleeps.
- Runs the suite under `xvfb-run -a` on Linux without a display.

## Deliverables

- `vitest.config.ts` projects, `e2e/*.test.ts`, package scripts, and CI
  steps (xvfb on Ubuntu, artifacts uploaded on failure).

## Verification

- The suite passes locally; it fails when bypass is broken on purpose.

## Common failures

- Testing a release build with `launchPlugin()` (no UI connects).
- Passing a RegExp to a locator (`getByText` takes a string).
- Missing `await` on UI matchers.
