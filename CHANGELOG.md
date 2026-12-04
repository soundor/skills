# Changelog

Changes to the Soundor skills, newest first. Add a dated entry when a change
affects how agents use the skills, including new or renamed skills, workflow
changes, important corrections, and compatibility notes.

## 2026-12-04

- Updated all six skills for Soundor 0.22: use the versioned schema and
  Rust migrations, distinguish saved documents from host automation, and
  use built-in user presets. Test migrations against saved fixtures and
  use restore reports to diagnose compatibility issues.

## 2026-11-30

- Verify exact APIs using installed CLI help, type declarations and comments,
  the generated SDK, and shipped code. Use current docs for examples, planning,
  and known limitations, with matching GitHub release tags as a last resort.

## 2026-11-29

- Published the first six skills: `soundor-create-plugin`,
  `soundor-plugin-architecture`, `soundor-plugin-design`, `soundor-dsp`,
  `soundor-debug-plugin`, and `soundor-testing`.
- The skills cover creating, designing, developing, debugging, and testing
  audio plugins. For exact APIs, they direct agents to the Soundor version
  installed in the project.
