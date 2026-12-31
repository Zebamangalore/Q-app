/* Everything is kept on this device, in IndexedDB.
   pages: key "h583" (memorization), "e12" / "a12" (translation: English / Arabic),
          "n5" (picture of your own notes) -> JPEG blob
   kv:    key "state" -> progress */
let db;
const open = () => db ||= new Promise((ok, no) => {
  const r = indexedDB.open("my-quran", 1);
  r.onupgradeneeded = () => { r.result.createObjectStore("pages"); r.result.createObjectStore("kv"); };
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});
const run = async (store, mode, f) => {
  const d = await open();
  return new Promise((ok, no) => {
    const t = d.transaction(store, mode), q = f(t.objectStore(store));
    t.oncomplete = () => ok(q?.result);
    t.onerror = t.onabort = () => no(t.error || new Error("Storage failed"));
  });
};
export const getPage = k => run("pages", "readonly", s => s.get(k));
export const putPage = (k, b) => run("pages", "readwrite", s => s.put(b, k));
export const delPages = ks => run("pages", "readwrite", s => { ks.forEach(k => s.delete(k)); });
export const pageKeys = () => run("pages", "readonly", s => s.getAllKeys());
export const getState = () => run("kv", "readonly", s => s.get("state"));
export const putState = v => run("kv", "readwrite", s => s.put(v, "state"));

/* Backup file: "MYQURAN1", header length (4 bytes), JSON header, then the page images one after another */
const MAGIC = "MYQURAN1";
export const makeBackup = async (state, withPages) => {
  const parts = [], list = [];
  if (withPages) for (const k of await pageKeys()) {
    const b = await getPage(k);
    if (b) { list.push([k, b.size]); parts.push(b); }
  }
  const head = new TextEncoder().encode(JSON.stringify({ made: new Date().toISOString(), state, pages: list }));
  const len = new DataView(new ArrayBuffer(4));
  len.setUint32(0, head.length);
  return new Blob([MAGIC, len.buffer, head, ...parts], { type: "application/octet-stream" });
};
export const readBackup = async file => {
  const bad = () => new Error("This is not a complete My Quran backup file.");
  if (await file.slice(0, 8).text() !== MAGIC) throw bad();
  const n = new DataView(await file.slice(8, 12).arrayBuffer()).getUint32(0);
  let h;
  try { h = JSON.parse(await file.slice(12, 12 + n).text()); } catch { throw bad(); }
  let at = 12 + n;
  const pages = (h.pages || []).filter(([k]) => /^([hea]\d{1,4}|n\d{1,6})$/.test(k)).map(([k, size]) => { const p = [k, at, at + size]; at += size; return p; });
  if (at > file.size) throw bad();
  return { state: h.state, made: h.made, pages };
};
export const restorePages = async (file, pages, tick) => {
  let i = 0;
  for (const [k, a, b] of pages) {
    await putPage(k, new Blob([await file.slice(a, b).arrayBuffer()], { type: "image/jpeg" }));
    tick(++i, pages.length);
  }
};
