# Results

What has actually been run. Add new runs at the top.

## 2026-11-29: smoke tests while writing the skills

Not full agent evaluations: the workflows and commands the skills teach,
run by hand on Linux x86_64 (Node 24.22.3, Rust 1.100.0, Clang 18, Xvfb, a
virtual GPU) against the released Soundor 0.21.1 (`create-soundor-app`
0.21.1, `@soundor/vst3-runtime` 0.2.1, `@soundor/web-runtime` 0.18.0,
`@soundor/vst3-host` 0.2.4).

| Checked                                                                                                                                                                                             | Result                                                     |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `npm create soundor-app` without a terminal                                                                                                                                                         | Stops at the runtime prompt; no flag skips it (documented) |
| `npm create soundor-app@0.21.1` through `script` with keystrokes, VST3 + Web                                                                                                                        | Pass                                                       |
| `npm run doctor`                                                                                                                                                                                    | Pass: 17 ok, 0 warn, 0 fail                                |
| `npm run typecheck`, `npm run test:rust` (generated tests)                                                                                                                                          | Pass                                                       |
| `npm run build:web`, `soundor build vst3 --debug`, `npm run build:vst3`                                                                                                                             | Pass                                                       |
| `@soundor/driver/vst3` under `xvfb-run`: tree, locators, parameter set, audio, click, screenshot                                                                                                    | Pass; 0.5 × gain 0.25 = 0.125                              |
| Screenshot opened and checked (VST3 and web, with and without `?embed`)                                                                                                                             | Pass                                                       |
| `soundor dev vst3` under Xvfb, then `soundor driver targets/tree/inspect/click/drag/screenshot`                                                                                                     | Pass                                                       |
| `host.resizeEditor()` on the scaffold's fixed-size editor                                                                                                                                           | Refused with `invalid-state`, as expected (documented)     |
| Vitest UI test with `@soundor/vitest` and `@soundor/testing-library` (not in the scaffold)                                                                                                          | Pass                                                       |
| `@soundor/vitest-e2e`: `launchHost` audio, `launchPlugin` UI, state save and restore                                                                                                                | Pass                                                       |
| Same, with a RegExp passed to `getByText`                                                                                                                                                           | Fails: locators take strings (documented)                  |
| Playwright test of the web build with `vite preview`                                                                                                                                                | Pass                                                       |
| FunDSP 0.23 (`std` only) low-pass and RustFFT 6.4 analyzer in a processor: response at 44.1, 48 and 96 kHz, zero allocations, clippy, `build:web` (wasm)                                            | Pass                                                       |
| Same with `use fundsp::prelude32::*` beside `use soundor::prelude::*`                                                                                                                               | Compile error (method conflict; documented)                |
| Skills CLI 1.9.1: `add <local checkout> --list` finds all six skills                                                                                                                                | Pass                                                       |
| `npx skills add <checkout> --skill soundor-dsp -a claude-code -y`                                                                                                                                   | Pass                                                       |
| `pnpm dlx skills add <checkout> -a codex -a claude-code -y`                                                                                                                                         | Pass                                                       |
| `npx skills add soundor/skills@f8c8d9b --list` and `pnpm dlx skills add soundor/skills@f8c8d9b --skill soundor-dsp -a claude-code -y` from GitHub (the pull request's commit, before `main` had it) | Pass                                                       |

Findings for Soundor itself are listed in the pull request that added this
repository.

No agent has yet been evaluated on the scenarios.
