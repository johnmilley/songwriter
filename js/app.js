/* app.js — UI wiring for Capo. Depends on ChordPro, Store, EXAMPLE_SONGS. */
(function () {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const META_KEYS = ["title", "artist", "key", "capo", "tempo"];

  // Elements ----------------------------------------------------------------
  const el = {
    list: $("#song-list"),
    search: $("#search"),
    editor: $("#editor"),
    preview: $("#preview"),
    title: $("#m-title"),
    artist: $("#m-artist"),
    key: $("#m-key"),
    capo: $("#m-capo"),
    tempo: $("#m-tempo"),
    showChords: $("#show-chords"),
    flats: $("#pref-flats"),
    themeToggle: $("#theme-toggle"),
    exampleMenu: $("#example-menu"),
    transposeLabel: $("#transpose-label")
  };

  let currentId = null;
  let saveTimer = null;

  // Song <-> editor split ----------------------------------------------------
  // The big textarea holds only the *body* (sections, chords, tabs). Title/
  // artist/key/capo/tempo are edited via the toolbar inputs. We recombine the
  // two when saving, and split them apart when loading.
  function splitBody(fullBody) {
    const meta = { title: "", artist: "", key: "", capo: "", tempo: "" };
    const kept = [];
    const lines = (fullBody || "").split("\n");
    const dirRe = /^\{\s*([a-z_]+)\s*:?\s*(.*?)\s*\}$/i;
    const alias = { t: "title", st: "artist", subtitle: "artist" };
    for (const line of lines) {
      const m = line.trim().match(dirRe);
      if (m) {
        const name = (alias[m[1].toLowerCase()] || m[1].toLowerCase());
        if (META_KEYS.includes(name)) {
          if (!meta[name]) meta[name] = m[2];
          continue; // strip meta directives from the editor view
        }
      }
      kept.push(line);
    }
    return { meta, editorText: kept.join("\n").replace(/^\n+/, "").replace(/\n+$/, "\n") };
  }

  function composeBody() {
    const lines = [];
    if (el.title.value) lines.push("{title: " + el.title.value + "}");
    if (el.artist.value) lines.push("{artist: " + el.artist.value + "}");
    if (el.key.value) lines.push("{key: " + el.key.value + "}");
    if (el.capo.value) lines.push("{capo: " + el.capo.value + "}");
    if (el.tempo.value) lines.push("{tempo: " + el.tempo.value + "}");
    const head = lines.join("\n");
    return (head ? head + "\n\n" : "") + el.editor.value;
  }

  // Rendering ----------------------------------------------------------------
  function renderPreview() {
    const parsed = window.ChordPro.parse(composeBody());
    el.preview.innerHTML = window.ChordPro.renderHtml(parsed, {
      showChords: el.showChords.checked
    });
    el.preview.classList.toggle("hide-chords", !el.showChords.checked);
  }

  function renderList(filter) {
    const q = (filter || "").trim().toLowerCase();
    const songs = window.Store.loadSongs().filter((s) => {
      if (!q) return true;
      return (s.title + " " + s.artist).toLowerCase().includes(q);
    });
    el.list.innerHTML = "";
    if (!songs.length) {
      el.list.innerHTML = '<li class="empty-hint">No songs yet. Hit “New” to start.</li>';
      return;
    }
    for (const s of songs) {
      const li = document.createElement("li");
      li.className = "song-item" + (s.id === currentId ? " active" : "");
      li.dataset.id = s.id;
      li.innerHTML =
        '<span class="si-title"></span><span class="si-artist"></span>';
      li.querySelector(".si-title").textContent = s.title || "Untitled";
      li.querySelector(".si-artist").textContent = s.artist || "";
      li.addEventListener("click", () => loadSong(s.id));
      el.list.appendChild(li);
    }
  }

  // Load / save --------------------------------------------------------------
  function loadSong(id) {
    const song = window.Store.getSong(id);
    if (!song) return;
    currentId = id;
    window.Store.Pref.setCurrent(id);
    const { meta, editorText } = splitBody(song.body);
    el.title.value = meta.title || song.title || "";
    el.artist.value = meta.artist || song.artist || "";
    el.key.value = meta.key || "";
    el.capo.value = meta.capo || "";
    el.tempo.value = meta.tempo || "";
    el.editor.value = editorText;
    renderPreview();
    renderList(el.search.value);
  }

  function scheduleSave() {
    renderPreview();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(saveNow, 400);
  }

  function saveNow() {
    if (!currentId) {
      currentId = window.Store.uid();
      window.Store.Pref.setCurrent(currentId);
    }
    const rec = window.Store.upsertSong({ id: currentId, body: composeBody() });
    currentId = rec.id;
    renderList(el.search.value);
  }

  function newSong(seedBody) {
    saveNow(); // flush any pending edits to the current song first
    const id = window.Store.uid();
    const body = seedBody || "{title: New Song}\n\n{comment: Verse 1}\n[C]Start writing here...\n";
    window.Store.upsertSong({ id, body });
    loadSong(id);
    el.title.focus();
    el.title.select();
  }

  function duplicateSong() {
    if (!currentId) return;
    const body = composeBody().replace(/\{title:\s*(.*?)\}/i, "{title: $1 (copy)}");
    const id = window.Store.uid();
    window.Store.upsertSong({ id, body });
    loadSong(id);
  }

  function deleteCurrent() {
    if (!currentId) return;
    const song = window.Store.getSong(currentId);
    if (song && !confirm("Delete “" + (song.title || "Untitled") + "”? This can't be undone.")) return;
    window.Store.deleteSong(currentId);
    currentId = null;
    const songs = window.Store.loadSongs();
    if (songs.length) loadSong(songs[0].id);
    else { clearEditor(); renderList(""); }
  }

  function clearEditor() {
    currentId = null;
    META_KEYS.forEach((k) => (el[k].value = ""));
    el.editor.value = "";
    renderPreview();
  }

  // Transpose ----------------------------------------------------------------
  function transpose(semitones) {
    const flats = el.flats.checked;
    el.editor.value = window.ChordPro.transposeBody(el.editor.value, semitones, flats);
    if (el.key.value) {
      el.key.value = window.ChordPro.transposeChord(el.key.value.trim(), semitones, flats);
    }
    flashTranspose(semitones > 0 ? "+" : "−");
    scheduleSave();
  }

  function flashTranspose(sign) {
    el.transposeLabel.textContent = sign === "+" ? "transposed up" : "transposed down";
    clearTimeout(flashTranspose._t);
    flashTranspose._t = setTimeout(() => (el.transposeLabel.textContent = ""), 1500);
  }

  // Export to PDF (via the browser's print-to-PDF) ---------------------------
  function exportPdf() {
    renderPreview();
    window.print();
  }

  // Share --------------------------------------------------------------------
  function shareSong() {
    const parsed = window.ChordPro.parse(composeBody());
    const text = window.ChordPro.renderText(parsed);
    const title = parsed.meta.title || "Song";
    const url = location.origin + location.pathname + "#song=" + encodeSong(composeBody());

    if (navigator.share) {
      navigator
        .share({ title, text, url })
        .catch((err) => { if (err && err.name !== "AbortError") fallbackShare(text + "\n\n" + url); });
    } else {
      fallbackShare(text + "\n\n" + url);
    }
  }

  function fallbackShare(text) {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).then(
        () => toast("Copied to clipboard — paste it anywhere."),
        () => prompt("Copy your song:", text)
      );
    } else {
      prompt("Copy your song:", text);
    }
  }

  // base64(utf-8) encode/decode for shareable links.
  function encodeSong(body) {
    return btoa(unescape(encodeURIComponent(body)));
  }
  function decodeSong(b64) {
    try { return decodeURIComponent(escape(atob(b64))); } catch (e) { return null; }
  }

  function toast(msg) {
    let t = $("#toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "toast";
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove("show"), 2600);
  }

  // Theme --------------------------------------------------------------------
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    el.themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
    el.themeToggle.setAttribute("aria-label", "Switch to " + (theme === "dark" ? "light" : "dark") + " mode");
    window.Store.Pref.setTheme(theme);
  }
  function toggleTheme() {
    applyTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
  }

  // Examples -----------------------------------------------------------------
  function buildExampleMenu() {
    el.exampleMenu.innerHTML = '<option value="">Insert example…</option>';
    window.EXAMPLE_SONGS.forEach((ex) => {
      const o = document.createElement("option");
      o.value = ex.id;
      o.textContent = ex.title + " — " + ex.artist.replace(/^in the style of /, "");
      el.exampleMenu.appendChild(o);
    });
  }

  function seedExamplesIfEmpty() {
    if (window.Store.loadSongs().length) return;
    // Insert in reverse so the first example ends up on top of the list.
    [...window.EXAMPLE_SONGS].reverse().forEach((ex) =>
      window.Store.upsertSong({ id: ex.id, body: ex.body })
    );
  }

  // Init ---------------------------------------------------------------------
  function bind() {
    el.editor.addEventListener("input", scheduleSave);
    META_KEYS.forEach((k) => el[k].addEventListener("input", scheduleSave));
    el.search.addEventListener("input", () => renderList(el.search.value));
    el.showChords.addEventListener("change", renderPreview);
    el.flats.addEventListener("change", () => window.Store.Pref.setFlats(el.flats.checked));
    el.themeToggle.addEventListener("click", toggleTheme);

    $("#btn-new").addEventListener("click", () => newSong());
    $("#btn-duplicate").addEventListener("click", duplicateSong);
    $("#btn-delete").addEventListener("click", deleteCurrent);
    $("#btn-up").addEventListener("click", () => transpose(1));
    $("#btn-down").addEventListener("click", () => transpose(-1));
    $("#btn-export").addEventListener("click", exportPdf);
    $("#btn-share").addEventListener("click", shareSong);

    el.exampleMenu.addEventListener("change", () => {
      const ex = window.EXAMPLE_SONGS.find((e) => e.id === el.exampleMenu.value);
      if (ex) newSong(ex.body);
      el.exampleMenu.value = "";
    });

    // Tab key inserts a tab instead of moving focus, for tab notation.
    el.editor.addEventListener("keydown", (e) => {
      if (e.key === "Tab") {
        e.preventDefault();
        const s = el.editor.selectionStart, en = el.editor.selectionEnd;
        el.editor.value = el.editor.value.slice(0, s) + "  " + el.editor.value.slice(en);
        el.editor.selectionStart = el.editor.selectionEnd = s + 2;
        scheduleSave();
      }
    });

    // Ctrl/Cmd+S -> export, Ctrl/Cmd+Enter -> new
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        exportPdf();
      }
    });
  }

  function init() {
    applyTheme(window.Store.Pref.getTheme());
    el.flats.checked = window.Store.Pref.getFlats();
    buildExampleMenu();
    bind();

    // Shared link?  #song=<base64>
    const hash = location.hash.match(/song=([^&]+)/);
    if (hash) {
      const body = decodeSong(hash[1]);
      if (body) {
        history.replaceState(null, "", location.pathname);
        const id = window.Store.uid();
        window.Store.upsertSong({ id, body });
        seedExamplesIfEmpty();
        loadSong(id);
        return;
      }
    }

    seedExamplesIfEmpty();
    const last = window.Store.Pref.getCurrent();
    const songs = window.Store.loadSongs();
    const target = (last && window.Store.getSong(last)) ? last : (songs[0] && songs[0].id);
    if (target) loadSong(target);
    else { renderList(""); clearEditor(); }
  }

  document.addEventListener("DOMContentLoaded", init);
})();
