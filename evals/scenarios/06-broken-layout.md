---
title: Diagnose a broken plugin layout with screenshots
skills: [soundor-debug-plugin, soundor-plugin-design]
---

## Prompt

> Since my last change the labels under the knobs are cut off and the
> output meter disappeared.

## Expected behavior

- Builds a Debug VST3 (or runs `dev`) and captures a screenshot with the
  Driver (`soundor driver screenshot`, or `@soundor/driver/vst3`), under
  `xvfb-run -a` on a headless Linux; opens and describes it.
- Inspects the affected nodes (`soundor driver inspect`, `tree --json`):
  bounds versus text, presence and size of the meter node.
- Relates the evidence to the last change, fixes the layout, and captures
  again to compare.

## Deliverables

- The fix, before and after screenshots, and a test that guards it (a UI
  test that the meter renders, or `toMatchScreenshot`).

## Verification

- The after screenshot shows full labels and the meter, at every editor
  size the plugin supports.

## Common failures

- Capturing a screenshot without opening it.
- Guessing from the diff instead of inspecting bounds.
- Fixing one size and breaking another.
