# Capo — Songwriting Studio

A dependency-free web app for writing songs on guitar: lyrics with chords
floating above the words, tab blocks, one-touch transposition, PDF export and
native share. Built with vanilla HTML/CSS/JS — no build step, no frameworks.

## Run

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000   # then visit http://localhost:8000
```

All asset paths are **relative**, so it works from `file://` and from a
project subpath on GitHub Pages without changes.

## Architecture

```
index.html        Markup + layout. Loads the four scripts in order.
css/styles.css     Theming (CSS variables), layout, sheet rendering, @media print.
js/chordpro.js     The engine (pure, no DOM): parse / render / transpose.
js/storage.js      localStorage persistence + user preferences (Store).
js/examples.js     Eight starter songs (window.EXAMPLE_SONGS).
js/app.js          UI wiring: library, editor↔preview, transpose, share, PDF.
```

Load order matters: `chordpro.js` → `storage.js` → `examples.js` → `app.js`.
Each script attaches one global (`ChordPro`, `Store`, `EXAMPLE_SONGS`) and
`app.js` consumes them on `DOMContentLoaded`.

### The song format (a tiny ChordPro subset)

```
{title: ...} {artist: ...} {key: ...} {capo: ...} {tempo: ...}
{comment: Verse 1}        -> a section label
{sot} ... {eot}           -> a fixed-width TAB block (chords never transposed inside)
[Am]Lyrics with [C]chords  -> a bracketed chord floats above the next word
plain text                -> a lyrics-only line
```

`chordpro.js` is the source of truth for this grammar (`DIRECTIVE_RE`,
`parseChordLine`). It exposes:

- `parse(body)` → `{ meta, blocks[] }` where blocks are
  `line | comment | tab | empty`.
- `renderHtml(parsed, {showChords})` → HTML string for the preview/PDF.
- `renderText(parsed)` → column-aligned plain text for sharing/clipboard.
- `transposeBody(body, semitones, preferFlats)` → rewrites every `[chord]`,
  skipping tab blocks. `transposeChord` handles roots, accidentals, suffixes
  and slash basses (`C#m7/G#`).

### Editor ⇄ preview model (`app.js`)

The big textarea holds only the **body**; the five metadata boxes hold
title/artist/key/capo/tempo. `splitBody()` separates them on load and
`composeBody()` recombines them (meta directives prepended) for rendering and
saving. The textarea is otherwise the single source of truth — there is no
two-way directive sync to keep in step.

Editing is debounced (~400ms) into `Store.upsertSong`. Each song's top-level
fields are a denormalised cache of the body directives, used only for the
sidebar list.

### Persistence (`storage.js`)

`localStorage` keys: `capo.songs.v1` (array of song records), `capo.theme`,
`capo.flats`, `capo.current`. On first run the eight examples are seeded into
the library (reversed so the first listed ends up on top).

### Export & share

- **PDF**: `window.print()`. The `@media print` block in `styles.css` hides all
  chrome and prints only `.sheet`. The `show chords` toggle controls whether
  chords appear, so the same button yields either a chords+lyrics chart or a
  lyrics-only sheet.
- **Share**: `navigator.share()` (native sheet on mobile) with the song as
  text plus a `#song=<base64>` deep link; falls back to clipboard on desktop.
  Opening such a link imports the song into the library.

### Theming

`data-theme` on `<html>` flips CSS variables (warm "paper & wood" palette).
Toggled by `app.js`, persisted in `localStorage`. Default is light.

## Conventions

- No external dependencies, no bundler. Keep it that way unless asked.
- `chordpro.js` stays DOM-free and pure so it can be tested in Node:
  `node -e 'global.window={};require("./js/chordpro.js"); ...'`.
- Keep all paths relative for GitHub Pages.

## Notes

The example lyrics are **original** writing in the style of each artist
(chord vocabulary, capo, feel) — not transcriptions of their copyrighted
songs. They're seeds to write over.
