/* "Add pages": turns a PDF or photos into numbered page images on this device. */
import { N, NM } from "./layout.js";
import { putPage, pageKeys } from "./store.js";

const $ = i => document.getElementById(i);
const WIDTH = 1400, QUALITY = 0.82;
let items = [], run = 0, look = 0, turn = 0, done = () => {}, busy = false;

/* ---------- reading the chosen files ---------- */
const fromPdf = async file => {
  const lib = await import("./pdf.min.mjs");
  lib.GlobalWorkerOptions.workerSrc = new URL("./pdf.worker.min.mjs", import.meta.url).href;
  const doc = await lib.getDocument({ data: await file.arrayBuffer(), isEvalSupported: false }).promise;
  return Array.from({ length: doc.numPages }, (_, i) => ({
    skip: false,
    draw: async w => {
      const page = await doc.getPage(i + 1), v = page.getViewport({ scale: 1 });
      const vp = page.getViewport({ scale: w / v.width }), c = canvas(vp.width, vp.height);
      await page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
      page.cleanup();
      return c;
    }
  }));
};
const fromImage = file => ({
  skip: false,
  draw: async w => {
    const url = URL.createObjectURL(file), im = new Image();
    try {
      im.src = url;
      await im.decode();
      const c = canvas(w, w * im.naturalHeight / im.naturalWidth);
      c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
      return c;
    } finally { URL.revokeObjectURL(url); }
  }
});
const canvas = (w, h) => {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  return c;
};

/* one photo made small enough to keep, for pictures of notes */
export const shrink = async (file, max = 1600) => {
  const url = URL.createObjectURL(file), im = new Image();
  try {
    im.src = url; await im.decode();
    const k = Math.min(1, max / im.naturalWidth), c = canvas(im.naturalWidth * k, im.naturalHeight * k), x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
    const b = await new Promise(ok => c.toBlob(ok, "image/jpeg", QUALITY)); c.width = 0;
    if (!b) throw new Error("no image"); return b;
  } finally { URL.revokeObjectURL(url); }
};

/* ---------- turn, tilt, crop, lighten ---------- */
const val = i => +$(i).value;
const finish = async (item, width) => {
  const t = val("cT") / 100, b = val("cB") / 100, l = val("cL") / 100, r = val("cR") / 100;
  const src = await item.draw(Math.min(2600, width / (1 - l - r)));
  const odd = turn % 2, w = odd ? src.height : src.width, h = odd ? src.width : src.height;
  const mid = canvas(w, h), m = mid.getContext("2d");
  m.fillStyle = "#fff"; m.fillRect(0, 0, w, h);
  m.translate(w / 2, h / 2); m.rotate((turn * 90 + val("cA")) * Math.PI / 180);
  m.drawImage(src, -src.width / 2, -src.height / 2);
  src.width = 0;
  const cw = w * (1 - l - r), ch = h * (1 - t - b), k = Math.min(1, width / cw);
  const out = canvas(cw * k, ch * k), o = out.getContext("2d");
  o.drawImage(mid, w * l, h * t, cw, ch, 0, 0, out.width, out.height);
  mid.width = 0;
  const white = 255 - val("cW");
  if (white < 255) {
    const d = o.getImageData(0, 0, out.width, out.height), a = d.data;
    const map = Uint8ClampedArray.from({ length: 256 }, (_, i) => i * 255 / white);
    for (let i = 0; i < a.length; i += 4) { a[i] = map[a[i]]; a[i + 1] = map[a[i + 1]]; a[i + 2] = map[a[i + 2]]; }
    o.putImageData(d, 0, 0);
  }
  return out;
};

/* ---------- numbering ---------- */
const hifz = () => $("iBook").value === "h";
const plan = () => {
  const first = parseInt($("iFirst").value, 10), mode = $("iMode").value;
  let k = 0;
  return items.map(it => {
    if (it.skip) return null;
    const i = k++;
    if (hifz()) return { side: "h", page: first + i };
    if (mode.length === 1) return { side: mode, page: first + i };
    return { side: mode[i % 2], page: first + Math.floor(i / 2) };
  });
};
const label = x => !x ? "Skipped" : x.side === "h" ? `Page ${x.page}` : `${x.side === "e" ? "English" : "Arabic"} ${x.page}`;
const check = async () => {
  $("iModeRow").hidden = hifz();
  const p = plan(), use = p.filter(Boolean), max = hifz() ? N : NM;
  [...$("iThumbs").children].forEach((b, i) => {
    b.lastElementChild.textContent = label(p[i]);
    b.setAttribute("aria-pressed", !!p[i]);
  });
  const bad = !use.length ? "Choose at least one page." :
    use.some(x => !(x.page >= 1 && x.page <= max)) ? `Page numbers must be from 1 to ${max}.` : "";
  $("iSave").disabled = !!bad || busy;
  if (bad) { $("iInfo").textContent = bad; return; }
  const text = use.length === 1 ? `Saves as ${label(use[0])}.` : `${use.length} pages: ${label(use[0])} to ${label(use.at(-1))}.`;
  $("iInfo").textContent = text;
  const have = new Set(await pageKeys()), n = use.filter(x => have.has(x.side + x.page)).length;
  if (n && $("iInfo").textContent === text) $("iInfo").textContent = `${text} ${n} already saved and will be replaced.`;
};

/* ---------- previews ---------- */
let drawing = false, again = false;
const preview = async () => {
  if (!items.length) return;
  if (drawing) { again = true; return; }
  drawing = true;
  const me = run;
  try {
    do {
      again = false;
      const c = await finish(items[look], 700);
      if (me === run) $("iLook").replaceChildren(c);
    } while (again && me === run);
  } catch (e) { $("iInfo").textContent = "This page could not be shown: " + e.message; }
  drawing = false;
  $("iWhich").textContent = `Scan ${look + 1} of ${items.length}`;
};
const thumbs = async () => {
  const me = run;
  $("iThumbs").replaceChildren(...items.map((it, i) => {
    const b = document.createElement("button"), pic = document.createElement("div"), t = document.createElement("span");
    b.append(pic, t);
    b.onclick = () => { if (busy) return; it.skip = !it.skip; look = i; check(); preview(); };
    return b;
  }));
  check();
  for (let i = 0; i < items.length; i++) {
    const c = await items[i].draw(150).catch(() => null);
    if (me !== run) return;
    if (c) $("iThumbs").children[i].firstElementChild.replaceChildren(c);
  }
};

/* ---------- the screen ---------- */
const reset = () => {
  run++; items = []; look = turn = 0;
  for (const i of ["cT", "cB", "cL", "cR", "cA", "cW"]) $(i).value = 0;
  $("iFile").value = ""; $("iStep2").hidden = true; $("iThumbs").replaceChildren(); $("iLook").replaceChildren(); $("iNote").textContent = "";
};
const close = () => { if (busy) return; reset(); $("import").hidden = true; done(); };
export const openImport = ({ book = "h", page = 1, side } = {}, onDone) => {
  done = onDone; reset();
  $("iBook").value = book; $("iFirst").value = page; $("iMode").value = side || "ea";
  $("iModeRow").hidden = book === "h";
  $("import").hidden = false; $("iClose").focus();
};
$("iClose").onclick = close;
$("iFile").onchange = async e => {
  const files = [...e.target.files];
  if (!files.length) return;
  const me = ++run;
  look = 0; items = []; $("iStep2").hidden = true; $("iNote").textContent = "Opening…";
  try {
    const found = [];
    for (const f of files) {
      if (f.type === "application/pdf" || /\.pdf$/i.test(f.name)) found.push(...await fromPdf(f));
      else found.push(fromImage(f));
    }
    if (me !== run) return;
    items = found; $("iNote").textContent = ""; $("iStep2").hidden = false;
    await preview(); thumbs();
  } catch (err) { $("iNote").textContent = "This file could not be opened. " + err.message; }
};
for (const i of ["iBook", "iMode", "iFirst"]) $(i).oninput = check;
for (const i of ["cT", "cB", "cL", "cR", "cA", "cW"]) $(i).oninput = preview;
$("iTurn").onclick = () => { if (busy) return; turn = (turn + 1) % 4; preview(); };
$("iPrev").onclick = () => { look = Math.max(0, look - 1); preview(); };
$("iNext").onclick = () => { look = Math.min(items.length - 1, look + 1); preview(); };
$("iSave").onclick = async () => {
  const p = plan(), jobs = items.map((it, i) => [it, p[i]]).filter(x => x[1]);
  busy = true; $("iSave").disabled = true; $("iClose").disabled = true;
  document.querySelectorAll("#import input,#import select").forEach(x => x.disabled = true);
  let lock, n = 0, error;
  try { lock = await navigator.wakeLock?.request("screen"); } catch {}
  try {
    for (const [it, x] of jobs) {
      $("iInfo").textContent = `Saving ${n + 1} of ${jobs.length}. Keep the app open.`;
      const c = await finish(it, WIDTH);
      const blob = await new Promise(ok => c.toBlob(ok, "image/jpeg", QUALITY));
      c.width = 0;
      if (!blob) throw new Error("The phone ran out of memory.");
      await putPage(x.side + x.page, blob);
      n++;
    }
  } catch (e) { error = e; }
  lock?.release().catch(() => {});
  busy = false; $("iClose").disabled = false;
  document.querySelectorAll("#import input,#import select").forEach(x => x.disabled = false);
  if (error) {
    await check();
    $("iInfo").textContent = `Stopped after ${n} of ${jobs.length} pages. ${error.name === "QuotaExceededError" ? "Your phone is out of space." : error.message} The saved pages are safe.`;
  } else { close(); }
};
