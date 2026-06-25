/* chordpro.js — parsing, rendering and transposition for the Capo song format.
 *
 * The song format is a small, friendly subset of ChordPro:
 *
 *   {title: ...} {artist: ...} {key: ...} {capo: ...} {tempo: ...}
 *   {comment: Verse 1}            -> a section / comment label
 *   {sot} ... {eot}               -> a monospace TAB block (lyrics or tab)
 *   [Am]Inline [C]chords above the lyric words
 *   Plain lines with no brackets render as lyrics only.
 *
 * Everything here is pure (no DOM mutation) except renderHTML, which returns
 * an HTML string the caller injects. Keeping it pure makes it easy to reuse
 * for PDF export, sharing and the live preview.
 */
(function (global) {
  "use strict";

  const SHARP_NOTES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const FLAT_NOTES = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];

  const NOTE_INDEX = {
    C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5,
    "F#": 6, Gb: 6, G: 7, "G#": 8, Ab: 8, A: 9, "A#": 10, Bb: 10, B: 11,
    // common enharmonic edge cases
    "E#": 5, Fb: 4, "B#": 0, Cb: 11
  };

  // Matches a single chord: root, optional accidental, suffix, optional /bass.
  const CHORD_RE = /^([A-G][#b]?)(.*?)(?:\/([A-G][#b]?))?$/;

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  /* ---- Transposition -------------------------------------------------- */

  function transposeNote(note, semitones, preferFlats) {
    if (!(note in NOTE_INDEX)) return note;
    const idx = (NOTE_INDEX[note] + semitones + 1200) % 12;
    return (preferFlats ? FLAT_NOTES : SHARP_NOTES)[idx];
  }

  // Transpose a single chord token such as "C#m7/G#".
  function transposeChord(chord, semitones, preferFlats) {
    const m = chord.match(CHORD_RE);
    if (!m) return chord;
    const [, root, suffix, bass] = m;
    let out = transposeNote(root, semitones, preferFlats) + (suffix || "");
    if (bass) out += "/" + transposeNote(bass, semitones, preferFlats);
    return out;
  }

  // Transpose every [chord] token in a whole song body, leaving lyrics,
  // directives and tab blocks untouched.
  function transposeBody(body, semitones, preferFlats) {
    if (!semitones) return body;
    const lines = body.split("\n");
    let inTab = false;
    return lines
      .map((line) => {
        const trimmed = line.trim().toLowerCase();
        if (trimmed === "{sot}" || trimmed === "{start_of_tab}") inTab = true;
        if (trimmed === "{eot}" || trimmed === "{end_of_tab}") inTab = false;
        if (inTab) return line; // never transpose raw tab numbers
        return line.replace(/\[([^\]]+)\]/g, (_, c) =>
          "[" + transposeChord(c.trim(), semitones, preferFlats) + "]"
        );
      })
      .join("\n");
  }

  /* ---- Parsing -------------------------------------------------------- */

  // Split a lyric line into {chord, lyric} segments aligned for stacking.
  function parseChordLine(line) {
    const re = /\[([^\]]+)\]/g;
    const segments = [];
    let prevChord = null;
    let prevEnd = 0;
    let m;
    let firstIndex = -1;
    while ((m = re.exec(line))) {
      if (firstIndex === -1) {
        firstIndex = m.index;
        if (m.index > 0) segments.push({ chord: "", lyric: line.slice(0, m.index) });
      } else {
        segments.push({ chord: prevChord, lyric: line.slice(prevEnd, m.index) });
      }
      prevChord = m[1].trim();
      prevEnd = m.index + m[0].length;
    }
    if (prevChord === null) return [{ chord: "", lyric: line }];
    segments.push({ chord: prevChord, lyric: line.slice(prevEnd) });
    return segments;
  }

  const DIRECTIVE_RE = /^\{\s*([a-z_]+)\s*:?\s*(.*?)\s*\}$/i;

  function parse(body) {
    const meta = { title: "", artist: "", key: "", capo: "", tempo: "" };
    const blocks = [];
    const lines = (body || "").split("\n");
    let tabBuffer = null;

    for (const raw of lines) {
      const line = raw.replace(/\s+$/, "");
      const trimmed = line.trim();
      const dir = trimmed.match(DIRECTIVE_RE);

      if (tabBuffer) {
        if (dir && /^(eot|end_of_tab)$/i.test(dir[1])) {
          blocks.push({ type: "tab", lines: tabBuffer });
          tabBuffer = null;
        } else {
          tabBuffer.push(raw);
        }
        continue;
      }

      if (dir) {
        const name = dir[1].toLowerCase();
        const val = dir[2];
        switch (name) {
          case "title": case "t": meta.title = val; break;
          case "artist": case "subtitle": case "st": meta.artist = val; break;
          case "key": meta.key = val; break;
          case "capo": meta.capo = val; break;
          case "tempo": meta.tempo = val; break;
          case "comment": case "c": blocks.push({ type: "comment", text: val }); break;
          case "sot": case "start_of_tab": tabBuffer = []; break;
          default: /* ignore unknown directives */ break;
        }
        continue;
      }

      if (trimmed === "") {
        blocks.push({ type: "empty" });
      } else {
        blocks.push({ type: "line", segments: parseChordLine(line) });
      }
    }
    if (tabBuffer) blocks.push({ type: "tab", lines: tabBuffer });
    return { meta, blocks };
  }

  /* ---- Rendering ------------------------------------------------------ */

  // opts: { showChords: bool }
  function renderBlocksHtml(blocks, opts) {
    const showChords = !opts || opts.showChords !== false;
    const out = [];
    for (const b of blocks) {
      if (b.type === "empty") {
        out.push('<div class="sheet-spacer"></div>');
      } else if (b.type === "comment") {
        out.push('<div class="sheet-section">' + escapeHtml(b.text) + "</div>");
      } else if (b.type === "tab") {
        out.push('<pre class="sheet-tab">' + escapeHtml(b.lines.join("\n")) + "</pre>");
      } else if (b.type === "line") {
        const hasChord = b.segments.some((s) => s.chord);
        if (!showChords || !hasChord) {
          const text = b.segments.map((s) => s.lyric).join("");
          out.push('<div class="sheet-line lyric-only">' + escapeHtml(text || " ") + "</div>");
          continue;
        }
        const cells = b.segments
          .map((s) => {
            const lyric = escapeHtml(s.lyric.length ? s.lyric : " ");
            const chord = s.chord
              ? '<span class="seg-chord">' + escapeHtml(s.chord) + "</span>"
              : '<span class="seg-chord"> </span>';
            return '<span class="seg">' + chord + '<span class="seg-lyric">' + lyric + "</span></span>";
          })
          .join("");
        out.push('<div class="sheet-line">' + cells + "</div>");
      }
    }
    return out.join("\n");
  }

  // Render a full song (meta header + body) to HTML.
  function renderHtml(parsed, opts) {
    const m = parsed.meta;
    const head = [];
    if (m.title) head.push('<h1 class="sheet-title">' + escapeHtml(m.title) + "</h1>");
    if (m.artist) head.push('<div class="sheet-artist">' + escapeHtml(m.artist) + "</div>");
    const facts = [];
    if (m.key) facts.push("Key: " + escapeHtml(m.key));
    if (m.capo) facts.push("Capo: " + escapeHtml(m.capo));
    if (m.tempo) facts.push("Tempo: " + escapeHtml(m.tempo));
    if (facts.length) head.push('<div class="sheet-facts">' + facts.join(" &nbsp;·&nbsp; ") + "</div>");
    return (
      '<div class="sheet-head">' + head.join("\n") + "</div>" +
      '<div class="sheet-body">' + renderBlocksHtml(parsed.blocks, opts) + "</div>"
    );
  }

  // Plain-text rendering (for sharing / clipboard).
  function renderText(parsed) {
    const m = parsed.meta;
    const out = [];
    if (m.title) out.push(m.title);
    if (m.artist) out.push(m.artist);
    const facts = [];
    if (m.key) facts.push("Key: " + m.key);
    if (m.capo) facts.push("Capo: " + m.capo);
    if (m.tempo) facts.push("Tempo: " + m.tempo);
    if (facts.length) out.push(facts.join("  ·  "));
    out.push("");

    for (const b of parsed.blocks) {
      if (b.type === "empty") out.push("");
      else if (b.type === "comment") out.push("[" + b.text + "]");
      else if (b.type === "tab") out.push(b.lines.join("\n"));
      else if (b.type === "line") {
        const hasChord = b.segments.some((s) => s.chord);
        if (!hasChord) {
          out.push(b.segments.map((s) => s.lyric).join(""));
        } else {
          // Build a chord line above the lyric line, column-aligned.
          let chordLine = "";
          let lyricLine = "";
          for (const s of b.segments) {
            const chord = s.chord || "";
            if (chordLine.length < lyricLine.length) {
              chordLine += " ".repeat(lyricLine.length - chordLine.length);
            }
            chordLine += chord;
            lyricLine += s.lyric;
          }
          out.push(chordLine.replace(/\s+$/, ""));
          out.push(lyricLine);
        }
      }
    }
    return out.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
  }

  global.ChordPro = {
    parse,
    renderHtml,
    renderText,
    transposeBody,
    transposeChord,
    escapeHtml
  };
})(window);
