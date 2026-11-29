---
title: Design a professional plugin interface
skills: [soundor-plugin-design, soundor-testing]
---

## Prompt

> The UI of my compressor is a column of default sliders. Make it look and
> feel like a professional plugin.

## Expected behavior

- Captures and reviews a screenshot of the current UI first.
- Proposes a layout with a focal point (gain reduction meter and
  threshold), groups by signal flow, consistent control sizes.
- Uses Soundor Components bound to parameters, keeping keyboard, fine
  adjustment, reset and accessibility behavior; adds `ResizeGrip` and an
  `editor` configuration if resizing is wanted.
- Iterates with screenshots before and after.

## Deliverables

- The redesigned UI, its editor configuration, and UI tests that find each
  control by role and name.

## Verification

- Screenshots at default (and minimum/maximum, if resizable) sizes were
  opened and show no clipping or overlap.
- UI tests pass; every parameter is reachable by keyboard.

## Common failures

- Redesigning from source without looking at the rendering.
- Custom knobs without keyboard, reset or accessible names.
- Decorative visuals that make values hard to read.
