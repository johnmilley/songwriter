/* storage.js — localStorage persistence for the song library and prefs.
 *
 * Songs live under a single JSON array key. Each song is:
 *   { id, title, artist, key, capo, tempo, body, updated }
 * The `body` is the full ChordPro-ish source (it also contains its own
 * {title}/{artist}/... directives — those are the source of truth; the
 * top-level fields are a denormalised cache for the sidebar list).
 */
(function (global) {
  "use strict";

  const KEYS = {
    songs: "capo.songs.v1",
    theme: "capo.theme",
    flats: "capo.flats",
    current: "capo.current"
  };

  function uid() {
    return "s-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  }

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn("Capo: could not save to localStorage", e);
    }
  }

  function loadSongs() {
    return read(KEYS.songs, []);
  }

  function saveSongs(songs) {
    write(KEYS.songs, songs);
  }

  // Pull the meta cache out of a body so the sidebar stays in sync.
  function deriveMeta(body) {
    const parsed = global.ChordPro.parse(body);
    return parsed.meta;
  }

  function upsertSong(song) {
    const songs = loadSongs();
    const meta = deriveMeta(song.body);
    const record = {
      id: song.id || uid(),
      title: meta.title || song.title || "Untitled",
      artist: meta.artist || song.artist || "",
      key: meta.key || "",
      capo: meta.capo || "",
      tempo: meta.tempo || "",
      body: song.body,
      updated: Date.now()
    };
    const idx = songs.findIndex((s) => s.id === record.id);
    if (idx >= 0) songs[idx] = record;
    else songs.unshift(record);
    saveSongs(songs);
    return record;
  }

  function deleteSong(id) {
    saveSongs(loadSongs().filter((s) => s.id !== id));
  }

  function getSong(id) {
    return loadSongs().find((s) => s.id === id) || null;
  }

  const Pref = {
    getTheme: () => read(KEYS.theme, "light"),
    setTheme: (t) => write(KEYS.theme, t),
    getFlats: () => read(KEYS.flats, false),
    setFlats: (b) => write(KEYS.flats, b),
    getCurrent: () => read(KEYS.current, null),
    setCurrent: (id) => write(KEYS.current, id)
  };

  global.Store = {
    uid, loadSongs, saveSongs, upsertSong, deleteSong, getSong, deriveMeta, Pref
  };
})(window);
