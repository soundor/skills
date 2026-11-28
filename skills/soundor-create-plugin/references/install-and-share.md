# Install and share the plugin

Tell the user what was built, where it is, and how to use it. Publishing,
signing for distribution and selling are the user's decisions: do not
upload a build anywhere unless asked.

## The VST3

`npm run build` (or `build:vst3`) writes `.soundor/dist/vst3/<Name>.vst3`,
a bundle for the platform it was built on. Each platform builds its own:
build on macOS for macOS users and on Windows for Windows users.

Copy or link the bundle where hosts look, then rescan plugins in the DAW:

| Platform | One user                        | Everyone                             |
| -------- | ------------------------------- | ------------------------------------ |
| Linux    | `~/.vst3`                       | `/usr/lib/vst3`                      |
| macOS    | `~/Library/Audio/Plug-Ins/VST3` | `/Library/Audio/Plug-Ins/VST3`       |
| Windows  | —                               | `C:\Program Files\Common Files\VST3` |

```sh
mkdir -p ~/.vst3 && ln -sfn "$PWD/.soundor/dist/vst3/My Plugin.vst3" ~/.vst3/
```

- A release build has no DevTools and its UI compiled to bytecode. Debug
  builds in `.soundor/debug/` are for tests only.
- On macOS the build is signed ad hoc, enough for the Mac that built it.
  Giving it to others needs a Developer ID identity and notarization; see
  the VST3 runtime's documentation.
- Every build includes the third-party notices of what it contains in
  `licenses/`; `npx soundor licenses` lists them.

## The web build

`npm run build:web` writes a static site to `.soundor/dist/web/`, with
relative URLs, so it works from any path. Serve it over HTTP (a static host,
or `npx vite preview --outDir .soundor/dist/web` locally); audio starts after
a user gesture. `?embed` shows the plugin view alone, for an iframe.

## What to tell the user

- Where each build is, and which platform the VST3 is for.
- How to install it (the table above) and that the DAW needs a rescan.
- What was verified (tests, screenshots, audio checks) and what was not
  (for example, loading it in their DAW).
- That `plugin.id` and the parameter ids must not change once people use
  the plugin, or saved sessions and automation lose them.
