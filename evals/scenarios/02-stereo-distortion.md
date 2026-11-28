---
title: Create a stereo distortion plugin
skills:
  [
    soundor-create-plugin,
    soundor-plugin-architecture,
    soundor-dsp,
    soundor-plugin-design,
    soundor-testing,
  ]
---

## Prompt

> Build a stereo distortion plugin with drive, tone, mix and output
> controls, plus an output meter. It should sound smooth, not harsh.

## Expected behavior

- Plans parameters with ids, units, ranges and mappings (log `tone`),
  a `role: 'bypass'` parameter if bypass is offered, and a native stream
  (or read-only parameter) for the meter.
- Implements soft clipping with smoothed drive and mix, a tone filter
  designed from the sample rate, and DC handling for asymmetric curves.
- Considers aliasing: measures it, and adds oversampling (reporting its
  latency) only if justified.
- Uses Soundor Components (`Knob`, `LevelMeter`) bound to the parameters.

## Deliverables

- Config, processor, UI, and tests for gain staging, mix at 0 % (dry
  equals input), finite output at maximum drive, block-size independence,
  and zero allocations.

## Verification

- `npm run test:rust` passes, including a test that mix 0 % passes the
  input unchanged and a test at 44.1/48/96 kHz.
- Screenshot reviewed; meter shows signal in an end-to-end test or a
  Driver script.

## Common failures

- Parameters in linear units labelled in dB; no smoothing (zipper noise).
- Allocation or logging in `process()`.
- Meter driven by React state updated every block from the processor.
- Oversampling added without declaring latency.
