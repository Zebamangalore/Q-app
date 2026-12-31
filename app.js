import { N, NM, names, st, en, jz } from "./layout.js";
import * as store from "./store.js";
import { groups, guess } from "./tajweed.js";
import { openImport, shrink } from "./import.js";

const $ = i => document.getElementById(i);
const day = (o = 0) => { const d = new Date(); d.setDate(d.getDate() + o); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`; };
const say = (msg, undo) => {
  const t = $("toast"); t.firstElementChild.textContent = msg; t.lastElementChild.hidden = !undo; t.lastElementChild.onclick = undo; t.hidden = false;
  clearTimeout(say.t); say.t = setTimeout(() => t.hidden = true, 5000);
};

const ask = msg => new Promise(ok => { const d = $("ask"); $("askT").textContent = msg; d.returnValue = ""; d.onclose = () => ok(d.returnValue === "yes"); $("askY").onclick = () => d.close("yes"); $("askN").onclick = () => d.close(""); d.showModal(); });

const rules = groups.flatMap(g => g[2]);

/* ---------- progress ----------
   p[page] = {s:1 learning | 2 memorized, q: order chosen, m: date memorized, gap: days, due: date, r: date last revised,
              n: surah it was chosen under, k:1 stays in the memorize list, v:1 chosen for revision, off:1 taken out of revision}
   daily = [{n: surah index, w: weekday 0-6 or 7 for every day, d: date last recited}], dlog = days with everything recited
   mine = [{id, g: group title, name, letters, text, ex, pics: [picture numbers]}], taj = learned rules (own rules as "u" + id)
   rd = reading the translation Quran: {at: page, last: last page, goal: pages a day, done: {page: date}, log: {date: pages read}}
   links[memorization page] = matching translation page */
/* name, label, background, accent, 1 = dark */
const COLORS = [
  ["night", "Night", "#0c1530", "#35c9c2", 1],
  ["ocean", "Ocean", "#06262e", "#4fd6e0", 1],
  ["forest", "Forest", "#0b2419", "#6fdc9b", 1],
  ["black", "Black", "#000", "#5fc9e8", 1],
  ["slate", "Slate", "#1b2430", "#8cc8f5", 1],
  ["plum", "Plum", "#1f1230", "#c9a4ff", 1],
  ["wine", "Wine", "#2b0d1a", "#ff9fb8", 1],
  ["coffee", "Coffee", "#231810", "#f0bd7f", 1],
  ["aqua", "Aqua", "#d2eeeb", "#05595a", 0],
  ["sky", "Sky", "#d5e3fb", "#1f3f9e", 0],
  ["mint", "Mint", "#d6f1dc", "#05595a", 0],
  ["white", "White", "#fff", "#1f3f9e", 0]
];
/* looks: [id, label, value...] */
const OPTS = {
  font: [["figtree", "Figtree", "Figtree"], ["nunito", "Nunito", "Nunito"], ["lora", "Lora", "Lora"], ["atkinson", "Atkinson", "Atkinson"], ["phone", "Phone font", "system-ui"]],
  size: [["small", "Small", .92], ["normal", "Normal", 1], ["large", "Large", 1.12], ["xl", "Extra large", 1.25]],
  /* colour on dark backgrounds, colour on light backgrounds */
  accent: [["auto", "Matching"], ["turquoise", "Turquoise", "#35c9c2", "#05595a"], ["green", "Green", "#6fdc9b", "#17663a"], ["gold", "Gold", "#f2c14e", "#7a5200"], ["orange", "Orange", "#ffab70", "#9a3d00"], ["rose", "Rose", "#ff9fb8", "#a1204a"], ["violet", "Violet", "#c9a4ff", "#6233a8"], ["blue", "Blue", "#8cc8f5", "#1f4fae"]],
  shape: [["soft", "Soft"], ["round", "Round"], ["square", "Square"]],
  page: [["original", "Original"], ["warm", "Warm"], ["dim", "Dim"], ["dark", "Dark"]]
};
const LOOK0 = { font: "figtree", size: "normal", accent: "auto", shape: "soft", page: "original", awake: false };
const clean = x => {
  const o = { p: {}, log: {}, goal: 1, at: 1, mat: 1, book: "hifz", side: "", color: "night", links: {}, daily: [], dlog: {}, taj: {}, mine: [], norev: false, fold: false, look: { ...LOOK0 }, rgoal: 5, rd: { at: 1, last: 604, goal: 1, side: "b", done: {}, log: {} }, cov: { t: 4.5, b: 4.5, x: 6 }, backup: "" };
  if (!x || typeof x !== "object") return o;
  const int = (v, max, d) => Number.isInteger(+v) && +v >= 1 && +v <= max ? +v : d, date = /^\d{4}-\d\d-\d\d$/;
  for (const [k, v] of Object.entries(x.p || {})) if (int(k, N) && v) {
    const own = names[v.n] && Number.isInteger(v.n) ? { n: v.n } : {};
    if (v.s === 1) o.p[k] = { s: 1, q: int(v.q, 1e9, 1), ...own };
    if (v.s === 2) o.p[k] = { s: 2, m: date.test(v.m) ? v.m : "2000-01-01", gap: int(v.gap, 60, 1), due: date.test(v.due) ? v.due : day(), r: date.test(v.r) ? v.r : "", ...own, ...(v.k ? { k: 1, q: int(v.q, 1e9, 1) } : {}), ...(v.v ? { v: 1 } : {}), ...(v.off ? { off: 1 } : {}) };
  }
  for (const k of Object.keys(x.log || {})) if (date.test(k)) o.log[k] = 1;
  for (const [k, v] of Object.entries(x.links || {})) if (int(k, N) && int(v, NM)) o.links[k] = +v;
  for (const v of Array.isArray(x.daily) ? x.daily : []) if (names[v?.n] && Number.isInteger(v.n) && Number.isInteger(v.w) && v.w >= 0 && v.w <= 7) o.daily.push({ n: v.n, w: v.w, d: date.test(v.d) ? v.d : "" });
  for (const k of Object.keys(x.dlog || {})) if (date.test(k)) o.dlog[k] = 1;
  for (const k of Object.keys(x.taj || {})) if (rules.some(r => r[0] === k) || /^u\d{1,9}$/.test(k)) o.taj[k] = 1;
  const str = (v, n) => typeof v === "string" ? v.slice(0, n) : "";
  for (const v of Array.isArray(x.mine) ? x.mine.slice(0, 1000) : []) if (int(v?.id, 1e9) && str(v.name, 120)) o.mine.push({ id: +v.id, g: str(v.g, 60), name: str(v.name, 120), letters: str(v.letters, 200), text: str(v.text, 2000), ex: str(v.ex, 200), pics: (Array.isArray(v.pics) ? v.pics : []).filter(p => int(p, 999999)).slice(0, 30).map(Number) });
  for (const k of ["t", "b", "x"]) if (x.cov?.[k] >= 0 && x.cov[k] <= 35) o.cov[k] = +x.cov[k];
  if (COLORS.some(c => c[0] === x.color)) o.color = x.color;
  const d = x.rd || {}; o.norev = x.norev === true; o.fold = x.fold === true; for (const k in OPTS) if (OPTS[k].some(v => v[0] === x.look?.[k])) o.look[k] = x.look[k]; o.look.awake = x.look?.awake === true; o.rgoal = int(x.rgoal, 50, 5);
  o.rd.last = int(d.last, NM, 604); o.rd.at = int(d.at, o.rd.last, 1); o.rd.goal = int(d.goal, 50, 1); if (["e", "a", "b"].includes(d.side)) o.rd.side = d.side;
  for (const [k, v] of Object.entries(d.done || {})) if (int(k, NM) && date.test(v)) o.rd.done[k] = v;
  for (const [k, v] of Object.entries(d.log || {})) if (date.test(k) && int(v, 2000)) o.rd.log[k] = +v;
  o.goal = int(x.goal, 20, 1); o.at = int(x.at, N, 1); o.mat = int(x.mat, NM, 1);
  if (x.book === "mean") o.book = "mean"; if (["e", "a", "b"].includes(x.side)) o.side = x.side; if (date.test(x.backup)) o.backup = x.backup;
  return o;
};
let S = clean(await store.getState().catch(() => null)), have = new Set(await store.pageKeys().catch(() => []));
let chain = Promise.resolve();
/* a day counts for the streak when at least one task was done */
const tick = () => { const t = day(), hit = S.rd.log[t] || Object.values(S.p).some(x => x.m === t || x.r === t) || S.daily.some(x => x.d === t); if (hit) S.log[t] = 1; else delete S.log[t]; };
const save = () => { tick(); const v = structuredClone(S); chain = chain.then(() => store.putState(v)).catch(() => say("Your progress could not be saved. Check your phone's free space.")); };
const s = p => S.p[p]?.s || 0, juzOf = p => jz.filter(x => x <= p).length;
const surahOf = p => { const f = st.indexOf(p); if (f >= 0) return f; let r = 0; st.forEach((x, i) => { if (x <= p) r = i; }); return r; };
const juzEnd = i => (jz[i + 1] || N + 1) - 1;
const cnt = (a, b) => { let m = 0, l = 0; for (let i = a; i <= b; i++) { if (s(i) === 2) m++; if (s(i) === 1) l++; } return [m, l, b - a + 1]; };
const bar = ([m, l, t]) => `<i style="width:${m / t * 100}%"></i><i style="width:${l / t * 100}%"></i>`;
const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
const nextQ = () => Math.max(0, ...Object.values(S.p).map(x => x.q || 0)) + 1;
const act = (msg, f) => {
  const old = structuredClone(S); f(); save(); draw();
  say(msg, () => { S = { ...S, p: old.p, log: old.log }; save(); draw(); $("toast").hidden = true; });
};
const setS = (p, v) => { if (s(p) !== v) act(`Page ${p}: ${["not started", "learning", "memorized"][v]}`, () => {
  const x = S.p[p] || {}, own = "n" in x ? { n: x.n } : {};
  if (!v) delete S.p[p]; else if (v === 1) S.p[p] = { s: 1, q: x.q || nextQ(), ...own };
  else S.p[p] = { s: 2, m: day(), gap: 1, due: day(1), r: "", ...own, ...(x.s === 1 ? { k: 1, q: x.q } : {}) };
}); };
const revise = (p, ok) => { const g = ok ? Math.min(S.p[p].gap * 2, 60) : 1; act(`Page ${p} comes back ${g === 1 ? "tomorrow" : `in ${g} days`}`, () => { S.p[p] = { ...S.p[p], gap: g, due: day(g), r: day() }; S.log[day()] = 1; }); };

/* ---------- today ---------- */
let kind = "surah", view = "memo"; const openGroups = {};
const memo = () => view === "memo";
const nameOf = p => names[S.p[p]?.n ?? surahOf(p)];
const inMemo = p => s(p) === 1 || (s(p) === 2 && !!S.p[p].k);
const inRev = p => s(p) === 2 && !S.p[p].off && (!S.norev || !!S.p[p].v);
const inList = p => memo() ? s(p) > 0 : inRev(p);
const range = () => {
  if (kind === "surah") { const i = +$("pSurah").value; return [st[i], en[i]]; }
  if (kind === "juz") { const i = +$("pJuz").value; return [jz[i], juzEnd(i)]; }
  const a = +$("pFrom").value, b = +$("pTo").value; return Number.isInteger(a) && Number.isInteger(b) && a > 0 && b <= N && a <= b ? [a, b] : null;
};
const inRange = f => { const g = range(), o = []; if (g) for (let i = g[0]; i <= g[1]; i++) if (f(i)) o.push(i); return o; };
const info = () => {
  const g = range(), f = inRange(p => !inList(p)), n = g ? g[1] - g[0] + 1 : 0, k = n - f.length;
  $("pAdd").disabled = !f.length; $("pAdd").textContent = memo() ? "Add to Memorize" : "Add to Revise"; const days = Math.ceil(f.length / S.rgoal);
  $("pInfo").textContent = !g ? `Enter pages from 1 to ${N}, smaller number first.` : (n === 1 ? `Page ${g[0]}.` : `Pages ${g[0]} to ${g[1]}, ${n} pages.`) + (k ? (f.length ? ` ${k} already in your list or memorized.` : " Already in your list or memorized.") : "") + (!memo() && days > 1 ? ` That is ${S.rgoal} a day for ${days} days.` : "");
};
const picker = v => { $("pick").hidden = !v; $("choose").setAttribute("aria-expanded", v); $("choose").textContent = v ? "Close" : memo() ? "Choose pages to memorize" : "Choose pages to revise"; info(); };
$("choose").onclick = () => picker($("pick").hidden);
$("kind").onclick = e => { const b = e.target.closest("button"); if (!b) return; kind = b.dataset.k; [...$("kind").children].forEach(x => x.setAttribute("aria-pressed", x === b)); $("pSurah").hidden = kind !== "surah"; $("pJuz").hidden = kind !== "juz"; $("pRange").hidden = kind !== "pages"; info(); };
for (const i of ["pSurah", "pJuz", "pFrom", "pTo"]) $(i).oninput = info;
$("pAdd").onclick = () => {
  const f = inRange(p => !inList(p)), own = kind === "surah" ? { n: +$("pSurah").value } : {}, q = nextQ(); openGroups[view] = null;
  act(`${plural(f.length, "page")} added`, () => f.forEach((p, i) => {
    if (memo()) S.p[p] = { s: 1, q, ...own };
    else { const x = S.p[p] || {}; S.p[p] = { m: "2000-01-01", gap: 1, r: "", ...x, ...own, s: 2, v: 1, due: day(Math.floor(i / S.rgoal)), ...(x.s === 1 ? { k: 1 } : {}) }; delete S.p[p].off; }
  }));
  picker(false);
};
$("tabs").onclick = e => { const m = e.target.closest("button")?.dataset.m; if (m && m !== view) { view = m; picker(false); today(); } };
/* the list, grouped by surah: finished pages stay, with a tick */
const listPages = () => {
  const ps = Object.keys(S.p).map(Number).filter(memo() ? inMemo : inRev);
  ps.sort((a, b) => (memo() ? (S.p[a].q || 0) - (S.p[b].q || 0) : 0) || a - b);
  const g = new Map(); for (const p of ps) { const k = S.p[p].n ?? surahOf(p); if (!g.has(k)) g.set(k, []); g.get(k).push(p); } return g;
};
const isDone = p => memo() ? s(p) === 2 : S.p[p].due > day();
const when = p => { const n = Math.round((new Date(S.p[p].due + "T12:00") - new Date(day() + "T12:00")) / 864e5); return n <= 0 ? "today" : n === 1 ? "tomorrow" : `in ${n} days`; };
const drawList = () => {
  const g = listPages(), keys = [...g.keys()], now = memo() ? [] : dueNow(), first = keys.find(k => g.get(k).some(p => memo() ? !isDone(p) : p === now[0])) ?? keys[0];
  if (openGroups[view] == null || (openGroups[view] !== -1 && !g.has(openGroups[view]))) openGroups[view] = first ?? null;
  $("plan").innerHTML = keys.map(k => {
    const l = g.get(k), n = l.filter(isDone).length, open = openGroups[view] === k, wait = l.length - n, t = l.filter(p => now.includes(p)).length;
    const sub = memo() ? `${n} of ${plural(l.length, "page")} memorized` : t ? `${plural(t, "page")} to revise today` : wait ? `${plural(wait, "page")} waiting for the next days` : `Next: ${when(l.reduce((a, b) => S.p[a].due <= S.p[b].due ? a : b))}`;
    const rows = l.map(p => {
      const d = memo() ? s(p) === 2 : S.p[p].r === day(), later = !memo() && S.p[p].due > day();
      return `<div class="row"><span>Page ${p}${later ? `<small>Again ${when(p)}</small>` : memo() ? "" : now.includes(p) ? "<small>Today</small>" : "<small>Waiting</small>"}</span><button data-o="${p}">Open</button><button data-d="${p}" aria-pressed="${d}" class="${d ? "main" : ""}">${d ? "✓ " : ""}${memo() ? "Memorized" : "Revised"}</button></div>`; }).join("");
    return `<div class="grp"><div class="row"><button class="head" data-g="${k}" aria-expanded="${open}"><span>${names[k]}<small>${sub}</small></span></button><button class="x" data-x="${k}" aria-label="Remove ${names[k]} from this list">×</button></div><div class="bar"><i style="width:${n / l.length * 100}%"></i></div>${open ? `<div class="pgs">${rows}</div>` : ""}</div>`;
  }).join("");
};
$("plan").onclick = e => {
  const d = e.target.closest("button")?.dataset; if (!d) return;
  if (d.g) { openGroups[view] = openGroups[view] === +d.g ? -1 : +d.g; drawList(); }
  else if (d.o) openPage(+d.o);
  else if (d.x) { const l = listPages().get(+d.x); act(`${names[d.x]} removed from ${memo() ? "Memorize" : "Revise"}`, () => l.forEach(p => { if (!memo()) { S.p[p].off = 1; delete S.p[p].v; } else if (s(p) === 1) delete S.p[p]; else delete S.p[p].k; })); }
  else if (memo()) setS(+d.d, s(+d.d) === 2 ? 1 : 2);
  else if (S.p[d.d].r === day()) act(`Page ${d.d} is back for today`, () => Object.assign(S.p[d.d], { r: "", due: day(), gap: Math.max(1, Math.floor(S.p[d.d].gap / 2)) }));
  else revise(+d.d, true);
};
/* a page that is due opens with the "I remember" buttons */
const openPage = p => { const rev = !memo() && dueNow().includes(p); open(p); if (rev) { session = { rev: 1 }; bars(); } };
for (const [i, n] of [["less", -1], ["more", 1]]) $(i).onclick = () => { const k = memo() ? "goal" : "rgoal", max = memo() ? 20 : 50; S[k] = Math.min(max, Math.max(1, S[k] + n)); save(); today(); };
$("nMore").onclick = () => { S.fold = !S.fold; save(); today(); };
/* today's revision: the longest overdue first, up to the daily number */
const revisedToday = () => Object.keys(S.p).filter(p => S.p[p].r === day() && S.p[p].due > day()).length;
const dueNow = () => Object.keys(S.p).map(Number).filter(p => inRev(p) && S.p[p].due <= day()).sort((a, b) => S.p[a].due.localeCompare(S.p[b].due) || a - b).slice(0, Math.max(0, S.rgoal - revisedToday()));
for (const i of ["sMore", "qMore"]) $(i).onclick = () => { const b = $($(i).dataset.box); b.hidden = !b.hidden; today(); };
const today = () => {
  $("date").textContent = new Date().toLocaleDateString(undefined, { weekday: "long", day: "numeric", month: "long" });
  const ps = Object.keys(S.p).map(Number), L = ps.filter(p => s(p) === 1).sort((a, b) => S.p[a].q - S.p[b].q || a - b), l = L[0], due = dueNow();
  const made = ps.filter(p => S.p[p].m === day()).length, revised = revisedToday();
  const sur = S.daily.filter(isToday), said = sur.filter(x => x.d === day()).length, nextS = sur.find(x => x.d !== day());
  const readN = S.rd.log[day()] || 0, reads = Object.keys(S.rd.log).length > 0;
  const left = Math.min(Math.max(0, S.goal - made), L.length);
  const all = made + left + revised + due.length + sur.length + (reads ? S.rd.goal : 0), done = made + revised + said + Math.min(readN, S.rd.goal), rest = all - done;
  $("headline").textContent = !ps.length && !S.daily.length && !reads ? "Plan your first day" : rest ? `${plural(rest, "task")} left today` : all ? "All done for today" : "Nothing due today";
  $("ring").hidden = !all; $("ringT").textContent = `${done}/${all}`; $("arc").style.strokeDasharray = `${all ? done / all * 100 : 0} 100`; $("arc").style.visibility = done ? "visible" : "hidden"; $("ring").setAttribute("aria-label", `${done} of ${all} tasks done today`);
  let k = 0, o = S.log[day()] ? 0 : -1; while (S.log[day(o)]) { k++; o--; }
  $("days").innerHTML = [-6, -5, -4, -3, -2, -1, 0].map(i => { const d = new Date(); d.setDate(d.getDate() + i); return `<span><i class="${S.log[day(i)] ? "on" : ""} ${i ? "" : "now"}">${S.log[day(i)] ? "✓" : ""}</i>${week[d.getDay()].slice(0, 3)}</span>`; }).join("");
  $("streak").textContent = k ? `${plural(k, "day")} in a row` : "Finish any task to start your streak";
  const box = (b, label) => { const x = $($(b).dataset.box); $(b).textContent = x.hidden ? label : "Hide"; $(b).setAttribute("aria-expanded", !x.hidden); };
  /* my pages: memorize and revise */
  /* when hidden, the button goes to whatever is left today */
  if (S.fold) view = left || !due.length ? "memo" : "rev";
  $("nBox").hidden = S.fold; $("nMore").setAttribute("aria-expanded", !S.fold);
  $("nMore").textContent = !S.fold ? "Hide" : left + due.length ? `My lists (${left + due.length} today)` : "My lists";
  $("cNew").classList.toggle("ok", ps.length > 0 && !left && !due.length && made + revised > 0);
  $("tabs").innerHTML = [["memo", "Memorize", left], ["rev", "Revise", due.length]].map(([k, n, c]) => `<button data-m="${k}" aria-pressed="${k === view}">${n}${c ? ` (${c} today)` : ""}</button>`).join("");
  const has = ps.some(memo() ? inMemo : inRev), target = memo() ? l : due[0];
  if (!memo() && openGroups.rev !== -1 && due.length && !(listPages().get(openGroups.rev) || []).some(p => due.includes(p))) openGroups.rev = null;
  $("nSub").textContent = target ? `${S.fold ? (memo() ? "Memorize" : "Revise") : "Next:"} page ${target}, ${nameOf(target)}` : memo() ? (has ? "Everything in your list is memorized" : "Choose what to memorize") : has ? "Nothing to revise today" : "Choose what to revise";
  $("go").hidden = !target && has; $("go").textContent = target ? (memo() ? "Open" : "Start") : "Choose";
  $("go").onclick = () => { if (target) openPage(target); else { S.fold = false; $("nBox").hidden = false; save(); picker(true); today(); $("pick").scrollIntoView({ block: "center" }); } };
  $("mHint").textContent = memo() ? "New pages you are learning. Finished pages stay here with a tick." : "Pages you already know. Recite them so you don't forget.";
  $("gName").textContent = memo() ? "New pages each day" : "Pages to revise each day"; $("goal").textContent = memo() ? S.goal : S.rgoal;
  if ($("pick").hidden) $("choose").textContent = memo() ? "Choose pages to memorize" : "Choose pages to revise";
  drawList();
  /* daily surahs */
  $("cDay").classList.toggle("ok", sur.length > 0 && !nextS);
  $("sSub").textContent = nextS ? `Next: ${names[nextS.n]}` + (sur.length > 1 ? ` (${said} of ${sur.length} done)` : "") : sur.length ? `${plural(sur.length, "surah")} recited today` : S.daily.length ? "Nothing set for today" : "Choose surahs to recite every day";
  $("sGo").hidden = sur.length > 0 && !nextS; $("sGo").textContent = nextS ? "Recite" : S.daily.length ? "Open" : "Choose";
  box("sMore", S.daily.length ? `My surahs (${S.daily.length})` : "Make my list");
  $("sGo").onclick = () => { if (nextS) recite(nextS); else { $("sBox").hidden = false; today(); $("sBox").scrollIntoView({ block: "nearest" }); } };
  /* reading the Quran with meaning */
  const n = Object.keys(S.rd.done).filter(p => p <= S.rd.last).length, next = nextRead();
  $("cRead").classList.toggle("ok", readN >= S.rd.goal);
  $("qSub").textContent = !next ? "You have read every page" : readN >= S.rd.goal ? `${plural(readN, "page")} read today, next is page ${next}` : `Page ${next}, ${readN} of ${S.rd.goal} read today`;
  $("qGo").onclick = () => { S.rd.at = next || 1; show("quran"); };
  box("qMore", `My reading (${Math.floor(n / S.rd.last * 100)}%)`);
  $("qSum").textContent = `${n} of ${S.rd.last} pages read`; $("qBar").innerHTML = bar([n, 0, S.rd.last]); $("qGoal").textContent = S.rd.goal; if (document.activeElement !== $("qLast")) $("qLast").value = S.rd.last;
  $("qDays").innerHTML = [-6, -5, -4, -3, -2, -1, 0].map(i => { const d = new Date(), c = S.rd.log[day(i)] || 0; d.setDate(d.getDate() + i); return `<span><b class="${c ? "on" : ""}">${c}</b>${week[d.getDay()].slice(0, 3)}</span>`; }).join("");
  info();
};
/* the next unread page after the last one read, or else the first unread page */
const nextRead = () => { const at = Math.max(0, ...Object.keys(S.rd.done).map(Number).filter(p => p <= S.rd.last && S.rd.done[p] === Object.values(S.rd.done).sort().at(-1))); for (let i = 0; i < S.rd.last; i++) { const p = (at + i) % S.rd.last + 1; if (!S.rd.done[p]) return p; } return 0; };
$("qLess").onclick = () => { S.rd.goal = Math.max(1, S.rd.goal - 1); save(); today(); }; $("qPlus").onclick = () => { S.rd.goal = Math.min(50, S.rd.goal + 1); save(); today(); };
$("qLast").onchange = e => { const v = +e.target.value; if (Number.isInteger(v) && v >= 1 && v <= NM) { S.rd.last = v; S.rd.at = Math.min(S.rd.at, v); save(); } else say(`Enter a page from 1 to ${NM}`); e.target.blur(); today(); };
$("qAgain").onclick = async () => { if (await ask("Start again from page 1? This clears which pages you have read. Your daily history stays.")) { S.rd.done = {}; S.rd.at = 1; save(); today(); } };

/* ---------- daily surahs ---------- */
const week = Array.from({ length: 7 }, (_, i) => new Date(2023, 0, 1 + i).toLocaleDateString("en", { weekday: "long" }));
const isToday = x => x.w === 7 || x.w === new Date().getDay();
const pagesOf = n => st[n] === en[n] ? `Page ${st[n]}` : `Pages ${st[n]} to ${en[n]}`;
/* what the reader was opened for: {x: daily surah} or {rev: 1} */
let session = null;
const recite = x => { open(st[x.n]); session = { x }; bars(); };
const mark = x => { x.d = x.d === day() ? "" : day(); logDay(); save(); daily(); today(); };
const logDay = () => { const t = S.daily.filter(isToday); if (t.length && t.every(x => x.d === day())) S.dlog[day()] = 1; else delete S.dlog[day()]; };
const daily = () => {
  const row = x => { const i = S.daily.indexOf(x), done = x.d === day(), now = isToday(x); return `<div class="row d"><span><b>${names[x.n]}</b><small>${x.w === 7 ? pagesOf(x.n) : `Every ${week[x.w]}`}</small></span><button data-o="${i}">Recite</button>${now ? `<button data-t="${i}" aria-pressed="${done}" class="${done ? "main" : ""}">${done ? "✓ " : ""}Recited</button>` : ""}<button class="x" data-x="${i}" aria-label="Remove ${names[x.n]}">×</button></div>`; };
  $("dList").innerHTML = [...S.daily.filter(isToday), ...S.daily.filter(x => !isToday(x))].map(row).join(""); $("dList").hidden = !S.daily.length;
};
$("dSurah").innerHTML = names.map((n, i) => `<option value="${i}">${i + 1}. ${n}</option>`).join("");
$("dWhen").innerHTML = `<option value="7">Every day</option>` + week.map((w, i) => `<option value="${i}">Every ${w}</option>`).join("");
$("dAdd").onclick = () => {
  const n = +$("dSurah").value, w = +$("dWhen").value;
  if (S.daily.some(x => x.n === n && (x.w === w || x.w === 7))) return say(`${names[n]} is already in your list`);
  if (w === 7) S.daily = S.daily.filter(x => x.n !== n);
  S.daily.push({ n, w, d: "" }); logDay(); save(); daily(); today(); say(`${names[n]} added`);
};
$("dList").onclick = e => {
  const d = e.target.closest("button")?.dataset; if (!d) return;
  if (d.t) mark(S.daily[d.t]);
  else if (d.o) recite(S.daily[d.o]);
  else { const old = S.daily, x = old[d.x]; S.daily = old.filter(y => y !== x); logDay(); save(); daily(); today(); say(`${names[x.n]} removed`, () => { S.daily = old; logDay(); save(); daily(); today(); $("toast").hidden = true; }); }
};
$("rDone").onclick = () => { if (session.x) { if (session.x.d !== day()) mark(session.x); show("today"); } else judge(true); };
$("rBad").onclick = () => judge(false);
const judge = ok => { revise(S.at, ok); const n = dueNow()[0]; if (n) goTo(n); else show("today"); };

/* ---------- reader ---------- */
const book = $("book"), urls = new Map(); let covered = false, fitting = false, opened = new Set(), filled = [], built = "";
let quran = false; /* true in the Quran tab: the translation book with its own bookmark */
const mean = () => quran || S.book === "mean", side = () => quran ? S.rd.side : S.side || (innerWidth > innerHeight ? "b" : "e"), cur = () => quran ? S.rd.at : mean() ? S.mat : S.at, total = () => quran ? S.rd.last : mean() ? NM : N;
/* translation page for a memorization page: exact at matched pages, estimated between them */
const toMean = p => {
  const L = Object.entries(S.links).map(([a, b]) => [+a, b]).sort((x, y) => x[0] - y[0]); let r = p;
  if (L.length) { const lo = L.filter(x => x[0] <= p).at(-1), hi = L.find(x => x[0] > p), k = lo || hi; r = lo && hi ? lo[1] + (p - lo[0]) * (hi[1] - lo[1]) / (hi[0] - lo[0]) : k[1] + p - k[0]; }
  return Math.min(NM, Math.max(1, Math.round(r)));
};
const leafHtml = k => { const n = k.slice(1), w = { h: "Page", e: "English page", a: "Arabic page" }[k[0]];
  return `<div class="leaf" data-key="${k}">${have.has(k) ? "" : `<div class="none"><b>${w} ${n}</b><span>${k[0] === "h" ? names[surahOf(+n)] + "<br>" : ""}Not added yet. ${quran ? "Add it in More, My pages." : k[0] !== "h" && side() === "b" ? "Choose English or Arabic, then tap Add." : "Tap Add below."}</span></div>`}</div>`; };
const slideHtml = p => { if (!mean()) return leafHtml("h" + p); const d = side(); if (quran && d === "b" && innerWidth < innerHeight) return `<div class="stack">${leafHtml("a" + p)}${leafHtml("e" + p)}</div>`; return `<div class="spread ${d === "b" ? "two" : ""}">${d !== "a" ? leafHtml("e" + p) : ""}${d !== "e" ? leafHtml("a" + p) : ""}</div>`; };
const cover = () => {
  book.querySelectorAll(".cover").forEach(x => x.remove());
  if (!covered || mean()) return;
  const l = book.children[S.at - 1]?.querySelector(".leaf"); if (!l) return;
  const c = document.createElement("div"), v = S.cov; c.className = "cover" + (fitting ? " fitting" : "");
  c.style.cssText = `top:${v.t}%;bottom:${v.b}%;left:${v.x}%;right:${v.x}%;grid-template-rows:repeat(15,1fr)`;
  c.innerHTML = Array.from({ length: 15 }, (_, i) => `<button data-l="${i}" class="${opened.has(i) ? "open" : ""}" aria-label="Line ${i + 1}"></button>`).join(""); l.append(c);
};
const fill = () => {
  const c = cur(), want = [0, 1, -1, 2, -2].map(d => c + d).filter(p => p > 0 && p <= total());
  filled.filter(p => !want.includes(p)).forEach(p => { if (book.children[p - 1]) book.children[p - 1].innerHTML = ""; });
  want.forEach(p => book.children[p - 1].innerHTML = slideHtml(p)); filled = want;
  const live = new Set();
  book.querySelectorAll(".leaf").forEach(async l => {
    const k = l.dataset.key; if (!have.has(k)) return; live.add(k);
    if (!urls.has(k)) urls.set(k, store.getPage(k).then(b => b && URL.createObjectURL(b)).catch(() => null));
    const u = await urls.get(k); if (!u || !l.isConnected) return;
    const im = new Image(); im.alt = `Page ${k.slice(1)}`; im.src = u; l.prepend(im);
  });
  for (const [k, u] of urls) if (!live.has(k)) { urls.delete(k); u.then(x => x && URL.revokeObjectURL(x)); }
  cover();
};
const forget = () => { for (const [k, u] of urls) { urls.delete(k); u.then(x => x && URL.revokeObjectURL(x)); } };
const bars = () => {
  const m = mean(), d = side(), press = (id, k, v) => [...$(id).children].forEach(b => b.setAttribute("aria-pressed", b.dataset[k] === v));
  press("which", "b", S.book); press("side", "d", d); press("seg", "s", String(s(S.at)));
  const x = session?.x, inX = x && S.at >= st[x.n] && S.at <= en[x.n], q = session?.rev ? dueNow() : [], inQ = q.includes(S.at);
  $("reciting").hidden = !inX && !inQ; $("rBad").hidden = !inQ; $("rDone").textContent = inQ ? "I remember" : "Recited";
  $("rText").textContent = inX ? `${names[x.n]}${m ? "" : `, page ${S.at - st[x.n] + 1} of ${en[x.n] - st[x.n] + 1}`}` : inQ ? `${plural(q.length, "page")} to repeat` : "";
  $("side").hidden = !m; $("seg").hidden = m || fitting || inQ; $("hide").hidden = m; $("fitB").hidden = m || !covered; $("fit").hidden = m || !fitting;
  $("hide").textContent = covered ? "Show" : "Cover"; $("hide").setAttribute("aria-pressed", covered); $("fitB").textContent = fitting ? "Done" : "Fit";
  $("match").hidden = !m; $("match").textContent = S.links[S.at] === S.mat ? `Matches ${S.at}` : `Match to ${S.at}`;
  $("photo").hidden = m && d === "b"; $("photo").textContent = have.has((m ? d : "h") + cur()) ? "Replace" : "Add";
  $("surahSel").value = surahOf(S.at); $("juzSel").value = juzOf(S.at) - 1; $("pageNo").max = total(); if (document.activeElement !== $("pageNo")) $("pageNo").value = cur();
  $("which").hidden = $("jump").hidden = quran; $("qTop").hidden = $("qRead").hidden = !quran;
  if (quran) {
    $("match").hidden = $("photo").hidden = true; const c = S.rd.done[cur()], n = S.rd.log[day()] || 0;
    if (document.activeElement !== $("qNo")) $("qNo").value = cur(); $("qNo").max = total();
    $("qStat").textContent = `${n} of ${S.rd.goal} read today`; $("qRead").textContent = c ? "✓ Read" : "Mark as read"; $("qRead").setAttribute("aria-pressed", !!c); $("qRead").classList.toggle("main", !c);
  }
  $("next").disabled = cur() === total(); $("prev").disabled = cur() === 1;
};
const land = p => { if (quran) S.rd.at = p; else if (mean()) S.mat = p; else S.at = p; opened.clear(); save(); fill(); bars(); };
const goTo = (p, smooth) => {
  p = Math.min(total(), Math.max(1, Math.round(p)));
  const kind = `${mean()}${quran}${total()}`; if (built !== kind) { built = kind; filled = []; book.innerHTML = '<div class="slide"></div>'.repeat(total()); }
  if (!smooth) land(p);
  book.scrollTo({ left: -(p - 1) * book.clientWidth, behavior: smooth && !matchMedia("(prefers-reduced-motion:reduce)").matches ? "smooth" : "instant" });
};
/* jump in both books together, so the match button keeps meaning "this page" */
const jump = p => { S.at = p; goTo(mean() ? toMean(p) : p); };
let settling = false;
book.onscroll = () => { if (!book.clientWidth || settling) return; const p = Math.round(-book.scrollLeft / book.clientWidth) + 1; if (p !== cur() && p > 0 && p <= total()) land(p); };
let bw = 0; const ro = new ResizeObserver(() => { const w = book.clientWidth; if (w && w !== bw) { bw = w; settling = true; goTo(cur()); requestAnimationFrame(() => settling = false); } }); ro.observe(book);
book.onclick = e => { const l = e.target.dataset.l; if (l == null || fitting) return; opened.has(+l) ? opened.delete(+l) : opened.add(+l); e.target.classList.toggle("open"); };
book.onkeydown = e => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); goTo(cur() + (e.key === "ArrowLeft" ? 1 : -1), true); } };
$("next").onclick = () => goTo(cur() + 1, true); $("prev").onclick = () => goTo(cur() - 1, true);
$("hide").onclick = () => { covered = !covered; fitting = false; opened.clear(); cover(); bars(); };
$("fitB").onclick = () => { fitting = !fitting; $("fT").value = S.cov.t; $("fB").value = S.cov.b; $("fX").value = S.cov.x; bars(); cover(); };
for (const [i, k] of [["fT", "t"], ["fB", "b"], ["fX", "x"]]) { $(i).oninput = e => { S.cov[k] = +e.target.value; cover(); }; $(i).onchange = save; }
$("which").onclick = e => { const b = e.target.closest("button")?.dataset.b; if (!b || b === S.book) return; S.book = b; goTo(b === "mean" ? toMean(S.at) : S.at); };
$("side").onclick = e => { const d = e.target.closest("button")?.dataset.d; if (d) { if (quran) S.rd.side = d; else S.side = d; save(); fill(); bars(); } };
$("match").onclick = () => { S.links[S.at] = S.mat; save(); bars(); say(`Memorization page ${S.at} now opens translation page ${S.mat}`); };
$("photo").onclick = () => mean() ? openImport({ book: "m", page: S.mat, side: side() }, refresh) : openImport({ page: S.at }, refresh);
$("seg").onclick = e => { const b = e.target.closest("button"); if (b) setS(S.at, +b.dataset.s); };
$("surahSel").onchange = e => jump(st[e.target.value]); $("juzSel").onchange = e => jump(jz[e.target.value]);
$("pageNo").onchange = e => { const v = +e.target.value; e.target.blur(); goTo(v || cur()); };

$("qNo").onchange = e => { const v = +e.target.value; e.target.blur(); goTo(v || cur()); };
$("qRead").onclick = () => {
  const p = cur(), d = S.rd.done[p];
  if (d) { delete S.rd.done[p]; if (S.rd.log[d] > 1) S.rd.log[d]--; else delete S.rd.log[d]; save(); bars(); return; }
  S.rd.done[p] = day(); S.rd.log[day()] = (S.rd.log[day()] || 0) + 1; save(); bars();
  const n = S.rd.log[day()]; say(!nextRead() ? "You have read the whole Quran, alhamdulillah" : n === S.rd.goal ? "Today's reading is done" : `Page ${p} read`);
  if (p < total()) goTo(p + 1, true);
};

/* ---------- progress ---------- */
const surahs = () => { const q = $("find").value.toLowerCase().replace(/[^a-z0-9]/g, ""); $("surahs").innerHTML = names.map((n, i) => { if (q && !n.toLowerCase().replace(/[^a-z]/g, "").includes(q) && q !== String(i + 1)) return ""; const c = cnt(st[i], en[i]); return `<button class="s" data-o="${st[i]}"><span>${i + 1}</span><span>${n}<small>${c[0]} of ${plural(c[2], "page")}</small></span><span class="bar">${bar(c)}</span></button>`; }).join("") || "<p>No surah with that name.</p>"; };
const progress = () => {
  const c = cnt(1, N); $("pct").textContent = (c[0] / N * 100).toFixed(1) + "%"; $("sum").textContent = `${c[0]} of ${N} pages memorized, ${c[1]} being learned`; $("all").innerHTML = bar(c);
  $("juz").innerHTML = jz.map((a, i) => { const c = cnt(a, juzEnd(i)); return `<button data-o="${a}" class="${c[0] === c[2] ? "full" : ""}" aria-label="Juz ${i + 1}, ${c[0]} of ${c[2]} pages">${i + 1}<span class="bar">${bar(c)}</span></button>`; }).join(""); surahs();
};
$("find").oninput = surahs; for (const i of ["juz", "surahs"]) $(i).onclick = e => { const b = e.target.closest("[data-o]"); if (b) open(+b.dataset.o); };

/* ---------- tajweed ---------- */
const plain = t => t.toLowerCase().replace(/[\u064b-\u0652\u0670]/g, "").replace(/[أإآ]/g, "ا");
const esc = t => t.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const OWN = "Other notes", secOf = g => g[3] || "rules";
const openG = new Set([groups[0][0]]); let sec = "rules", letter = "";
/* own rules in the same shape as the built-in ones: [id, name, arabic, letters, text, examples, own id] */
const mineOf = title => S.mine.filter(m => (groups.some(g => g[0] === m.g) ? m.g : OWN) === title).map(m => ["u" + m.id, esc(m.name), "", esc(m.letters), esc(m.text), m.ex ? [[esc(m.ex), ""]] : [], m.id, m.pics]);
const ruleHtml = ([id, name, ar, letters, text, ex, own, pics]) => `<div class="rule"><h3>${name}${own ? '<span class="mine">Mine</span>' : ""}</h3>${ar ? `<div class="ar name" lang="ar">${ar}</div>` : ""}${letters ? `<div class="let ${/[\u0600-\u06ff]/.test(letters) ? "ar" : ""}">${letters}</div>` : ""}${text ? `<p>${text}</p>` : ""}${ex.length ? `<ul>${ex.map(([a, note]) => `<li><span class="ar" lang="ar">${a}</span>${note ? `<small>${note}</small>` : ""}</li>`).join("")}</ul>` : ""}${pics?.length ? `<div class="pics ${pics.length === 1 ? "one" : ""}">${pics.map(p => `<button class="pic" data-pic="${p}" data-of="${own}" aria-label="Open picture"><img data-n="${p}" alt=""></button>`).join("")}</div>` : ""}<div class="row"><button data-t="${id}" aria-pressed="${!!S.taj[id]}" class="${S.taj[id] ? "main" : ""}">${S.taj[id] ? "✓ Learned" : "Mark as learned"}</button>${own ? `<button data-edit="${own}">Edit</button><button data-del="${own}">Delete</button>` : ""}</div></div>`;
const tajweed = () => {
  const q = plain($("tFind").value.trim()), one = q.length === 1 && /[\u0621-\u064a]/.test(q);
  const all = [...groups, [OWN, "Rules of yours that fit nowhere else.", [], "mine"]].map(g => ({ title: g[0], about: g[1], sec: secOf(g), own: mineOf(g[0]), list: [...g[2], ...mineOf(g[0])] }));
  const part = q ? all.flatMap(g => g.list) : all.filter(g => sec === "mine" || g.sec === sec).flatMap(g => sec === "mine" ? g.own : g.list), n = part.filter(r => S.taj[r[0]]).length;
  $("tSum").textContent = q ? "Searching all sections" : part.length ? `${n} of ${part.length} learned in this section` : "No rules of your own yet"; $("tBar").innerHTML = part.length ? bar([n, 0, part.length]) : ""; $("tBar").hidden = !!q;
  [...$("tSec").children].forEach(b => b.setAttribute("aria-pressed", !q && b.dataset.s === sec));
  $("tMine").hidden = !!q || sec !== "mine"; $("tLetter").hidden = !!q || (sec !== "makharij" && sec !== "sifat");
  $("tList").innerHTML = all.map(({ title, about, sec: gs, own, list }) => {
    const base = q ? list : sec === "mine" ? own : gs === sec ? list : [];
    const show = q ? base.filter(r => one ? plain(r[3]).split(/[ ·,،]+/).includes(q) : plain([title, ...r.slice(1, 5)].join(" ")).includes(q)) : base;
    if (!show.length) return "";
    return `<details data-g="${title}" ${q || sec === "mine" || openG.has(title) ? "open" : ""}><summary><span>${title}</span><small>${show.filter(r => S.taj[r[0]]).length} of ${show.length}</small></summary><p class="soft">${about}</p>${show.map(ruleHtml).join("")}</details>`;
  }).join("") || (q ? `<p style="padding:14px 0">No rule found.</p>` : "");
  drawLetter(); showPics($("tList"));
};
/* letter lookup, worked out from the makharij and sifat lists */
const drawLetter = () => {
  $("tKeys").innerHTML = [..."ءبتثجحخدذرزسشصضطظعغفقكلمنهوي"].map(l => `<button data-l="${l}" aria-pressed="${l === letter}">${l}</button>`).join("");
  if (!letter) { $("tCard").innerHTML = ""; return; }
  const has = r => r[3].split(" ").includes(letter), of = k => groups.filter(g => g[3] === k).flatMap(g => g[2].filter(has).map(r => [g[0], r]));
  const place = of("makharij").find(([, r]) => r[0] !== "m-jawf" && r[0] !== "m-nose");
  $("tCard").innerHTML = `<div class="rule"><div class="ar let" lang="ar" style="font-size:calc(40px*var(--z));line-height:1.3">${letter}</div><p><b>Place:</b> ${place[0]}. ${place[1][1]}.</p>${place[1][4] ? `<p>${place[1][4]}</p>` : ""}${"وي".includes(letter) ? "<p>As a madd letter, it comes from the empty space of the mouth and throat.</p>" : ""}${"نم".includes(letter) ? "<p>Its nasal sound comes from the nose.</p>" : ""}<p><b>Qualities:</b></p><div class="chips">${of("sifat").map(([, r]) => `<span>${r[1]}</span>`).join("")}</div></div>`;
};
$("tKeys").onclick = e => { const l = e.target.closest("button")?.dataset.l; if (l) { letter = l === letter ? "" : l; drawLetter(); } };
$("tSec").onclick = e => { const s = e.target.closest("button")?.dataset.s; if (s) { sec = s; $("tFind").value = ""; tajweed(); } };

/* pictures of notes */
const noteUrl = new Map();
const showPics = async box => { for (const im of box.querySelectorAll("img[data-n]")) { const n = im.dataset.n; if (!noteUrl.has(n)) { const b = await store.getPage("n" + n).catch(() => null); if (b) noteUrl.set(n, URL.createObjectURL(b)); } if (noteUrl.has(n)) im.src = noteUrl.get(n); else im.alt = "Picture missing"; } };
let nextPic = 0;
const keepPic = async blob => { nextPic = Math.max(nextPic, 0, ...nums("n"), ...S.mine.flatMap(m => m.pics)) + 1; const n = nextPic; await store.putPage("n" + n, blob); have.add("n" + n); return n; };
const readPics = async files => { const out = []; let bad = 0; for (const f of files) { try { out.push({ blob: await shrink(f), name: f.name }); } catch { bad++; } } return { out, bad }; };
const picError = e => say(e.name === "QuotaExceededError" ? "Your phone is out of space" : "The picture could not be saved");
let view1 = null;
const drawView = () => { const { m, i } = view1; $("wName").textContent = m.name + (m.pics.length > 1 ? `, ${i + 1} of ${m.pics.length}` : ""); $("wImg").dataset.n = m.pics[i]; $("wImg").alt = m.name; $("viewer").classList.remove("zoomed"); $("wZoom").textContent = "Zoom in"; $("wPrev").hidden = $("wNext").hidden = m.pics.length < 2; $("wPrev").disabled = !i; $("wNext").disabled = i === m.pics.length - 1; showPics($("wBox")); };
const zoom = () => { const z = $("viewer").classList.toggle("zoomed"); $("wZoom").textContent = z ? "Zoom out" : "Zoom in"; };
$("wZoom").onclick = $("wImg").onclick = zoom;
$("wPrev").onclick = () => { view1.i--; drawView(); }; $("wNext").onclick = () => { view1.i++; drawView(); };
$("wClose").onclick = () => $("viewer").hidden = true;
$("mPics").onclick = () => $("mFiles").click();
$("mFiles").onchange = async e => {
  const files = [...e.target.files]; e.target.value = ""; if (!files.length) return; say(`Saving ${plural(files.length, "picture")}…`);
  const { out, bad } = await readPics(files), made = [];
  try { for (const x of out) { const pic = await keepPic(x.blob), id = newId(); S.mine = [...S.mine, { id, g: OWN, name: `Note ${id}`, letters: "", text: "", ex: "", pics: [pic] }]; made.push(id); } } catch (err) { save(); tajweed(); return picError(err); }
  save(); tajweed(); $("mForm").hidden = $("mBulk").hidden = true;
  say(bad ? `${made.length} added, ${bad} could not be opened` : `${plural(made.length, "picture")} added. Tap Edit to name ${made.length === 1 ? "it" : "them"}.`);
};
let formPics = [];
const drawFormPics = () => { $("mShow").innerHTML = formPics.map((p, i) => `<span><span class="pic"><img ${p.n ? `data-n="${p.n}"` : `src="${p.url}"`} alt=""></span><button class="no" data-i="${i}" aria-label="Remove picture">×</button></span>`).join(""); showPics($("mShow")); };
$("mPick").onclick = () => $("mFile").click();
$("mFile").onchange = async e => { const files = [...e.target.files]; e.target.value = ""; const { out, bad } = await readPics(files); formPics.push(...out.map(x => ({ blob: x.blob, url: URL.createObjectURL(x.blob) }))); drawFormPics(); if (bad) say(`${plural(bad, "picture")} could not be opened`); };
$("mShow").onclick = e => { const i = e.target.closest("button")?.dataset.i; if (i) { formPics.splice(+i, 1); drawFormPics(); } };

/* own rules: typed one by one, or pasted and sorted */
const guessGroup = t => { const g = guess.find(([re]) => re.test(t))?.[1]; if (g == null) return OWN; if (typeof g === "number") return groups[g][0];
  const l = groups.filter(x => x[3] === g), score = x => plain(x[0] + " " + x[2].map(r => r[1] + " " + r[2]).join(" ")).split(/[^a-z\u0621-\u064a]+/).filter(w => w.length > 3 && plain(t).split(/[^a-z\u0621-\u064a]+/).includes(w)).length; return l.reduce((a, b) => score(b) > score(a) ? b : a)[0]; };
/* the name says most, so the explanation is used only when the name gives no clue */
const place = (name, rest) => { const g = guessGroup(name); return g !== OWN ? g : guessGroup(name + "\n" + rest); };
$("mGroup").innerHTML = [["rules", "Rules"], ["makharij", "Makharij"], ["sifat", "Sifat"]].map(([k, n]) => `<optgroup label="${n}">${groups.filter(g => secOf(g) === k).map(g => `<option>${g[0]}</option>`).join("")}</optgroup>`).join("") + `<option>${OWN}</option>`;
let editing = 0, chose = false;
const form = m => { editing = m?.id || 0; chose = !!m && m.g !== OWN; for (const [i, k] of [["mName", "name"], ["mLet", "letters"], ["mText", "text"], ["mEx", "ex"]]) $(i).value = m?.[k] || ""; $("mGroup").value = groups.some(g => g[0] === m?.g) ? m.g : OWN; formPics = (m?.pics || []).map(n => ({ n })); drawFormPics(); $("mForm").hidden = false; $("mBulk").hidden = true; $("mName").focus(); $("mForm").scrollIntoView({ block: "nearest" }); };
const newId = () => Math.max(0, ...S.mine.map(m => m.id)) + 1;
$("mAdd").onclick = () => form(); $("mNo").onclick = () => $("mForm").hidden = true;
$("mGroup").onchange = () => chose = true;
$("mName").oninput = $("mText").oninput = () => { if (!chose) $("mGroup").value = place($("mName").value, $("mText").value); };
$("mYes").onclick = async () => {
  const m = { id: editing || newId(), g: $("mGroup").value, name: $("mName").value.trim(), letters: $("mLet").value.trim(), text: $("mText").value.trim(), ex: $("mEx").value.trim() };
  if (!m.name) return say("Give the rule a name");
  $("mYes").disabled = true;
  try { m.pics = []; for (const p of formPics) m.pics.push(p.n || await keepPic(p.blob)); } catch (err) { return picError(err); } finally { $("mYes").disabled = false; }
  S.mine = editing ? S.mine.map(x => x.id === editing ? m : x) : [...S.mine, m]; save(); $("mForm").hidden = true; tajweed(); say(`Saved under ${m.g}`);
};
const parse = t => t.replace(/\r/g, "").split(/\n[ \t]*\n+/).map(b => b.split("\n").map(l => l.trim()).filter(Boolean)).filter(b => b.length).map(b => {
  const m = { name: b[0].replace(/^[-*•\d.)\s]+(?=\S)/, "").slice(0, 120), letters: "", text: "", ex: "" }, rest = [];
  for (const l of b.slice(1)) { const ar = /[\u0600-\u06ff]/.test(l) && !/[a-z]/i.test(l), single = ar && l.split(/[\s,،·-]+/).filter(Boolean).every(w => plain(w).length === 1); if (single && !m.letters) m.letters = l.slice(0, 200); else if (ar && !m.ex) m.ex = l.slice(0, 200); else rest.push(l); }
  m.text = rest.join("\n").slice(0, 2000); m.g = place(m.name, rest.join("\n")); return m;
}).filter(m => m.name);
$("mPaste").onclick = () => { $("mBulk").hidden = false; $("mForm").hidden = true; $("mAll").focus(); }; $("mAllNo").onclick = () => $("mBulk").hidden = true;
$("mAll").oninput = () => { const n = parse($("mAll").value).length; $("mCount").textContent = n ? `${plural(n, "rule")} found` : ""; };
$("mAllYes").onclick = () => { const l = parse($("mAll").value); if (!l.length) return say("Type or paste your rules first"); let id = newId(); S.mine = [...S.mine, ...l.map(m => ({ id: id++, ...m, pics: [] }))]; save(); $("mAll").value = $("mCount").textContent = ""; $("mBulk").hidden = true; tajweed(); say(`${plural(l.length, "rule")} added. Check where each one was placed.`); };
$("tFind").oninput = tajweed;
$("tList").addEventListener("toggle", e => { if ($("tFind").value.trim()) return; if (sec === "mine") return; const g = e.target.dataset.g; e.target.open ? openG.add(g) : openG.delete(g); }, true);
$("tList").onclick = e => {
  const d = e.target.closest("button")?.dataset, id = d?.t;
  if (d?.pic) { const m = S.mine.find(x => x.id === +d.of); view1 = { m, i: m.pics.indexOf(+d.pic) }; drawView(); $("viewer").hidden = false; $("wClose").focus(); return; }
  if (d?.edit) { sec = "mine"; $("tFind").value = ""; tajweed(); return form(S.mine.find(m => m.id === +d.edit)); }
  if (d?.del) { const old = S.mine, m = old.find(x => x.id === +d.del); S.mine = old.filter(x => x !== m); save(); tajweed(); return say(`${m.name} deleted`, () => { S.mine = old; save(); tajweed(); $("toast").hidden = true; }); }
  if (!id) return; if (S.taj[id]) delete S.taj[id]; else S.taj[id] = 1; save(); tajweed(); };

/* ---------- pages and backup ---------- */
const spans = a => { const o = []; for (const n of a) { const l = o.at(-1); if (l && l[1] === n - 1) l[1] = n; else o.push([n, n]); } return o.map(([x, y]) => x === y ? x : `${x} to ${y}`).join(", "); };
const nums = c => [...have].filter(k => k[0] === c).map(k => +k.slice(1)).sort((a, b) => a - b);
const pages = async () => {
  const h = nums("h"), e = nums("e"), a = nums("a");
  $("install").hidden = navigator.standalone === true || matchMedia("(display-mode:standalone)").matches;
  $("hCount").textContent = `${h.length} of ${N} pages added`; $("mCount").textContent = e.length || a.length ? `English: ${e.length ? spans(e) : "none"}. Arabic: ${a.length ? spans(a) : "none"}.` : "No pages added yet";
  $("hJuz").innerHTML = jz.map((x, i) => { const t = juzEnd(i) - x + 1, n = h.filter(p => p >= x && p <= juzEnd(i)).length; return `<button data-j="${i}" class="${n === t ? "full" : ""}" aria-label="Juz ${i + 1}, ${n} of ${t} pages added">${i + 1}<span class="bar"><i style="width:${n / t * 100}%"></i></span></button>`; }).join("");
  $("bLast").textContent = S.backup ? `Last backup made: ${new Date(S.backup + "T12:00").toLocaleDateString()}` : "No backup made yet";
  const u = await navigator.storage?.estimate?.().catch(() => null); $("space").textContent = u ? `Using about ${Math.max(1, Math.round(u.usage / 1e6))} MB on this device` : "";
};
const refresh = async () => { have = new Set(await store.pageKeys()); forget(); if (!$("v-read").hidden) fill(); bars(); pages(); navigator.storage?.persist?.().catch(() => {}); };
$("addM").onclick = () => openImport({ book: "m", page: Math.min(NM, Math.max(0, ...nums("e"), ...nums("a")) + 1) }, refresh);
$("add").onclick = () => openImport({ page: S.at }, refresh);
$("hJuz").onclick = e => { const b = e.target.closest("button"); if (!b) return; const i = +b.dataset.j, m = []; for (let p = jz[i]; p <= juzEnd(i); p++) if (!have.has("h" + p)) m.push(p); $("hMiss").textContent = m.length ? `Juz ${i + 1} still needs: ${spans(m)}` : `Juz ${i + 1} is complete.`; };
$("rGo").onclick = async () => {
  const a = +$("rFrom").value, b = +$("rTo").value, ks = [...have].filter(k => $("rBook").value.includes(k[0]) && +k.slice(1) >= a && +k.slice(1) <= b);
  if (!a || !b || !ks.length) return say("No saved pages in that range");
  if (await ask(`Remove ${plural(ks.length, "page image")}? This cannot be undone.`)) { await store.delPages(ks); await refresh(); say(`${plural(ks.length, "page image")} removed`); }
};
let backup;
const prepare = async all => {
  $("bInfo").textContent = "Preparing…"; $("bSave").hidden = true;
  try { const b = await store.makeBackup(S, all); backup = new File([b], `my-quran-${day()}${all ? "" : "-progress"}.quranbackup`, { type: "application/octet-stream" }); $("bSave").hidden = false; $("bInfo").textContent = `Ready, ${b.size > 1e6 ? Math.round(b.size / 1e6) + " MB" : "under 1 MB"}. Now tap Save backup file.`; }
  catch (e) { $("bInfo").textContent = "The backup could not be made. " + e.message; }
};
$("bAll").onclick = () => prepare(true); $("bSmall").onclick = () => prepare(false);
$("bSave").onclick = async () => {
  try {
    if (navigator.canShare?.({ files: [backup] })) await navigator.share({ files: [backup] });
    else { const a = document.createElement("a"), u = URL.createObjectURL(backup); a.href = u; a.download = backup.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
    S.backup = day(); save(); pages(); $("bInfo").textContent = "Check that the file is in Files before you rely on it.";
  } catch (e) { $("bInfo").textContent = e.name === "AbortError" ? "Not saved. Tap Save backup file to try again." : "The file could not be saved. " + e.message; }
};
$("bLoad").onclick = () => $("bFile").click();
$("bFile").onchange = async e => {
  const f = e.target.files[0]; e.target.value = ""; if (!f) return;
  try {
    const b = await store.readBackup(f);
    if (!await ask(`Restore this backup? It replaces your current progress${b.pages.length ? ` and adds ${plural(b.pages.length, "page image")}` : ""}.`)) return;
    await store.restorePages(f, b.pages, (i, n) => $("bInfo").textContent = `Restoring ${i} of ${n}. Keep the app open.`);
    session = null; S = clean(b.state); built = ""; noteUrl.forEach(u => URL.revokeObjectURL(u)); noteUrl.clear(); save(); await refresh(); draw(); $("bInfo").textContent = "Backup restored.";
  } catch (x) { $("bInfo").textContent = x.message; }
};

/* ---------- colour ---------- */
const paint = () => {
  const el = document.documentElement, root = el.dataset, now = COLORS.find(c => c[0] === S.color), L = S.look, pick = k => OPTS[k].find(v => v[0] === L[k]);
  root.color = now[0]; root.mode = now[4] ? "dark" : "light"; root.shape = L.shape; root.page = L.page;
  const set = (k, v) => v ? el.style.setProperty(k, v) : el.style.removeProperty(k), a = pick("accent");
  set("--font", `${pick("font")[2]},system-ui,sans-serif`); set("--z", pick("size")[2]);
  set("--teal", now[4] ? a[2] : a[3]); set("--pop", a[2]); set("--onpop", a[2] && "#0b1420");
  const opts = (id, k, f) => $(id).innerHTML = OPTS[k].map(v => `<button data-l="${k}" data-k="${v[0]}" aria-pressed="${v[0] === L[k]}" ${f(v)}</button>`).join("");
  $("colors").innerHTML = [["Dark", 1], ["Light", 0]].map(([title, d]) => `<p class="soft">${title}</p><div class="colors">${COLORS.filter(c => c[4] === d).map(([k, n, bg, accent]) => `<button data-c="${k}" aria-pressed="${k === S.color}"><i style="background:linear-gradient(135deg,${bg} 62%,${accent} 62%)"></i>${n}</button>`).join("")}</div>`).join("");
  opts("oFont", "font", v => `style="font-family:${v[2]}">${v[1]}<small>Page 12</small>`);
  opts("oSize", "size", v => `style="font-size:${16 * v[2]}px">${v[1]}`);
  opts("oAccent", "accent", v => `><i style="background:${v[2] ? (now[4] ? v[2] : v[3]) : now[3]}"></i>${v[1]}`);
  opts("oShape", "shape", v => `>${v[1]}`); opts("oPage", "page", v => `><i class="${v[0]}"></i>${v[1]}`);
  $("awakeS").textContent = L.awake ? "On" : "Off";
};
$("v-look").addEventListener("click", e => { const d = e.target.closest("button[data-l]")?.dataset; if (d) { S.look[d.l] = d.k; save(); paint(); } });
$("lookReset").onclick = async () => { if (await ask("Go back to the original font, size and colours?")) { S.look = { ...LOOK0 }; S.color = "night"; save(); paint(); keepAwake(); } };
/* the phone lets go of this whenever the app is left, so ask again on return */
let lock = null;
const keepAwake = async () => {
  const want = S.look.awake && !document.hidden && !$("v-read").hidden;
  try { if (want && (!lock || lock.released)) lock = await navigator.wakeLock?.request("screen"); else if (!want && lock) { await lock.release(); lock = null; } } catch { lock = null; }
};
$("awake").onclick = () => { if (!("wakeLock" in navigator)) return say("This phone does not support it"); S.look.awake = !S.look.awake; save(); paint(); };
document.addEventListener("visibilitychange", () => keepAwake());
$("colors").onclick = e => { const b = e.target.closest("button"); if (b) { S.color = b.dataset.c; save(); paint(); } };

/* ---------- moving around ---------- */
const draw = () => { paint(); today(); daily(); tajweed(); progress(); bars(); pages(); };
const views = ["today", "read", "quran", "tajweed", "more", "progress", "pages", "look"];
const show = v => {
  session = null; const page = v === "quran" ? "read" : v; quran = v === "quran"; for (const x of views) if (x !== "quran") $("v-" + x).hidden = x !== page;
  const tab = ["progress", "pages", "look"].includes(v) ? "more" : v;
  [...$("nav").children].forEach(b => b.dataset.v === tab ? b.setAttribute("aria-current", "page") : b.removeAttribute("aria-current"));
  if (page === "read") goTo(cur()); else { $("v-" + v).scrollTop = 0; if (v === "today") today(); }
  keepAwake();
  if (v === "more") { $("revS").textContent = S.norev ? "Off" : "On"; $("mProg").textContent = `${cnt(1, N)[0]} of ${N} pages memorized`; $("mPages").textContent = `${plural([...have].filter(k => k[0] !== "n").length, "page image")} saved`; }
};
const open = p => { S.at = p; S.book = "hifz"; show("read"); };
$("revT").onclick = () => { S.norev = !S.norev; save(); $("revS").textContent = S.norev ? "Off" : "On"; };
document.addEventListener("click", e => { const b = e.target.closest("[data-v]"); if (b) show(b.dataset.v); });
let last = day(); document.addEventListener("visibilitychange", () => { if (!document.hidden && day() !== last) { last = day(); draw(); } });

const surahOpts = names.map((n, i) => `<option value="${i}">${i + 1}. ${n}</option>`).join(""), juzOpts = jz.map((_, i) => `<option value="${i}">Juz ${i + 1}</option>`).join("");
$("surahSel").innerHTML = $("pSurah").innerHTML = surahOpts; $("juzSel").innerHTML = $("pJuz").innerHTML = juzOpts;
draw(); show("today");
/* pictures whose rule was deleted earlier */
{ const used = new Set(S.mine.flatMap(m => m.pics.map(p => "n" + p))), old = [...have].filter(k => k[0] === "n" && !used.has(k)); if (old.length) store.delPages(old).then(() => old.forEach(k => have.delete(k))).catch(() => {}); }
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
