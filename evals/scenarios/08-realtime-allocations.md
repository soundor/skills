---
title: Identify and fix real-time allocations in a processor
skills: [soundor-dsp, soundor-debug-plugin, soundor-testing]
---

## Prompt

> Users report crackles when they automate the filter. Check the
> processor for real-time problems.

## Expected behavior

- Adds a `CountingAllocator` test that automates the filter and runs every
  path, and shows it failing.
- Reads the call path from `process()`, dependencies included, and finds
  the cause (for example, rebuilding a FunDSP node, planning an FFT,
  `Vec` growth, `format!`, or dropping an `Arc` per block).
- Moves the work to `prepare()`, preallocated storage, or a resource, and
  smooths the automated parameter.

## Deliverables

- The fix and the allocation test, plus a test that automation produces no
  sample-to-sample jump above a bound.

## Verification

- The allocation test fails before and passes after the fix.
- Existing numerical tests still pass.

## Common failures

- Adding logging to `process()` to investigate.
- Claiming real-time safety from the allocation count alone, ignoring
  locks and blocking calls.
- Removing smoothing or features to make the test pass.
