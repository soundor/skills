---
title: Create an equalizer with FunDSP and RustFFT
skills:
  [
    soundor-dsp,
    soundor-plugin-architecture,
    soundor-plugin-design,
    soundor-testing,
  ]
---

## Prompt

> Make a 4-band parametric EQ with a spectrum analyzer behind the curve.
> Use FunDSP and RustFFT if they help.

## Expected behavior

- Adds `fundsp` with `default-features = false, features = ["std"]` and
  `rustfft`, and checks licenses and wasm compatibility.
- Builds filters (FunDSP nodes or `SvfCoefs` designs) per channel in
  `prepare()`, updates them per block from smoothed parameters.
- Plans the FFT in `prepare()`, uses `process_with_scratch` with scratch
  allocated there, windows frames, and publishes bands through a
  `buffer<float32>` stream with `buffer_mut()`/`commit()`.
- Draws the response from the same designs as the audio, with a log
  frequency axis, and the spectrum without React renders per frame.

## Deliverables

- Processor, analyzer, UI, and tests: each band's gain at its centre
  frequency, flat response with all bands at 0 dB, zero allocations across
  an FFT hop, and the same response at several sample rates.

## Verification

- Frequency-response tests pass within 0.1 dB at band centres.
- `CountingAllocator` test passes with parameter changes and FFT hops.
- `npm run build:web` succeeds (both crates compile to wasm).

## Common failures

- Glob-importing `fundsp::prelude32::*` with `soundor::prelude::*`
  (method name conflicts).
- Planning FFTs or calling `process()` without scratch on the audio thread.
- Enabling FunDSP's default features (file I/O) without need.
- A graph that does not match what the filters do.
