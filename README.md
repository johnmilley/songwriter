# 𝄞 Capo — Songwriting Studio

A small, fast, offline-friendly web app for writing songs on guitar.

- **Lyrics with chords above the words** — type `[Am]like [C]this` and the
  chords float over the right syllables.
- **Tab + lyrics** — wrap lines in `{sot} … {eot}` for fixed-width tablature.
- **Transpose everything at once** — one tap up/down a semitone (sharps or
  flats), great for matching your voice or your capo.
- **Export to PDF** — what you see in the preview *is* the PDF. Flip “show
  chords” off for a clean lyrics-only sheet.
- **Native share** — uses your device share sheet on mobile; copies a sharable
  link/text on desktop.
- **Dark & light mode**, auto-saved library, all in your browser. No account,
  no server, no build step.

## Use it

Open `index.html`, or serve the folder:

```bash
python3 -m http.server 8000
```

Then write. Your songs save automatically in the browser. Hit **?** in the
editor for the (very short) format guide.

## Starter songs

Ships with eight original starters written *in the style of* Adrianne Lenker,
Waxahatchee, Bob Dylan, Carly Rae Jepsen, Olivia Rodrigo, Robyn, Travis and
Wilco — capos, fingerpicking, dynamics and progressions to write over. (They
are original lyrics, not transcriptions.)

## Tech

Vanilla HTML/CSS/JS, zero dependencies. See [`CLAUDE.md`](CLAUDE.md) for the
architecture and the song format.
