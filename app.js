/* Staatsspitze – App-Logik (Vanilla JS, keine Abhängigkeiten)
   Aufbau wie die Schwester-App „POTUS Study Guide“. */
'use strict';

const APP_VERSION = '2.0.0';
const STORE_KEY = 'staatsspitze.v1';

/* ═════════ Daten aufbereiten ═════════ */
const P = {};
for (const [id, a] of Object.entries(PEOPLE)) {
  P[id] = { id, first: a[0], last: a[1], full: a[0] + ' ' + a[1], born: a[2], place: a[3], region: a[4], alias: a[5] || [] };
}
const SEC = Object.fromEntries(SECTIONS.map((s, i) => [s.id, { ...s, idx: i }]));
const TERMS = TERMS_RAW.map(r => ({ id: r[0], series: r[1], n: r[2], pid: r[3], from: r[4], to: r[5], party: r[6], title: r[7], sec: r[8], facts: r[9] }));
TERMS.forEach(t => { t.epoch = SEC[t.sec].epoch; t.p = P[t.pid]; });
TERMS.sort((a, b) => SEC[a.sec].idx - SEC[b.sec].idx || a.series.localeCompare(b.series) || a.n - b.n);
const T = Object.fromEntries(TERMS.map(t => [t.id, t]));
const N = TERMS.length;
const bySeries = {};
TERMS.forEach(t => { (bySeries[t.series] = bySeries[t.series] || []).push(t); });
Object.values(bySeries).forEach(a => a.sort((x, y) => x.n - y.n));

const TOPICS = { n2n: 'Nummer → Name', name2n: 'Name → Nummer', fact: 'Fakten', succ: 'Nachfolger', year: 'Jahreszahlen', party: 'Parteien', office: 'Amt & Staat' };
const SRC_LABEL = { ...TOPICS, card: 'Karteikarten', order: 'Ordnen', mara: 'Eintippen' };

/* ═════════ Hilfen ═════════ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const D = s => { const [y, m, d] = s.split('-').map(Number); return Date.UTC(y, m - 1, d); };
const todayUTC = () => { const n = new Date(); return Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()); };
const toMs = t => t.to ? D(t.to) : todayUTC();
const days = t => Math.max(1, Math.round((toMs(t) - D(t.from)) / 864e5));
const yr = s => +s.slice(0, 4);
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const fmtShort = s => { const [y, m, d] = s.split('-'); return `${d}.${m}.${y}`; };
const years = t => t.to ? (yr(t.from) === yr(t.to) ? `${yr(t.from)}` : `${yr(t.from)}–${yr(t.to)}`) : `seit ${yr(t.from)}`;
const ageAt = (born, at) => { const b = new Date(D(born)), a = new Date(D(at)); let y = a.getUTCFullYear() - b.getUTCFullYear(); if (a.getUTCMonth() < b.getUTCMonth() || (a.getUTCMonth() === b.getUTCMonth() && a.getUTCDate() < b.getUTCDate())) y--; return y; };
const fmtDur = d => d < 60 ? `${d} ${d === 1 ? 'Tag' : 'Tage'}` : d < 730 ? `${Math.round(d / 30.44)} Monate` : `${(d / 365.25).toFixed(1).replace('.', ',')} Jahre`;
const pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const dayKey = (ms = todayUTC()) => new Date(ms).toISOString().slice(0, 10);
const multiInSeries = t => bySeries[t.series].filter(x => x.pid === t.pid).length > 1;
const nameY = t => multiInSeries(t) ? `${t.p.full} (${years(t)})` : t.p.full;
const numLabel = t => `${SERIES[t.series].label} Nr. ${t.n}`;
const shortNo = t => `${SERIES[t.series].short} ${t.n}`;
const partyTag = k => { const p = PARTIES[k]; return `<span class="tag" style="background:${p.color};color:${p.ink}">${esc(p.name)}</span>`; };
const fmtTime = ms => { const s = Math.floor(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

/* ═════════ Speicher ═════════ */
const DEFAULT = () => ({
  v: 1, cards: {}, err: {}, topic: {}, total: 0, right: 0,
  quiz: { q: 0, r: 0, rounds: 0, perfect: 0, best: 0 },
  order: { rounds: 0, perfect: 0 },
  mara: { runs: 0, best: {}, cleanAvg: null, chain: 0, chainBest: {} },
  single: 0,
  streak: { last: null, days: 0, best: 0 },
  set: { sections: SECTIONS.map(s => s.id), weak: false, dir: 'n2n', topics: ['n2n', 'name2n', 'fact', 'succ', 'year'], orderK: 5, maraMode: 'run', suggest: true }
});
function merge(base, o) {
  for (const k in o) {
    if (o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) && base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) base[k] = merge(base[k], o[k]);
    else base[k] = o[k];
  }
  return base;
}
function load() { try { const raw = localStorage.getItem(STORE_KEY); return raw ? merge(DEFAULT(), JSON.parse(raw)) : DEFAULT(); } catch (e) { return DEFAULT(); } }
let S = load();
function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(S)); } catch (e) { toast('Speichern nicht möglich'); } }

const card = id => S.cards[id] || (S.cards[id] = { l: 0, r: 0, w: 0, s: 0 });
const lvl = id => (S.cards[id] && S.cards[id].l) || 0;

function touchDay() {
  const k = dayKey();
  if (S.streak.last === k) return;
  S.streak.days = S.streak.last === dayKey(todayUTC() - 864e5) ? S.streak.days + 1 : 1;
  S.streak.last = k;
  S.streak.best = Math.max(S.streak.best, S.streak.days);
}
function streakNow() {
  if (!S.streak.last) return 0;
  return (S.streak.last === dayKey() || S.streak.last === dayKey(todayUTC() - 864e5)) ? S.streak.days : 0;
}
/* Antwort verbuchen: Level (Leitner 0–5), Fehler, Themen, Serie */
function record(id, ok, src, confId) {
  const c = card(id);
  c.s++;
  if (ok) { c.r++; c.l = Math.min(5, c.l + 1); S.right++; }
  else {
    c.w++; c.l = Math.max(0, c.l - 2);
    const e = S.err[id] || (S.err[id] = { n: 0, t: {}, c: {} });
    e.n++; e.t[src] = (e.t[src] || 0) + 1;
    if (confId && confId !== id) e.c[confId] = (e.c[confId] || 0) + 1;
  }
  S.total++;
  if (TOPICS[src]) { const t = S.topic[src] || (S.topic[src] = { n: 0, w: 0 }); t.n++; if (!ok) t.w++; }
  touchDay();
  save();
}

/* ═════════ Auswahl / Pools ═════════ */
const isWeak = t => { const c = S.cards[t.id]; if (!c) return false; return (S.err[t.id] && c.l < 5) || (c.s > 0 && c.l <= 1); };
function pool(noWeak) {
  let a = TERMS.filter(t => S.set.sections.includes(t.sec));
  if (S.set.weak && !noWeak) { const w = a.filter(isWeak); if (w.length) a = w; }
  return a;
}
function weightedPick(list, avoid = []) {
  const cand = list.length > avoid.length + 1 ? list.filter(t => !avoid.includes(t.id)) : list;
  const w = cand.map(t => { const l = lvl(t.id); const e = S.err[t.id] ? Math.min(4, S.err[t.id].n) : 0; return (6 - l) * (6 - l) + e * 2 + 1; });
  let r = Math.random() * w.reduce((a, b) => a + b, 0);
  for (let i = 0; i < cand.length; i++) { r -= w[i]; if (r <= 0) return cand[i]; }
  return cand[cand.length - 1];
}
/* Falsche Antworten: eigene Verwechslungen > Nachbarn in der Reihe > zeitliche Nähe */
function distractors(t, k = 3, exclude = []) {
  const conf = (S.err[t.id] && S.err[t.id].c) || {};
  const t0 = D(t.from), t1 = toMs(t);
  const scored = TERMS.filter(x => x.pid !== t.pid && !exclude.includes(x.pid)).map(x => {
    let s = Math.random() * 2.5;
    if (conf[x.id]) s += 8 + conf[x.id] * 2;
    if (x.series === t.series) s += Math.max(0, 5 - Math.abs(x.n - t.n));
    const gap = Math.max(0, D(x.from) - t1, t0 - toMs(x)) / 3.15e10;
    s += Math.max(0, 3 - gap / 4);
    if (x.epoch === t.epoch) s += 1;
    return { x, s };
  }).sort((a, b) => b.s - a.s);
  const out = [], seen = new Set([t.pid]);
  for (const { x } of scored) { if (seen.has(x.pid)) continue; seen.add(x.pid); out.push(x); if (out.length >= k) break; }
  return out;
}

/* ═════════ Namenserkennung ═════════ */
const canon = s => String(s).toLowerCase().replace(/ß/g, 'ss').normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/ae/g, 'a').replace(/oe/g, 'o').replace(/ue/g, 'u').replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim();
const KEYS = [];
const FIRSTS = {};
for (const p of Object.values(P)) {
  const ks = new Set([canon(p.full), canon(p.last), canon(p.last.replace(/^(von|de)\s+/i, '')), canon(p.first.split(' ')[0] + ' ' + p.last)]);
  p.alias.forEach(a => ks.add(canon(a)));
  ks.forEach(k => k && KEYS.push([k, p.id]));
  p.first.split(/[\s-]/).forEach(f => { const c = canon(f); if (c && c !== 'graf') (FIRSTS[c] = FIRSTS[c] || new Set()).add(p.id); });
}
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const m = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
    m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return m[a.length][b.length];
}
function matchName(input) {
  const q = canon(input);
  if (!q) return { kind: 'empty' };
  let ids = new Set(KEYS.filter(([k]) => k === q).map(([, id]) => id));
  if (!ids.size && q.length >= 5) { const tol = q.length >= 9 ? 2 : 1; ids = new Set(KEYS.filter(([k]) => lev(k, q) <= tol).map(([, id]) => id)); }
  if (ids.size === 1) return { kind: 'ok', pid: [...ids][0] };
  if (ids.size > 1) return { kind: 'amb' };
  if (FIRSTS[q]) return { kind: FIRSTS[q].size > 1 ? 'amb' : 'first' };
  return { kind: 'none' };
}
function suggestions(input) {
  const q = canon(input);
  if (q.length < 2) return [];
  const out = new Set();
  for (const [k, id] of KEYS) { if (k.startsWith(q) || k.split(' ').some(w => w.startsWith(q))) out.add(id); if (out.size >= 4) break; }
  return [...out].map(id => P[id]);
}

/* ═════════ Piktogramme (SVG, keine Emojis) ═════════ */
const sv = inner => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="square" stroke-linejoin="miter">${inner}</svg>`;
const IC = {
  home: '<svg class="ico" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 22 7H2z"/><rect x="2" y="8" width="20" height="2"/><rect x="4" y="11" width="3" height="7"/><rect x="8.5" y="11" width="3" height="7"/><rect x="13" y="11" width="3" height="7"/><rect x="17.5" y="11" width="3" height="7"/><rect x="1" y="19" width="22" height="3"/></svg>',
  cards: sv('<rect x="3" y="6" width="13" height="15"/><polyline points="8 6 8 3 21 3 21 18 16 18"/>'),
  quiz: sv('<rect x="3" y="3" width="18" height="18"/><path d="M9 9.5a3 3 0 1 1 4 2.8c-.7.3-1 .8-1 1.6v.6"/><line x1="12" y1="17" x2="12" y2="18"/>'),
  order: sv('<rect x="3" y="3" width="6" height="5"/><rect x="3" y="10" width="6" height="5"/><rect x="3" y="17" width="6" height="4"/><line x1="12" y1="5.5" x2="21" y2="5.5"/><line x1="12" y1="12.5" x2="21" y2="12.5"/><line x1="12" y1="19" x2="21" y2="19"/>'),
  clock: sv('<circle cx="12" cy="13" r="8"/><polyline points="12 9 12 13 15 15"/><line x1="10" y1="2" x2="14" y2="2"/>'),
  chain: sv('<rect x="2" y="9" width="10" height="6" rx="3"/><rect x="12" y="9" width="10" height="6" rx="3"/>'),
  book: sv('<path d="M3 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H3z"/><path d="M21 5h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z"/>'),
  list: sv('<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><rect x="3" y="5" width="2" height="2" fill="currentColor"/><rect x="3" y="11" width="2" height="2" fill="currentColor"/><rect x="3" y="17" width="2" height="2" fill="currentColor"/>'),
  timeline: sv('<line x1="6" y1="2" x2="6" y2="22"/><rect x="10" y="4" width="10" height="4"/><rect x="10" y="10" width="6" height="4"/><rect x="10" y="16" width="11" height="4"/>'),
  stats: sv('<line x1="3" y1="21" x2="21" y2="21"/><rect x="5" y="12" width="3" height="9"/><rect x="10.5" y="6" width="3" height="15"/><rect x="16" y="14" width="3" height="7"/>'),
  target: sv('<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>'),
  save: sv('<polyline points="7 10 12 15 17 10"/><line x1="12" y1="3" x2="12" y2="15"/><polyline points="4 17 4 21 20 21 20 17"/>'),
  reset: sv('<polyline points="3 4 3 10 9 10"/><path d="M4 15a8 8 0 1 0 1.5-8.5L3 10"/>'),
  check: sv('<polyline points="4 12 10 18 20 6"/>'),
  x: sv('<line x1="5" y1="5" x2="19" y2="19"/><line x1="19" y1="5" x2="5" y2="19"/>'),
  flag: sv('<line x1="5" y1="2" x2="5" y2="22"/><path d="M5 4h13l-3 4 3 4H5"/>'),
  again: sv('<polyline points="21 4 21 10 15 10"/><path d="M20 15a8 8 0 1 1-1.5-8.5L21 10"/>')
};

/* ═════════ Sheet & Toast ═════════ */
let SA = {}; // Aktionen im Sheet
function openSheet(html, acts = {}) {
  SA = acts;
  $('#sheet-content').innerHTML = html;
  $('#sheet').hidden = false;
  document.body.style.overflow = 'hidden';
}
function closeSheet() { $('#sheet').hidden = true; document.body.style.overflow = ''; SA = {}; }
function confirmSheet({ eyebrow, title, text, ok, cancel = 'Abbrechen', danger = true, fn }) {
  openSheet(`<span class="eyebrow ${danger ? 'red' : ''}">${eyebrow}</span>
    <h3 class="section-title" style="font-size:22px">${title}</h3>
    <p class="section-sub">${text}</p>
    <div class="btn-row"><button class="btn" data-act="no">${cancel}</button><button class="btn ${danger ? 'red' : 'gold'}" data-act="yes">${ok}</button></div>`,
    { no: closeSheet, yes: () => { closeSheet(); fn(); } });
}
let toastT;
function toast(msg, ms = 1900) {
  const t = $('#toast'); t.textContent = msg; t.hidden = false;
  clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, ms);
}

/* ═════════ Steckbrief ═════════ */
function presDetail(t, opts = {}) {
  const l = lvl(t.id);
  const others = TERMS.filter(x => x.pid === t.pid && x.id !== t.id);
  return `
    <div class="pres-head">
      <div class="num-badge">${t.n}</div>
      <div>
        <div class="pres-name">${esc(t.p.full)}</div>
        <div class="pres-meta">
          <span class="tag off">${esc(SERIES[t.series].label)}</span>
          <span class="tag">${years(t)}</span>
          ${partyTag(t.party)}
          ${opts.noLevel ? '' : `<span class="tag lvl${l}">Level ${l}/5</span>`}
        </div>
      </div>
    </div>
    <ul class="facts">${t.facts.map(f => `<li>${esc(f)}</li>`).join('')}</ul>
    ${t.title ? `<div class="vp"><span class="vp-l">Titel</span><span>${esc(t.title)}</span></div>` : ''}
    <div class="vp"><span class="vp-l">Amt</span><span>${fmtShort(t.from)} – ${t.to ? fmtShort(t.to) : 'heute'} · ${fmtDur(days(t))}</span></div>
    <div class="vp"><span class="vp-l">Geb.</span><span>${fmtShort(t.p.born)} in ${esc(t.p.place)} · bei Amtsantritt ${ageAt(t.p.born, t.from)}</span></div>
    ${others.length ? `<div class="vp"><span class="vp-l">Auch</span><span>${others.map(o => `${esc(numLabel(o))} (${years(o)})`).join(' · ')}</span></div>` : ''}`;
}
const pips = id => { const b = lvl(id); return `<span class="pips">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= b ? 'on' : ''}"></i>`).join('')}</span>`; };
function showPres(id) {
  const t = T[id];
  const prev = bySeries[t.series].find(x => x.n === t.n - 1), next = bySeries[t.series].find(x => x.n === t.n + 1);
  openSheet(`${presDetail(t)}
    <div class="btn-row mt">
      <button class="btn sm" ${prev ? `data-act="goto" data-id="${prev.id}"` : 'disabled'}>← Nr. ${prev ? prev.n : ''}</button>
      <button class="btn sm" ${next ? `data-act="goto" data-id="${next.id}"` : 'disabled'}>Nr. ${next ? next.n : ''} →</button>
    </div>
    <button class="btn dark block mt" data-act="drill">${IC.target} Einzeltraining</button>`,
    { goto: el => showPres(el.dataset.id), drill: () => { closeSheet(); startDrill(id); } });
}

/* ═════════ Abschnittswahl (in allen Lernmodi) ═════════ */
function rangeChips(noWeak) {
  const s = S.set.sections;
  const all = s.length === SECTIONS.length;
  const n = pool(noWeak).length;
  return `<div class="mini-h">Abschnitte</div>
    <div class="chips">
      <button class="chip ${all ? 'on' : ''}" data-act="secAll">Alle</button>
      ${SECTIONS.map(x => `<button class="chip ${s.includes(x.id) && !all ? 'on' : ''}" data-act="secToggle" data-id="${x.id}">${esc(x.short)}<span class="cnt">${TERMS.filter(t => t.sec === x.id).length}</span></button>`).join('')}
      ${noWeak ? '' : `<button class="chip weak ${S.set.weak ? 'on' : ''}" data-act="weakToggle">Schwächen</button>`}
    </div>
    <div class="sel-info">${n} ${n === 1 ? 'Eintrag' : 'Einträge'} ausgewählt${S.set.weak && !noWeak ? ' · nur Schwächen' : ''}</div>`;
}
function bindRange(rerender) {
  A.secAll = () => { S.set.sections = SECTIONS.map(x => x.id); save(); rerender(); };
  A.secToggle = el => {
    const id = el.dataset.id;
    if (S.set.sections.length === SECTIONS.length) S.set.sections = [id];
    else if (S.set.sections.includes(id)) { if (S.set.sections.length === 1) { toast('Mindestens ein Abschnitt'); return; } S.set.sections = S.set.sections.filter(x => x !== id); }
    else S.set.sections = [...S.set.sections, id];
    save(); rerender();
  };
  A.weakToggle = () => {
    S.set.weak = !S.set.weak; save();
    if (S.set.weak && !TERMS.some(t => S.set.sections.includes(t.sec) && isWeak(t))) toast('Noch keine Schwächen – es werden alle gezeigt');
    rerender();
  };
}
const selKey = () => S.set.sections.slice().sort((a, b) => SEC[a].idx - SEC[b].idx).join('+');

/* ═════════ Router, Tabs, Klicks ═════════ */
const view = () => $('#view');
let A = {};
let timers = [];
const clearTimers = () => { timers.forEach(clearInterval); timers = []; };
const TABS = [['home', 'Start', IC.home], ['cards', 'Karten', IC.cards], ['quiz', 'Quiz', IC.quiz], ['sort', 'Training', IC.order], ['lexikon', 'Lexikon', IC.book]];
const tabOf = { errors: 'home', drill: 'home', sort: 'sort', marathon: 'sort', lexikon: 'lexikon', timeline: 'lexikon', stats: 'lexikon' };
let lastTrain = null, lastLex = null, curRoute = 'home';
function go(route) {
  if (!ROUTES[route]) route = 'home';
  clearTimers();
  closeSheet();
  curRoute = route;
  $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.route === (tabOf[route] || route)));
  A = {};
  ROUTES[route]();
  window.scrollTo({ top: 0 });
  try { if (location.hash !== '#' + route) history.replaceState(null, '', '#' + route); } catch (e) {}
}
const rerender = (keepScroll = true) => { const y = window.scrollY; A = {}; ROUTES[curRoute](); if (keepScroll) window.scrollTo(0, y); };

/* Gedrückt-Effekt: iOS zeigt :active kaum – selbst setzen, mind. 130 ms sichtbar */
const PRESS_SEL = '.btn, .mode, .answer, .pill, .row, .pod, .chip, .tile, .tab, .seg button, .medal, .tl-p, .sheet-close, .slot[data-act], .face.front';
let pressEl = null, pressT = 0, px = 0, py = 0;
document.addEventListener('pointerdown', ev => {
  const t = ev.target.closest(PRESS_SEL);
  if (!t || t.disabled) return;
  pressEl = t; pressT = performance.now(); px = ev.clientX; py = ev.clientY;
  t.classList.add('pressed');
}, { passive: true });
document.addEventListener('pointermove', ev => { if (pressEl && Math.hypot(ev.clientX - px, ev.clientY - py) > 10) { pressEl.classList.remove('pressed'); pressEl = null; } }, { passive: true });
const release = () => { if (!pressEl) return; const e = pressEl; pressEl = null; setTimeout(() => e.classList.remove('pressed'), Math.max(0, 130 - (performance.now() - pressT))); };
['pointerup', 'pointercancel'].forEach(n => document.addEventListener(n, release, { passive: true }));
document.addEventListener('touchstart', () => {}, { passive: true });

document.addEventListener('click', e => {
  if (e.target.closest('[data-close]')) { closeSheet(); return; }
  const r = e.target.closest('[data-route]');
  const a = e.target.closest('[data-act]');
  const el = a || r;
  if (!el || el.disabled) return;
  e.preventDefault();
  const since = performance.now() - pressT;
  const run = () => {
    if (a) {
      const fn = (a.closest('#sheet') ? SA[a.dataset.act] : null) || A[a.dataset.act] || G[a.dataset.act];
      if (fn) fn(a, e);
      return;
    }
    let route = r.dataset.route;
    if (r.classList.contains('tab') && route === 'sort' && lastTrain) route = lastTrain;
    if (r.classList.contains('tab') && route === 'lexikon' && lastLex) route = lastLex;
    if (route === 'sort' || route === 'marathon') lastTrain = route;
    if (route === 'lexikon' || route === 'timeline' || route === 'stats') lastLex = route;
    go(route);
  };
  if (since < 130 && el.matches(PRESS_SEL)) setTimeout(run, 130 - since); else run();
});
const G = { pres: el => showPres(el.dataset.id), drill: el => startDrill(el.dataset.id) };

/* ═════════ Startseite ═════════ */
function dailyTerm() {
  const list = TERMS.filter(t => ['rk', 'drc', 'bk'].includes(t.series));
  const d = Math.floor(todayUTC() / 864e5);
  const t = list[(d * 7) % list.length];
  return { t, fact: t.facts[d % t.facts.length] };
}
function renderHome() {
  const points = TERMS.reduce((s, t) => s + lvl(t.id), 0);
  const p = Math.round(100 * points / (N * 5));
  const mastered = TERMS.filter(t => lvl(t.id) === 5).length;
  const seen = TERMS.filter(t => S.cards[t.id] && S.cards[t.id].s).length;
  const acc = S.quiz.q ? Math.round(100 * S.quiz.r / S.quiz.q) : 0;
  const pod = dailyTerm();
  const earned = BADGES.reduce((s, b) => s + tierOf(b), 0);
  const best = S.mara.best[SECTIONS.map(s => s.id).join('+')];
  view().innerHTML = `
    <section class="box hero">
      <div class="years-bg" aria-hidden="true">1919<br>1933<br>1949<br>1990</div>
      <span class="eyebrow gold">1919 – heute</span>
      <h2>${N} Amtszeiten.<br><em>Vier</em> Epochen.</h2>
      <p>Lerne Reihenfolge, Amtszeiten und Fakten – von Weimar über DDR und Bundesrepublik bis heute.</p>
      <div class="progressbar" aria-label="Gesamtfortschritt"><div style="width:${p}%"></div></div>
      <div class="small" style="margin-top:6px;font-family:var(--mono)">Gesamtfortschritt ${p}%</div>
    </section>

    <div class="stats">
      <div class="stat gold"><div class="v">${mastered}</div><div class="l">Gemeistert</div></div>
      <div class="stat"><div class="v">${acc}<span style="font-size:15px">%</span></div><div class="l">Quiz-Quote</div></div>
      <div class="stat red"><div class="v">${streakNow()}</div><div class="l">Tage-Serie</div></div>
    </div>

    <button class="box pod mt" data-act="pres" data-id="${pod.t.id}">
      <span class="eyebrow red">Kanzler des Tages</span>
      <div class="pres-head">
        <div class="num-badge">${pod.t.n}</div>
        <div style="text-align:left">
          <div class="pres-name">${esc(pod.t.p.full)}</div>
          <div class="pres-meta"><span class="tag off">${esc(SERIES[pod.t.series].label)}</span><span class="tag">${years(pod.t)}</span>${partyTag(pod.t.party)}</div>
        </div>
      </div>
      <div class="pod-fact"><b>■</b> ${esc(pod.fact)}</div>
    </button>

    <div class="modes">
      <button class="mode dark" data-route="cards"><span class="mi">${IC.cards}</span><span><div class="mt">Karteikarten</div><div class="md">Nummer ↔ Name + Fakten</div></span></button>
      <button class="mode red" data-route="quiz"><span class="mi">${IC.quiz}</span><span><div class="mt">Quiz</div><div class="md">10 Fragen, 7 Themen</div></span></button>
      <button class="mode gold" data-route="sort"><span class="mi">${IC.order}</span><span><div class="mt">Ordnen</div><div class="md">Richtige Reihenfolge finden</div></span></button>
      <button class="mode" data-route="marathon"><span class="mi">${IC.clock}</span><span><div class="mt">Marathon</div><div class="md">Der Reihe nach – Durchlauf oder Kette</div></span></button>
      <button class="mode" data-route="errors"><span class="mi">${IC.target}</span><span><div class="mt">Fehler</div><div class="md">Analyse & einzeln lernen</div></span></button>
      <button class="mode" data-route="lexikon"><span class="mi">${IC.book}</span><span><div class="mt">Lexikon</div><div class="md">Alle Amtszeiten im Überblick</div></span></button>
      <button class="mode dark" data-route="timeline"><span class="mi">${IC.timeline}</span><span><div class="mt">Zeitstrahl</div><div class="md">1918 bis heute mit Ereignissen</div></span></button>
    </div>

    <section class="box mt">
      <span class="eyebrow">Lagebericht</span>
      <h3 class="section-title" style="font-size:20px">Dein Fortschritt</h3>
      <p class="section-sub small" style="margin:0">${seen} von ${N} gesehen · ${mastered} gemeistert (Level 5). Tippe auf eine Nummer für Details.</p>
      ${SECTIONS.map(s => `<div class="grid-sec"><div class="mini-h">${esc(s.short)}</div><div class="grid47">${TERMS.filter(t => t.sec === s.id).map(t => `<button class="tile lvl${lvl(t.id)}" data-act="pres" data-id="${t.id}" aria-label="${esc(t.p.full)}">${t.n}</button>`).join('')}</div></div>`).join('')}
      <div class="legend">
        <span><i class="lvl0"></i>neu</span><span><i class="lvl1"></i>schwach</span><span><i class="lvl2"></i>lernend</span>
        <span><i class="lvl3"></i>gut</span><span><i class="lvl4"></i>sicher</span><span><i class="lvl5"></i>Meister</span>
      </div>
    </section>

    <section class="box mt">
      <span class="eyebrow">Orden &amp; Ehrenzeichen</span>
      <h3 class="section-title" style="font-size:20px">Orden ${earned}/${BADGES.length * 3}</h3>
      <p class="section-sub small" style="margin:0">Jeder Orden hat drei Stufen: Bronze, Silber, Gold. Tippe für Details.</p>
      <div class="medals">
        ${BADGES.map((b, i) => { const t = tierOf(b); return `<button class="medal ${t ? 'won' : ''}" data-act="badge" data-i="${i}">
          <span class="disc t${t} ${b.glyph.length > 2 ? 'long' : ''}">${esc(b.glyph)}</span>
          <span class="pips3">${[1, 2, 3].map(k => `<i class="${k <= t ? 'on t' + k : ''}"></i>`).join('')}</span>
          <span class="mn">${esc(b.name)}</span>
          <span class="mp">${esc(badgeProgress(b))}</span></button>`; }).join('')}
      </div>
    </section>

    <div class="center mt">
      <span class="small muted">Quiz-Runden: ${S.quiz.rounds} · Bestwert: ${S.quiz.best || 0}/10 · Ordnen perfekt: ${S.order.perfect}/${S.order.rounds}${best && best.time ? ` · Marathon-Rekord: ${fmtTime(best.time)}` : ''}</span>
      <div class="btn-row mt"><button class="btn sm" data-act="backup">${IC.save} Backup</button><button class="btn sm" data-act="reset">${IC.reset} Zurücksetzen</button></div>
      <button class="linkish mt" data-act="about">Über diese App</button>
    </div>`;
  A.badge = el => showBadge(+el.dataset.i);
  A.backup = openBackup;
  A.reset = () => confirmSheet({ eyebrow: 'Achtung', title: 'Fortschritt löschen?', text: 'Alle Level, Quiz-Ergebnisse, Orden und deine Serie werden unwiderruflich zurückgesetzt. Tipp: Vorher ein Backup machen.', ok: 'Löschen',
    fn: () => { const keep = S.set; S = DEFAULT(); S.set = keep; save(); renderHome(); toast('Fortschritt gelöscht'); } });
  A.about = () => openSheet(`<span class="eyebrow">Über diese App</span>
    <h3 class="section-title" style="font-size:22px">Staatsspitze</h3>
    <p class="section-sub">Lernhilfe zu den Regierungschefs und Staatsoberhäuptern Deutschlands seit 1919: Weimarer Republik, NS-Zeit, DDR und Bundesrepublik. ${N} Amtszeiten von ${Object.keys(P).length} Personen.</p>
    <p class="note">Gezählt werden nur regulär berufene Amtsinhaber; kommissarische Vertretungen (etwa Scheel 1974) stehen in den Fakten. Stand der Daten: Dezember 2026. Version ${APP_VERSION}. Kein amtliches Angebot.</p>`);
}

/* ═════════ Backup ═════════ */
const encodeState = () => 'SSP1:' + btoa(unescape(encodeURIComponent(JSON.stringify(S))));
function decodeState(code) {
  const c = String(code).trim().replace(/\s+/g, '');
  if (!c.startsWith('SSP1:')) throw new Error('Kein gültiger Backup-Code.');
  const o = JSON.parse(decodeURIComponent(escape(atob(c.slice(5)))));
  if (!o || typeof o !== 'object' || !o.cards) throw new Error('Backup-Code ist beschädigt.');
  return merge(DEFAULT(), o);
}
function openBackup() {
  const code = encodeState();
  openSheet(`
    <span class="eyebrow">${IC.save} Backup</span>
    <h3 class="section-title" style="font-size:22px">Fortschritt sichern</h3>
    <p class="section-sub">Kopiere den Code und bewahre ihn z. B. in den Notizen auf. Damit kannst du deinen Fortschritt nach dem Löschen der App oder auf einem neuen iPhone wiederherstellen.</p>
    <textarea class="code" id="exp" readonly rows="4">${esc(code)}</textarea>
    <button class="btn dark block mt" data-act="copy">Code kopieren</button>
    <div class="divider"></div>
    <h3 class="section-title" style="font-size:22px">Wiederherstellen</h3>
    <p class="section-sub">Füge einen Backup-Code ein. Der aktuelle Fortschritt wird dabei ersetzt.</p>
    <textarea class="code" id="imp" rows="4" placeholder="SSP1:…"></textarea>
    <button class="btn gold block mt" data-act="imp">Wiederherstellen</button>`, {
    copy: async () => {
      const ta = $('#exp');
      try { await navigator.clipboard.writeText(code); toast('Code kopiert'); }
      catch (e) { ta.focus(); ta.select(); ta.setSelectionRange(0, code.length); toast('Code markiert – jetzt kopieren'); }
    },
    imp: () => {
      let ns;
      try { ns = decodeState($('#imp').value); } catch (e) { toast(e.message && e.message.length < 60 ? e.message : 'Ungültiger Code', 2600); return; }
      S = ns; save(); closeSheet(); go('home'); toast('Fortschritt wiederhergestellt');
    }
  });
}

/* ═════════ Karteikarten ═════════ */
let cur = null, sessionCount = 0;
function renderCards() {
  const list = pool();
  if (!cur || !list.includes(cur)) cur = weightedPick(list);
  const t = cur;
  const dir = S.set.dir;
  const front = dir === 'n2n'
    ? `<div class="q">Wer war …</div>
       <div class="big-num">${t.n}.</div>
       <div class="q" style="margin-top:6px">${esc(SERIES[t.series].label)}?</div>
       ${t.title && t.series === 'rk' ? `<div class="tag" style="margin-top:10px">Titel: ${esc(t.title)}</div>` : ''}`
    : `<div class="q">Nummer &amp; Amtszeit von</div>
       <div class="big-name">${esc(t.p.full)}</div>
       <div class="tag off">${esc(SERIES[t.series].label)}</div>
       ${multiInSeries(t) ? `<div class="tag" style="margin-top:8px">${years(t)}</div>` : ''}`;
  view().innerHTML = `
    <h2 class="section-title">Karteikarten</h2>
    <div class="seg">
      <button data-act="dir" data-d="n2n" class="${dir === 'n2n' ? 'on' : ''}">Nr. → Name</button>
      <button data-act="dir" data-d="name2n" class="${dir === 'name2n' ? 'on' : ''}">Name → Nr.</button>
    </div>
    ${rangeChips()}
    <div class="card-scene">
      <div class="flip" id="flip">
        <div class="face front" data-act="flip" role="button" aria-label="Karte umdrehen"><div class="flag-corner"><i></i><i></i><i></i></div>${front}<div class="tap-hint">Tippen zum Umdrehen</div></div>
        <div class="face back">${presDetail(t)}</div>
      </div>
    </div>
    <div class="card-count">Diese Session: ${sessionCount} Karten · ${list.length} im Stapel</div>
    <div class="btn-row" id="gradeRow" style="visibility:hidden">
      <button class="btn red" data-act="grade" data-ok="0">${IC.x} Nochmal</button>
      <button class="btn green" data-act="grade" data-ok="1">${IC.check} Gewusst</button>
    </div>`;
  A.dir = el => { S.set.dir = el.dataset.d; save(); renderCards(); };
  bindRange(() => { cur = null; rerender(); });
  A.flip = () => {
    const f = $('#flip');
    f.classList.remove('anim'); void f.offsetWidth; f.classList.add('anim');
    setTimeout(() => { f.classList.add('flipped'); $('#gradeRow').style.visibility = 'visible'; }, 140);
  };
  A.grade = el => {
    record(t.id, el.dataset.ok === '1', 'card');
    sessionCount++;
    cur = weightedPick(pool(), [t.id]);
    renderCards();
    window.scrollTo({ top: 0 });
  };
}

/* ═════════ Quiz ═════════ */
let quiz = null;
const QLEN = 10;
const SERIES_Q = { rk: 'an der Spitze der Reichsregierung', rp: 'Reichspräsident', dso: 'Staatsoberhaupt der DDR', drc: 'Regierungschef der DDR', sed: 'Chef der SED', bk: 'Bundeskanzler', bp: 'Bundespräsident' };
function whenPhrase(t) {
  const list = bySeries[t.series];
  const covers = (a, b) => list.filter(x => D(x.from) <= b && toMs(x) >= a);
  const y0 = yr(t.from), y1 = t.to ? yr(t.to) : new Date().getFullYear();
  const yearsOk = [];
  for (let y = y0; y <= y1; y++) if (covers(Date.UTC(y, 0, 1), Date.UTC(y, 11, 31)).length === 1) yearsOk.push(y);
  if (yearsOk.length) return `${pick(yearsOk)}`;
  const a = D(t.from), b = toMs(t), monthsOk = [];
  for (let d = new Date(a); d.getTime() <= b; d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1))) {
    const y = d.getUTCFullYear(), m = d.getUTCMonth();
    if (covers(Date.UTC(y, m, 1), Date.UTC(y, m + 1, 0)).length === 1) monthsOk.push([y, m]);
  }
  if (monthsOk.length) { const [y, m] = pick(monthsOk); return `im ${MONTHS[m]} ${y}`; }
  const daysOk = [];
  for (let ms = a; ms <= b; ms += 864e5) if (covers(ms, ms).length === 1) daysOk.push(ms);
  const d = new Date(daysOk.length ? pick(daysOk) : b);
  return `am ${d.getUTCDate()}. ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}
const personOpts = (t, wrong) => shuffle([{ label: t.p.full, ok: true }, ...wrong.map(x => ({ label: x.p.full, ok: false, conf: x.id }))]);
function redact(text, p) {
  let s = esc(text);
  const parts = [p.last, p.last.replace(/^(von|de)\s+/i, ''), ...p.first.split(' ')].filter(w => w.length > 2);
  parts.sort((a, b) => b.length - a.length).forEach(w => { s = s.split(esc(w)).join('<span class="redact">▇▇▇▇</span>'); });
  return s;
}
const topicApplies = (t, k) => k === 'succ' ? t.n > 1 : true;
function makeQ(t, k) {
  const ser = SERIES[t.series];
  if (k === 'n2n') return { t, topic: k, html: `Wer war <u>${esc(ser.label)} Nr. ${t.n}</u>?${t.title && t.series === 'rk' ? `<small>Titel: ${esc(t.title)}</small>` : ''}`, opts: personOpts(t, distractors(t)) };
  if (k === 'name2n') {
    const max = bySeries[t.series].length, nums = new Set([t.n]);
    const conf = Object.keys((S.err[t.id] && S.err[t.id].c) || {}).map(id => T[id]).filter(x => x && x.series === t.series);
    conf.forEach(x => { if (nums.size < 3) nums.add(x.n); });
    for (const d of shuffle([-1, 1, -2, 2, -3, 3, 4, -4])) { const v = t.n + d; if (v >= 1 && v <= max) nums.add(v); if (nums.size >= 4) break; }
    for (let v = 1; nums.size < Math.min(4, max); v++) nums.add(v);
    const opts = shuffle([...nums].map(v => ({ label: `Nr. ${v}`, ok: v === t.n, conf: v === t.n ? null : bySeries[t.series].find(x => x.n === v).id })));
    return { t, topic: k, html: t.series === 'rk' ? `Welche Nummer hat <u>${esc(nameY(t))}</u> in der Liste der Reichskanzler?` : `Welche Nummer hat <u>${esc(nameY(t))}</u> als ${esc(ser.label)}?`, opts };
  }
  if (k === 'fact') return { t, topic: k, html: `Auf wen trifft das zu?<small>${esc(SEC[t.sec].short)}</small><span class="fact">${redact(pick(t.facts), t.p)}</span>`, opts: personOpts(t, distractors(t)) };
  if (k === 'succ') {
    const prev = bySeries[t.series].find(x => x.n === t.n - 1);
    return { t, topic: k, html: `Wer folgte direkt auf <u>${esc(nameY(prev))}</u> als ${esc(ser.label)} (Nr. ${prev.n})?`, opts: personOpts(t, distractors(t, 3, [prev.pid])) };
  }
  if (k === 'year') {
    const w = whenPhrase(t), isY = /^\d/.test(w);
    const html = t.series === 'rk' ? `Wer stand ${isY ? `im Jahr <u>${w}</u>` : `<u>${w}</u>`} an der Spitze der Reichsregierung?`
      : `Wer war ${isY ? `im Jahr <u>${w}</u>` : `<u>${w}</u>`} ${SERIES_Q[t.series]}?`;
    return { t, topic: k, html, opts: personOpts(t, distractors(t)) };
  }
  if (k === 'party') {
    const ep = [...new Set(TERMS.filter(x => x.epoch === t.epoch).map(x => x.party))].filter(p => p !== t.party);
    const rest = Object.keys(PARTIES).filter(p => p !== t.party && !ep.includes(p));
    const wrong = shuffle(ep).concat(shuffle(rest)).slice(0, 3);
    return { t, topic: k, html: `Welcher Partei gehörte <u>${esc(t.p.full)}</u> als ${esc(ser.label)} (${years(t)}) an?`,
      opts: shuffle([{ label: PARTIES[t.party].name, ok: true }, ...wrong.map(p => ({ label: PARTIES[p].name, ok: false }))]) };
  }
  const held = new Set(TERMS.filter(x => x.pid === t.pid).map(x => x.series));
  const wrong = shuffle(Object.keys(SERIES).filter(s => !held.has(s))).slice(0, 3);
  return { t, topic: 'office', html: `Welches Amt hatte <u>${esc(t.p.full)}</u> von ${fmtShort(t.from)} bis ${t.to ? fmtShort(t.to) : 'heute'}?`,
    opts: shuffle([{ label: ser.office, ok: true }, ...wrong.map(s => ({ label: SERIES[s].office, ok: false }))]) };
}
function newQuiz(customIds) {
  const list = customIds ? customIds.map(id => T[id]) : pool();
  const topics = S.set.topics.length ? S.set.topics : ['n2n'];
  const qs = [], used = new Set();
  let guard = 0;
  while (qs.length < QLEN && guard++ < 600) {
    const t = weightedPick(list, qs.slice(-3).map(q => q.t.id));
    if (list.length >= QLEN && qs.some(q => q.t.id === t.id) && guard < 400) continue;
    const ks = topics.filter(k => topicApplies(t, k));
    if (!ks.length) continue;
    const k = pick(ks);
    if (used.has(t.id + k) && guard < 500) continue;
    used.add(t.id + k);
    qs.push(makeQ(t, k));
  }
  quiz = { qs, i: 0, results: [], custom: customIds || null, len: qs.length };
}
const qDots = (n, i, res) => `<span class="q-dots">${Array.from({ length: n }, (_, k) => `<i class="${k < res.length ? (res[k] ? 'ok' : 'no') : k === i ? 'cur' : ''}"></i>`).join('')}</span>`;
const answersHTML = q => `<div class="answers" id="answers">${q.opts.map((o, k) => `<button class="answer" data-act="ans" data-k="${k}"><span class="k">${'ABCD'[k]}</span><span>${esc(o.label)}</span></button>`).join('')}</div>`;
function markAnswers(q, k) {
  $('#answers').classList.add('locked');
  $$('#answers .answer').forEach((b, j) => b.classList.add(q.opts[j].ok ? 'correct' : j === k ? 'wrong' : 'dim'));
}
function renderQuiz() {
  if (!quiz) newQuiz();
  if (quiz.i >= quiz.len) return renderQuizResult();
  const q = quiz.qs[quiz.i];
  view().innerHTML = `
    <h2 class="section-title">Quiz</h2>
    <div class="mini-h" style="margin-top:2px">Themen</div>
    <div class="chips wrap">${Object.entries(TOPICS).map(([k, v]) => `<button class="chip ${S.set.topics.includes(k) ? 'on' : ''}" data-act="topic" data-k="${k}">${v}</button>`).join('')}</div>
    ${quiz.custom ? `<div class="sel-info">Fehler-Training · ${quiz.custom.length} Amtszeiten <button class="linkish" data-act="qNormal">beenden</button></div>` : rangeChips()}
    <div class="q-top"><span>FRAGE ${quiz.i + 1}/${quiz.len}</span>${qDots(quiz.len, quiz.i, quiz.results)}</div>
    <div class="box">
      <div class="qtype">${TOPICS[q.topic]}</div>
      <div class="question">${q.html}</div>
      ${answersHTML(q)}
    </div>
    <div id="fb"></div>`;
  A.topic = el => {
    const k = el.dataset.k, s = S.set;
    if (s.topics.includes(k)) { if (s.topics.length === 1) { toast('Mindestens ein Thema auswählen'); return; } s.topics = s.topics.filter(x => x !== k); }
    else s.topics = [...s.topics, k];
    save(); newQuiz(quiz && quiz.custom); rerender();
  };
  A.qNormal = () => { newQuiz(); renderQuiz(); };
  if (!quiz.custom) bindRange(() => { if (pool().length < 4) toast('Wenige Einträge – Antworten kommen auch aus anderen Abschnitten'); newQuiz(); rerender(); });
  A.ans = el => {
    const k = +el.dataset.k, o = q.opts[k];
    markAnswers(q, k);
    record(q.t.id, o.ok, q.topic, o.conf);
    S.quiz.q++; if (o.ok) S.quiz.r++;
    quiz.results.push(o.ok); save();
    $('#fb').innerHTML = `
      <div class="box feedback ${o.ok ? 'fb-ok' : 'fb-no'}">
        <div class="verdict">${o.ok ? '✓ Richtig!' : '✗ Leider falsch'}</div>
        ${presDetail(q.t, { noLevel: true })}
      </div>
      <button class="btn dark block mt" data-act="nextQ">${quiz.i + 1 < quiz.len ? 'Nächste Frage →' : 'Ergebnis ansehen'}</button>`;
    $('#fb').scrollIntoView({ behavior: 'smooth', block: 'start' });
  };
  A.nextQ = () => { quiz.i++; renderQuiz(); window.scrollTo({ top: 0 }); };
}
function renderQuizResult() {
  const score = quiz.results.filter(Boolean).length;
  if (!quiz.saved) {
    S.quiz.rounds++;
    if (quiz.len === QLEN) { S.quiz.best = Math.max(S.quiz.best || 0, score); if (score === QLEN) S.quiz.perfect++; }
    quiz.saved = true; save();
  }
  const msg = score === quiz.len ? 'Perfekt – reif fürs Kanzleramt!' : score >= quiz.len * .8 ? 'Stark – fast kabinettsreif.' : score >= quiz.len / 2 ? 'Solide. Weiter so!' : 'Übung macht die Kanzlerin.';
  const wrong = [...new Map(quiz.qs.filter((_, i) => !quiz.results[i]).map(q => [q.t.id, q.t])).values()];
  view().innerHTML = `
    <h2 class="section-title">Ergebnis</h2>
    <div class="box center">
      <span class="eyebrow">Runde abgeschlossen</span>
      <div class="result-big">${score}/${quiz.len}</div>
      <p style="font-weight:800;font-size:18px;margin:12px 0 0">${msg}</p>
    </div>
    ${wrong.length ? `<div class="box"><span class="eyebrow">Einzeln lernen</span><div class="list">${wrong.map(t => `
      <button class="row" data-act="drill" data-id="${t.id}"><span class="num-badge sm">${t.n}</span><span class="info"><div class="nm">${esc(t.p.full)}</div><div class="yr">${esc(SERIES[t.series].label)} · ${years(t)}</div></span><span class="go">→</span></button>`).join('')}</div></div>` : ''}
    <div class="btn-row mt"><button class="btn" data-route="errors">${IC.target} Fehler</button><button class="btn red" data-act="again">Neue Runde</button></div>`;
  A.again = () => { newQuiz(quiz.custom); renderQuiz(); };
}

/* ═════════ Fehleranalyse & Einzeltraining ═════════ */
function errorList() {
  return Object.entries(S.err).filter(([id]) => T[id]).map(([id, e]) => {
    const c = S.cards[id] || { r: 0, w: 0, l: 0 };
    return { t: T[id], e, c, fixed: c.l >= 4,
      conf: Object.entries(e.c).filter(([o]) => T[o]).sort((a, b) => b[1] - a[1]),
      errs: Object.entries(e.t).sort((a, b) => b[1] - a[1]) };
  }).sort((a, b) => a.fixed - b.fixed || b.e.n - a.e.n);
}
function renderErrors() {
  const list = errorList();
  const open = list.filter(x => !x.fixed);
  const totalNo = list.reduce((s, x) => s + x.e.n, 0);
  const rateBars = rows => `<div class="sbars">${rows.map(r => `
    <div class="sbar"><div class="sb-l">${esc(r.k)}</div><div class="sb-track"><div class="sb-fill R" style="width:${Math.max(3, r.rate)}%"></div></div><div class="sb-v">${r.rate}%</div></div>`).join('')}</div>`;
  const typeRows = Object.entries(S.topic).filter(([k, v]) => TOPICS[k] && v.n).map(([k, v]) => ({ k: TOPICS[k], rate: pct(v.w, v.n) })).sort((a, b) => b.rate - a.rate);
  const secRows = SECTIONS.map(s => { let n = 0, w = 0; TERMS.filter(t => t.sec === s.id).forEach(t => { const c = S.cards[t.id]; if (c) { n += c.s; w += c.w; } }); return { k: s.short, rate: pct(w, n), n }; }).filter(r => r.n).sort((a, b) => b.rate - a.rate);
  const pairs = {};
  list.forEach(x => x.conf.forEach(([o, n]) => { const key = [x.t.id, o].sort().join('|'); pairs[key] = (pairs[key] || 0) + n; }));
  const pairRows = Object.entries(pairs).sort((a, b) => b[1] - a[1]).slice(0, 6);
  view().innerHTML = `
    <h2 class="section-title">Fehleranalyse</h2>
    <p class="section-sub">Wo hakt es? Tippe eine Amtszeit an, um sie einzeln zu lernen.</p>
    <div class="stats" style="margin-top:0">
      <div class="stat red"><div class="v">${open.length}</div><div class="l">Baustellen</div></div>
      <div class="stat"><div class="v">${totalNo}</div><div class="l">Fehler gesamt</div></div>
      <div class="stat gold"><div class="v">${S.total ? pct(S.right, S.total) : 0}<span style="font-size:15px">%</span></div><div class="l">Trefferquote</div></div>
    </div>
    ${!list.length ? `<div class="box mt center"><span class="eyebrow">Keine Fehler</span><p class="section-sub" style="margin:8px 0 0">Bisher noch keine Fehler gespeichert. Lerne ein paar Runden – dann zeigt dir diese Seite, wen du verwechselst.</p></div>` : `
    ${open.length ? `<button class="btn red block mt" data-act="errQuiz">Quiz nur mit meinen Fehlern (${Math.min(open.length, 12)})</button>` : ''}
    <section class="box mt">
      <span class="eyebrow red">Häufigste Fehler</span>
      <div class="list mt">${list.slice(0, 20).map(x => `
        <button class="row err-row ${x.fixed ? 'fixed' : ''}" data-act="drill" data-id="${x.t.id}">
          <span class="num-badge sm">${x.t.n}</span>
          <span class="info">
            <div class="nm">${esc(x.t.p.full)}</div>
            <div class="yr">${esc(numLabel(x.t))} · ${x.e.n}× falsch · ${x.c.r || 0}× richtig</div>
            <div class="err-tags">${x.errs.slice(0, 3).map(([k, n]) => `<span class="tag">${esc(SRC_LABEL[k] || k)} ${n}×</span>`).join('')}</div>
            ${x.conf.length ? `<div class="conf">verwechselt mit: <b>${x.conf.slice(0, 2).map(([o, n]) => `${esc(T[o].p.full)} (${n}×)`).join(', ')}</b></div>` : ''}
          </span>
          <span class="go">${x.fixed ? '✓' : '→'}</span>
        </button>`).join('')}</div>
    </section>
    ${pairRows.length ? `<section class="box mt"><span class="eyebrow">Verwechslungen</span><h3 class="sub-h">Häufigste Paare</h3>
      <div class="list">${pairRows.map(([k, n]) => { const [a, b] = k.split('|').map(id => T[id]); return `<div class="pair"><b>${esc(a.p.full)}</b> <span class="muted">${shortNo(a)}</span><span class="vs">↔</span><b>${esc(b.p.full)}</b> <span class="muted">${shortNo(b)}</span><span class="cnt">${n}×</span></div>`; }).join('')}</div></section>` : ''}
    ${typeRows.length ? `<section class="box mt"><span class="eyebrow">Fragetypen</span><h3 class="sub-h">Fehlerquote je Thema</h3>${rateBars(typeRows)}</section>` : ''}
    ${secRows.length ? `<section class="box mt"><span class="eyebrow">Epochen</span><h3 class="sub-h">Fehlerquote je Abschnitt</h3>${rateBars(secRows)}</section>` : ''}`}
    <section class="box mt"><span class="eyebrow">Einzeltraining</span><h3 class="sub-h">Beliebige Person</h3>
      <input class="search" id="sq" type="search" placeholder="Name suchen…" autocomplete="off" style="margin-bottom:0"><div class="list" id="sres" style="margin-top:10px"></div></section>`;
  A.errQuiz = () => {
    let ids = open.slice(0, 12).map(x => x.t.id);
    newQuiz(ids); go('quiz');
  };
  $('#sq').addEventListener('input', e => {
    const q = e.target.value.trim();
    $('#sres').innerHTML = q ? TERMS.filter(t => matches(t, q)).slice(0, 6).map(t => `<button class="row" data-act="drill" data-id="${t.id}"><span class="num-badge sm">${t.n}</span><span class="info"><div class="nm">${esc(t.p.full)}</div><div class="yr">${esc(SERIES[t.series].label)} · ${years(t)}</div></span><span class="go">→</span></button>`).join('') : '';
  });
}
let drill = null;
function startDrill(id) {
  const t = T[id];
  const ks = shuffle(Object.keys(TOPICS).filter(k => topicApplies(t, k) && k !== 'succ')).slice(0, 4);
  drill = { id, step: 'learn', qs: ks.map(k => makeQ(t, k)), i: 0, results: [] };
  go('drill');
}
function renderDrill() {
  if (!drill) return go('errors');
  const t = T[drill.id];
  const errLink = `<button class="linkish" data-route="errors" style="padding-left:0">← Fehleranalyse</button>`;
  if (drill.step === 'learn') {
    const conf = Object.entries((S.err[t.id] && S.err[t.id].c) || {}).sort((a, b) => b[1] - a[1]).map(([o]) => T[o]).filter(Boolean);
    const neigh = bySeries[t.series].filter(x => Math.abs(x.n - t.n) === 1);
    const same = TERMS.filter(x => x.pid !== t.pid && x.series !== t.series && x.series !== 'sed' && D(x.from) <= toMs(t) && toMs(x) >= D(t.from)).slice(0, 2);
    const nv = [];
    [...conf, ...neigh, ...same].forEach(x => { if (x.pid !== t.pid && !nv.includes(x) && nv.length < 4) nv.push(x); });
    const why = x => conf.includes(x) ? 'schon verwechselt' : x.series === t.series ? (x.n < t.n ? 'Vorgänger' : 'Nachfolger') : 'gleichzeitig im Amt';
    const prev = neigh.find(x => x.n < t.n), next = neigh.find(x => x.n > t.n);
    view().innerHTML = `
      ${errLink}
      <h2 class="section-title">Einzeltraining</h2>
      <div class="box">${presDetail(t)}
        <div class="neighbors"><span>${prev ? `← Nr. ${prev.n} ${esc(prev.p.last)}` : ''}</span><span>${next ? `Nr. ${next.n} ${esc(next.p.last)} →` : ''}</span></div>
      </div>
      ${nv.length ? `<div class="box mt fb-warn"><span class="eyebrow red">Nicht verwechseln</span>
        <div class="list">${nv.map(x => `<div class="pair"><b>${esc(x.p.full)}</b><span class="muted">${shortNo(x)} · ${years(x)} · ${why(x)}</span></div>`).join('')}
        <div class="pair"><b>${esc(t.p.full)}</b><span class="muted">${shortNo(t)} · ${years(t)}</span><span class="cnt">← gesucht</span></div></div></div>` : ''}
      <button class="btn dark block mt" data-act="dGo">Ich hab's mir gemerkt – abfragen (${drill.qs.length})</button>`;
    A.dGo = () => { drill.step = 'quiz'; renderDrill(); window.scrollTo({ top: 0 }); };
    return;
  }
  if (drill.i < drill.qs.length) {
    const q = drill.qs[drill.i];
    view().innerHTML = `
      ${errLink}
      <h2 class="section-title">Einzeltraining</h2>
      <div class="q-top"><span>${esc(t.p.full).toUpperCase()}</span><span>${drill.i + 1}/${drill.qs.length}</span></div>
      <div class="box"><div class="qtype">${TOPICS[q.topic]}</div><div class="question">${q.html}</div>${answersHTML(q)}</div>
      <div id="fb"></div>`;
    A.ans = el => {
      const k = +el.dataset.k, o = q.opts[k];
      markAnswers(q, k);
      record(q.t.id, o.ok, q.topic, o.conf);
      drill.results.push(o.ok);
      $('#fb').innerHTML = `<div class="verdict mt">${o.ok ? '✓ Richtig' : '✗ Falsch – ' + esc(q.opts.find(x => x.ok).label)}</div>
        <button class="btn dark block mt" data-act="dNext">${drill.i + 1 < drill.qs.length ? 'Weiter →' : 'Auswertung'}</button>`;
    };
    A.dNext = () => { drill.i++; renderDrill(); window.scrollTo({ top: 0 }); };
    return;
  }
  const score = drill.results.filter(Boolean).length;
  if (!drill.saved) { drill.saved = true; S.single++; save(); }
  const nextErr = errorList().find(x => !x.fixed && x.t.id !== t.id);
  view().innerHTML = `
    ${errLink}
    <h2 class="section-title">Einzeltraining</h2>
    <div class="box center ${score === drill.qs.length ? 'fb-ok' : ''}">
      <span class="eyebrow">${esc(t.p.full)}</span>
      <div class="result-big">${score}/${drill.qs.length}</div>
      <p style="font-weight:800;font-size:18px;margin:12px 0 0">${score === drill.qs.length ? 'Sitzt! Level jetzt ' + lvl(t.id) + '/5' : 'Noch nicht ganz – nochmal?'}</p>
    </div>
    <div class="btn-row mt">
      <button class="btn" data-act="dAgain">${IC.again} Nochmal</button>
      ${nextErr ? `<button class="btn red" data-act="drill" data-id="${nextErr.t.id}">Nächster Fehler →</button>` : `<button class="btn green" data-route="errors">Fertig</button>`}
    </div>`;
  A.dAgain = () => startDrill(t.id);
}

/* ═════════ Training: Ordnen ═════════ */
const trainSeg = active => `<div class="seg">
  <button data-route="sort" class="${active === 'sort' ? 'on' : ''}">${IC.order} Ordnen</button>
  <button data-route="marathon" class="${active === 'marathon' ? 'on' : ''}">${IC.clock} Marathon</button></div>`;
let sortGame = null;
function newSort() {
  let list = pool();
  if (new Set(list.map(t => t.pid)).size < S.set.orderK) list = pool(true);
  const out = [], pids = new Set(), froms = new Set();
  for (const t of shuffle(list)) { if (pids.has(t.pid) || froms.has(t.from)) continue; out.push(t); pids.add(t.pid); froms.add(t.from); if (out.length === S.set.orderK) break; }
  sortGame = { items: out, placed: [], checked: false, key: selKey() + S.set.orderK };
}
function renderSort() {
  if (!sortGame || sortGame.key !== selKey() + S.set.orderK) newSort();
  const g = sortGame, size = g.items.length;
  const correct = g.items.slice().sort((a, b) => D(a.from) - D(b.from) || a.n - b.n);
  view().innerHTML = `
    <h2 class="section-title">Training</h2>
    ${trainSeg('sort')}
    <p class="section-sub">Tippe die Namen in der Reihenfolge ihres Amtsantritts an – vom frühesten zum spätesten.</p>
    <div class="chips">${[4, 5, 7].map(s => `<button data-act="size" data-s="${s}" class="chip ${S.set.orderK === s ? 'on' : ''}">${s} Namen</button>`).join('')}</div>
    ${rangeChips()}
    ${size < S.set.orderK ? `<div class="sel-info" style="color:var(--red)">Zu wenige Personen in der Auswahl – nur ${size} Namen.</div>` : ''}
    <div class="slots">${Array.from({ length: size }, (_, i) => {
      const t = g.placed[i];
      let cls = t ? 'filled' : '', real = '';
      if (g.checked && t) { cls += correct[i] === t ? ' ok' : ' no'; real = `<span class="real">${fmtShort(t.from)}</span>`; }
      return `<div class="slot ${cls}" ${t && !g.checked ? `data-act="unplace" data-i="${i}"` : ''}><span class="pos">${i + 1}</span><span class="nm">${t ? `${esc(t.p.full)}<small>${SERIES[t.series].short}</small>` : '<span class="muted" style="font-weight:600">frei</span>'}</span>${real}</div>`;
    }).join('')}</div>
    <div class="pool" ${g.checked ? 'style="display:none"' : ''}>${g.items.map(t => `<button class="pill ${g.placed.includes(t) ? 'used' : ''}" data-act="place" data-id="${t.id}">${esc(t.p.full)}<small>${SERIES[t.series].short}</small></button>`).join('')}</div>
    <div id="sortFb" class="mt"></div>
    ${g.checked ? `<button class="btn dark block" data-act="newSort">Neue Runde →</button>`
      : `<div class="btn-row"><button class="btn" data-act="undo" ${g.placed.length ? '' : 'disabled'}>↶ Zurück</button><button class="btn gold" data-act="check" ${g.placed.length === size ? '' : 'disabled'}>Prüfen</button></div>`}`;
  if (g.checked) {
    const ok = g.placed.every((t, i) => t === correct[i]);
    $('#sortFb').innerHTML = `<div class="box ${ok ? 'fb-ok' : 'fb-warn'}" style="margin-bottom:16px">
      <div style="font-weight:900;text-transform:uppercase">${ok ? '✓ Perfekte Reihenfolge!' : 'Richtige Reihenfolge:'}</div>
      ${ok ? '' : `<ol style="margin:8px 0 0;padding-left:22px;line-height:1.6">${correct.map(t => `<li><b>${esc(t.p.full)}</b> <span class="muted" style="font-family:var(--mono);font-size:13px">${shortNo(t)} · ab ${fmtShort(t.from)}</span></li>`).join('')}</ol>`}
    </div>`;
  }
  A.place = el => { const t = T[el.dataset.id]; if (!g.checked && !g.placed.includes(t)) g.placed.push(t); rerender(); };
  A.unplace = el => { g.placed.splice(+el.dataset.i, 1); rerender(); };
  A.size = el => { S.set.orderK = +el.dataset.s; save(); newSort(); rerender(); };
  bindRange(() => { newSort(); rerender(); });
  A.undo = () => { g.placed.pop(); rerender(); };
  A.check = () => {
    g.checked = true;
    const ok = g.placed.every((t, i) => t === correct[i]);
    S.order.rounds++; if (ok) S.order.perfect++;
    g.placed.forEach((t, i) => record(t.id, t === correct[i], 'order'));
    rerender();
  };
  A.newSort = () => { newSort(); renderSort(); window.scrollTo({ top: 0 }); };
}

/* ═════════ Training: Marathon (Durchlauf & Kette) ═════════ */
const maraModeSeg = () => `<div class="mini-h">Variante</div><div class="chips">
  <button class="chip ${S.set.maraMode === 'run' ? 'on' : ''}" data-act="mm" data-m="run">Durchlauf</button>
  <button class="chip ${S.set.maraMode === 'chain' ? 'on' : ''}" data-act="mm" data-m="chain">Kette</button></div>`;
const bindMaraMode = () => { A.mm = el => { S.set.maraMode = el.dataset.m; save(); renderMarathon(); }; };
const maraQ = t => `<div class="mara-q"><span class="num-badge">${t.n}</span><span><small>${esc(EPOCHS.find(e => e.id === t.epoch).name)}</small>Wer war <b>${esc(numLabel(t))}</b>?${t.title && t.series === 'rk' ? `<small style="margin-top:4px">Titel: ${esc(t.title)}</small>` : ''}</span></div>`;
const wrongMsg = pid => {
  if (!pid) return '✗ Nicht erkannt – Tippfehler?';
  const ts = TERMS.filter(x => x.pid === pid);
  return `✗ ${P[pid].full} war ${ts.map(shortNo).join(' & ')}`;
};
const shake = input => { input.value = ''; input.classList.remove('shake'); void input.offsetWidth; input.classList.add('shake'); };
function bindSugg(input, box, onPick) {
  input.addEventListener('input', () => {
    if (!S.set.suggest) { box.innerHTML = ''; return; }
    box.innerHTML = suggestions(input.value).map(p => `<button type="button" class="chip" data-act="sugPick" data-n="${esc(p.full)}">${esc(p.full)}</button>`).join('');
  });
  A.sugPick = el => onPick(el.dataset.n);
}
const hintText = (t, h) => h === 1 ? `Amtszeit: ${years(t)}`
  : h === 2 ? `Initialen: ${t.p.first.split(/[\s-]/).map(w => w[0] + '.').join(' ')} ${t.p.last.replace(/^(von|de)\s+/i, '')[0]}.`
  : `Beginnt mit: ${t.p.last.replace(/^(von|de)\s+/i, '').slice(0, 3)}…`;

let mara = null;
function newMarathon() { mara = { key: selKey(), seq: pool(true), i: 0, errors: 0, hints: 0, shown: 0, hint: 0, triesHere: 0, start: 0, end: 0, gaveUp: false, log: [] }; }
function startClock(m) {
  if (!m.start) m.start = Date.now();
  if (!timers.length) timers.push(setInterval(() => { const t = $('#mTime'); if (t) t.textContent = fmtTime(Date.now() - m.start); }, 500));
}
function renderMarathon() {
  if (S.set.maraMode === 'chain') return renderChain();
  clearTimers();
  if (!mara || mara.key !== selKey()) newMarathon();
  const m = mara;
  if (m.end) return renderMarathonResult();
  const t = m.seq[m.i];
  const best = S.mara.best[m.key];
  view().innerHTML = `
    <h2 class="section-title">Training</h2>
    ${trainSeg('marathon')}
    ${maraModeSeg()}
    <p class="section-sub">Durchlauf: Nenne alle gewählten Ämter der Reihe nach – Fehler werden gezählt. Nachname reicht, wenn er eindeutig ist.</p>
    ${rangeChips(true)}
    <div class="stats" style="margin-top:0">
      <div class="stat"><div class="v" id="mTime">${m.start ? fmtTime(Date.now() - m.start) : '0:00'}</div><div class="l">Zeit</div></div>
      <div class="stat gold"><div class="v">${m.i}/${m.seq.length}</div><div class="l">Geschafft</div></div>
      <div class="stat red"><div class="v" id="mErr">${m.errors}</div><div class="l">Fehler</div></div>
    </div>
    ${best && best.time ? `<div class="small muted center" style="margin-top:8px;font-family:var(--mono)">Rekord: ${fmtTime(best.time)}${best.clean ? ' (fehlerfrei)' : ` (${best.err} Fehler)`}</div>` : ''}
    <div class="box mt">
      ${maraQ(t)}
      ${m.hint ? `<div class="hint">${esc(hintText(t, m.hint))}</div>` : ''}
      <form id="mForm" autocomplete="off"><input class="search" id="mIn" type="text" placeholder="Name eingeben…" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go"></form>
      <div class="sugg" id="sugg"></div>
      <div class="btn-row">
        <button class="btn sm" data-act="mHint">Tipp</button>
        <button class="btn sm" data-act="mSkip">Auflösen</button>
        <button class="btn sm ${S.set.suggest ? 'gold' : ''}" data-act="mSug">Vorschläge ${S.set.suggest ? 'an' : 'aus'}</button>
      </div>
      <button class="btn sm red block mt" data-act="mQuit">${IC.flag} Aufgeben</button>
    </div>
    ${m.log.length ? `<div class="box mt"><span class="eyebrow">Bisher</span><div class="mlog">${m.log.slice().reverse().map(e => `<span class="mchip ${e.ok ? '' : 'miss'}"><b>${shortNo(T[e.id])}</b> ${esc(T[e.id].p.last)}</span>`).join('')}</div></div>` : ''}`;
  const input = $('#mIn');
  bindMaraMode();
  bindRange(() => { newMarathon(); rerender(); });
  const submit = raw => {
    const r = matchName(raw);
    if (r.kind === 'empty') return;
    startClock(m);
    if (r.kind === 'amb') { toast('Mehrdeutig – bitte genauer (z. B. mit Vornamen)', 2200); return; }
    if (r.kind === 'first') { toast('Bitte mit Nachnamen', 2000); return; }
    if (r.kind === 'ok' && r.pid === t.pid) return advance(true);
    if (r.kind === 'none') { toast(wrongMsg(null), 2000); shake(input); return; }
    m.errors++; m.triesHere++;
    const confT = TERMS.find(x => x.pid === r.pid && x.series === t.series) || TERMS.find(x => x.pid === r.pid);
    record(t.id, false, 'mara', confT && confT.id);
    toast(wrongMsg(r.pid), 2400);
    shake(input); $('#sugg').innerHTML = '';
    $('#mErr').textContent = m.errors;
  };
  const advance = (ok, revealed) => {
    startClock(m);
    const clean = ok && m.triesHere === 0 && m.hint === 0;
    if (revealed) { m.errors++; m.shown++; record(t.id, false, 'mara'); toast(`${numLabel(t)}: ${t.p.full}`, 2200); }
    else if (m.triesHere === 0) record(t.id, clean, 'mara'); // falsche Versuche sind schon verbucht
    if (m.hint) m.hints++;
    m.log.push({ id: t.id, ok: clean });
    m.i++; m.hint = 0; m.triesHere = 0;
    if (m.i >= m.seq.length) m.end = Date.now();
    renderMarathon();
    const ni = $('#mIn'); if (ni) ni.focus();
  };
  bindSugg(input, $('#sugg'), submit);
  $('#mForm').onsubmit = e => { e.preventDefault(); submit(input.value); };
  A.mHint = () => { if (m.hint < 3) m.hint++; renderMarathon(); };
  A.mSkip = () => advance(false, true);
  A.mSug = () => { S.set.suggest = !S.set.suggest; save(); renderMarathon(); };
  A.mQuit = () => confirmSheet({ eyebrow: 'Marathon', title: 'Wirklich aufgeben?', text: `Du hast ${m.i} von ${m.seq.length} geschafft. Der Lauf wird beendet und zählt nicht als abgeschlossen.`, ok: 'Aufgeben', cancel: 'Weiterlaufen',
    fn: () => { m.gaveUp = true; m.end = Date.now(); if (!m.start) m.start = m.end; renderMarathon(); } });
  setTimeout(() => input.focus(), 50);
  if (m.start) startClock(m);
}
function renderMarathonResult() {
  clearTimers();
  const m = mara, time = m.end - m.start;
  const perfect = !m.gaveUp && m.errors === 0 && m.hints === 0 && m.shown === 0;
  if (!m.saved) {
    m.saved = true;
    if (!m.gaveUp) {
      S.mara.runs++;
      const b = S.mara.best[m.key];
      if (!b || (perfect && !b.clean) || (perfect === !!b.clean && time < b.time)) { S.mara.best[m.key] = { time, err: m.errors, clean: perfect }; m.record = true; }
      if (perfect && m.seq.length >= 10) { const avg = time / 1000 / m.seq.length; if (S.mara.cleanAvg == null || avg < S.mara.cleanAvg) S.mara.cleanAvg = +avg.toFixed(2); }
    }
    save();
  }
  const missed = m.log.filter(e => !e.ok).map(e => T[e.id]);
  const rest = m.gaveUp ? m.seq.slice(m.i) : [];
  const row = t => `<button class="row" data-act="pres" data-id="${t.id}"><span class="num-badge sm">${t.n}</span><span class="info"><div class="nm">${esc(t.p.full)}</div><div class="yr">${esc(SERIES[t.series].label)} · ${years(t)}</div></span></button>`;
  view().innerHTML = `
    <h2 class="section-title">Training</h2>
    ${trainSeg('marathon')}
    <div class="box center">
      <span class="eyebrow ${m.gaveUp ? 'red' : ''}">${m.gaveUp ? 'Aufgegeben' : 'Marathon beendet'}</span>
      <div class="result-big">${m.gaveUp ? `${m.i}/${m.seq.length}` : fmtTime(time)}</div>
      <p style="font-weight:800;font-size:18px;margin:12px 0 0">${m.gaveUp ? `Nach ${fmtTime(time)} · ${m.errors} Fehler` : perfect ? (m.record ? 'Fehlerfrei – neuer Rekord!' : 'Fehlerfrei! Respekt.') : `${m.errors} Fehler · ${missed.length} nicht auf Anhieb`}</p>
    </div>
    ${missed.length ? `<div class="box"><span class="eyebrow">Üben</span><div class="list">${missed.map(row).join('')}</div></div>` : ''}
    ${rest.length ? `<div class="box"><span class="eyebrow">Noch offen</span><div class="list">${rest.slice(0, 8).map(row).join('')}</div>${rest.length > 8 ? `<p class="note">… und ${rest.length - 8} weitere</p>` : ''}</div>` : ''}
    <button class="btn red block mt" data-act="maraAgain">Nochmal laufen</button>`;
  A.maraAgain = () => { newMarathon(); renderMarathon(); };
}
let chain = null;
function newChain() { chain = { key: selKey(), seq: pool(true), i: 0, round: 1, far: 0, reveal: null, done: false }; }
function renderChain() {
  clearTimers();
  if (!chain || chain.key !== selKey()) newChain();
  const g = chain;
  const best = S.mara.chainBest[g.key] || 0;
  const head = `
    <h2 class="section-title">Training</h2>
    ${trainSeg('marathon')}
    ${maraModeSeg()}
    <p class="section-sub">Kette: So weit du kommst. Beim ersten Fehler siehst du die nächsten 3 – dann geht's von vorne los.</p>
    ${rangeChips(true)}
    <div class="stats" style="margin-top:0">
      <div class="stat"><div class="v">${g.round}</div><div class="l">Runde</div></div>
      <div class="stat gold"><div class="v">${g.i}/${g.seq.length}</div><div class="l">Diese Runde</div></div>
      <div class="stat red"><div class="v">${Math.max(best, g.far)}</div><div class="l">Rekord</div></div>
    </div>`;
  const soFar = g.i ? `<div class="box mt"><span class="eyebrow">Deine Kette</span><div class="mlog">${g.seq.slice(0, g.i).map(t => `<span class="mchip"><b>${shortNo(t)}</b> ${esc(t.p.last)}</span>`).join('')}</div></div>` : '';
  bindMaraMode();
  bindRange(() => { newChain(); rerender(); });
  if (g.done) {
    view().innerHTML = head + `
      <div class="box mt center fb-ok"><span class="eyebrow">Kette komplett</span>
        <div class="result-big">${g.seq.length}/${g.seq.length}</div>
        <p style="font-weight:800;font-size:18px;margin:12px 0 0">${g.round === 1 ? 'Im ersten Anlauf – stark!' : `Geschafft in ${g.round} Runden.`}</p></div>
      <button class="btn red block mt" data-act="cAgain">Neue Kette</button>`;
    A.cAgain = () => { newChain(); renderChain(); };
    return;
  }
  if (g.reveal !== null) {
    const next = g.seq.slice(g.reveal, g.reveal + 3);
    view().innerHTML = head + `
      <div class="box mt fb-warn"><span class="eyebrow red">Hier hakt's</span>
        <h3 class="sub-h">Merke dir die nächsten ${next.length}:</h3>
        <div class="list">${next.map((t, k) => `<div class="row chain-next ${k === 0 ? 'first' : ''}"><span class="num-badge sm">${t.n}</span><span class="info"><div class="nm">${esc(t.p.full)}</div><div class="yr">${esc(SERIES[t.series].label)} · ${years(t)} · ${esc(PARTIES[t.party].name)}</div></span></div>`).join('')}</div></div>
      <button class="btn dark block mt" data-act="cRestart">↻ Von vorne beginnen</button>
      ${soFar}`;
    A.cRestart = () => { g.i = 0; g.reveal = null; g.round++; renderChain(); window.scrollTo({ top: 0 }); };
    return;
  }
  const t = g.seq[g.i];
  view().innerHTML = head + `
    <div class="box mt">
      ${maraQ(t)}
      <form id="cForm" autocomplete="off"><input class="search" id="cIn" type="text" placeholder="Name eingeben…" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go"></form>
      <div class="sugg" id="sugg"></div>
      <div class="btn-row">
        <button class="btn sm red" data-act="cDunno">Weiß nicht</button>
        <button class="btn sm ${S.set.suggest ? 'gold' : ''}" data-act="cSug">Vorschläge ${S.set.suggest ? 'an' : 'aus'}</button>
      </div>
    </div>
    ${soFar}`;
  const input = $('#cIn');
  const fail = () => { g.reveal = g.i; renderChain(); window.scrollTo({ top: 0 }); };
  const submit = raw => {
    const r = matchName(raw);
    if (r.kind === 'empty') return;
    if (r.kind === 'amb') { toast('Mehrdeutig – bitte genauer (z. B. mit Vornamen)', 2200); return; }
    if (r.kind === 'first') { toast('Bitte mit Nachnamen', 2000); return; }
    if (r.kind === 'none') { toast(wrongMsg(null), 2000); shake(input); return; }
    if (r.pid === t.pid) {
      if (g.i >= g.far) record(t.id, true, 'mara'); // nur neues Terrain zählt für den Lernstand
      g.i++; g.far = Math.max(g.far, g.i);
      if (g.far > (S.mara.chainBest[g.key] || 0)) S.mara.chainBest[g.key] = g.far;
      S.mara.chain = Math.max(S.mara.chain, g.far);
      if (g.i >= g.seq.length) g.done = true;
      save(); renderChain();
      const ni = $('#cIn'); if (ni) ni.focus();
      return;
    }
    toast(wrongMsg(r.pid), 2400);
    const confT = TERMS.find(x => x.pid === r.pid && x.series === t.series) || TERMS.find(x => x.pid === r.pid);
    record(t.id, false, 'mara', confT && confT.id);
    fail();
  };
  bindSugg(input, $('#sugg'), submit);
  $('#cForm').onsubmit = e => { e.preventDefault(); submit(input.value); };
  A.cDunno = () => { record(t.id, false, 'mara'); fail(); };
  A.cSug = () => { S.set.suggest = !S.set.suggest; save(); renderChain(); };
  setTimeout(() => input.focus(), 50);
}

/* ═════════ Lexikon, Zeitstrahl, Statistik ═════════ */
const lexSeg = active => `<div class="seg">
  <button data-route="lexikon" class="${active === 'lexikon' ? 'on' : ''}">${IC.list} Liste</button>
  <button data-route="timeline" class="${active === 'timeline' ? 'on' : ''}">${IC.timeline} Zeit</button>
  <button data-route="stats" class="${active === 'stats' ? 'on' : ''}">${IC.stats} Statistik</button></div>`;
function matches(t, q) {
  q = q.trim();
  if (!q) return true;
  if (/^\d{1,2}$/.test(q)) return t.n === +q;
  if (/^\d{4}$/.test(q)) { const y = +q; return yr(t.from) <= y && (t.to ? yr(t.to) : 9999) >= y; }
  const hay = canon([t.p.full, t.p.alias.join(' '), t.party, t.title || '', SERIES[t.series].label, t.p.place, t.facts.join(' ')].join(' '));
  return canon(q).split(' ').every(w => hay.includes(w));
}
let lexQuery = '';
function renderLexikon() {
  view().innerHTML = `
    <h2 class="section-title">Lexikon</h2>
    ${lexSeg('lexikon')}
    <input class="search" id="q" type="search" placeholder="Name, Nummer, Jahr, Stichwort…" value="${esc(lexQuery)}" autocomplete="off">
    <div class="list" id="lexList"></div>`;
  const draw = () => {
    let html = '';
    for (const ep of EPOCHS) {
      let epHtml = '';
      for (const s of SECTIONS.filter(x => x.epoch === ep.id)) {
        const items = TERMS.filter(t => t.sec === s.id && matches(t, lexQuery));
        if (!items.length) continue;
        epHtml += `<div class="era-sep"><span>${esc(s.name)}</span></div>
          <div class="era-act"><span class="muted small">${items.length === TERMS.filter(t => t.sec === s.id).length ? `Nr. ${items[0].n}–${items[items.length - 1].n}` : `${items.length} Treffer`}</span>
            <button class="chip" data-act="secGo" data-go="cards" data-s="${s.id}">Lernen</button>
            <button class="chip" data-act="secGo" data-go="quiz" data-s="${s.id}">Quiz</button></div>`;
        epHtml += items.map(t => `
          <button class="row" data-act="pres" data-id="${t.id}">
            <span class="num-badge sm">${t.n}</span>
            <span class="info"><div class="nm">${esc(t.p.full)}</div><div class="yr">${years(t)} · ${esc(PARTIES[t.party].name)}</div></span>
            ${pips(t.id)}
          </button>`).join('');
      }
      if (epHtml) html += `<div class="epoch-h">${esc(ep.name)}<small>${ep.years}</small></div>${epHtml}`;
    }
    $('#lexList').innerHTML = html || '<p class="muted center">Nichts gefunden.</p>';
  };
  A.secGo = el => {
    S.set.sections = [el.dataset.s]; S.set.weak = false; save();
    if (el.dataset.go === 'quiz') { if (pool().length < 4) toast('Kleiner Abschnitt – Antworten kommen auch aus anderen'); quiz = null; } else cur = null;
    go(el.dataset.go);
  };
  $('#q').addEventListener('input', e => { lexQuery = e.target.value; draw(); });
  draw();
}
const ERAS = [['1918-01-01', 'Weimarer Republik'], ['1933-01-30', 'NS-Zeit'], ['1945-05-24', 'Besatzungszeit'], ['1949-05-23', 'Bundesrepublik & DDR'], ['1990-10-03', 'Vereintes Deutschland']];
function renderTimeline() {
  const maxD = Math.max(...TERMS.map(days));
  const items = [...TERMS.map(t => ({ k: 't', d: D(t.from), t })), ...EVENTS.map(e => ({ k: 'e', d: D(e[0]), e }))]
    .sort((a, b) => a.d - b.d || (a.k === 'e' ? -1 : 1));
  let era = 0, html = '';
  for (const it of items) {
    while (era < ERAS.length && D(ERAS[era][0]) <= it.d) { html += `<div class="tl-era"><span>${esc(ERAS[era][1])}</span></div>`; era++; }
    if (it.k === 'e') { html += `<div class="tl-ev"><span class="tl-dia"></span><span class="tl-y">${it.e[0].slice(0, 4)}</span><span class="tl-t">${esc(it.e[1])}</span></div>`; continue; }
    const t = it.t, p = PARTIES[t.party];
    html += `
      <button class="tl-p" data-act="pres" data-id="${t.id}">
        <span class="num-badge sm">${t.n}</span>
        <span class="tl-body">
          <span class="tl-name">${esc(t.p.full)}</span>
          <span class="tl-years">${esc(SERIES[t.series].label)} · ${years(t)} · ${fmtDur(days(t))}</span>
          <span class="tl-bar" style="width:${Math.max(3, 100 * days(t) / maxD).toFixed(1)}%;background:${p.color}"></span>
        </span>
      </button>`;
  }
  const used = [...new Set(TERMS.map(t => t.party))];
  view().innerHTML = `
    <h2 class="section-title">Zeitstrahl</h2>
    ${lexSeg('timeline')}
    <p class="section-sub">Balkenlänge = Dauer der Amtszeit, Farbe = Partei.</p>
    <div class="legend-parties">${used.map(partyTag).join('')}</div>
    <div class="tl">${html}<div class="tl-end">■ heute</div></div>`;
}
function renderStats() {
  const persons = Object.values(P);
  const count = (arr, key) => { const m = new Map(); arr.forEach(x => { const k = key(x); if (!m.has(k)) m.set(k, []); m.get(k).push(x); }); return [...m.entries()].map(([k, v]) => ({ k, v, n: v.length })).sort((a, b) => b.n - a.n || a.k.localeCompare(b.k)); };
  const bars = (rows, o = {}) => { const max = Math.max(...rows.map(r => r.n), 1); return `<div class="sbars ${o.wide ? 'wide' : ''}">${rows.map(r => `
    <div class="sbar"><div class="sb-l">${esc(r.k)}</div>
      <div class="sb-track"><div class="sb-fill ${o.cls || ''}" style="width:${Math.max(4, 100 * r.n / max)}%;${r.c ? 'background:' + r.c : ''}"></div></div>
      <div class="sb-v">${o.fmt ? o.fmt(r.n) : r.n}</div>
      ${o.names ? `<div class="sb-names">${r.v.map(x => esc(x.full || x)).join(' · ')}</div>` : ''}</div>`).join('')}</div>`; };
  const firstNames = count(persons, p => p.first.split(' ')[0]).filter(r => r.n > 1);
  const parties = count(TERMS, t => t.party).map(r => ({ ...r, k: PARTIES[r.k].name, c: PARTIES[r.k].color }));
  const partyYears = parties.map(r => ({ k: r.k, c: r.c, n: Math.round(r.v.reduce((s, t) => s + days(t), 0) / 365.25) })).sort((a, b) => b.n - a.n);
  const ages = TERMS.map(t => ({ t, a: ageAt(t.p.born, t.from) }));
  const avgAge = (ages.reduce((s, x) => s + x.a, 0) / ages.length).toFixed(1).replace('.', ',');
  const youngest = ages.slice().sort((a, b) => a.a - b.a).slice(0, 4);
  const oldest = ages.slice().sort((a, b) => b.a - a.a).slice(0, 4);
  const buckets = [['unter 50', 0, 49], ['50–59', 50, 59], ['60–69', 60, 69], ['70+', 70, 120]].map(([k, lo, hi]) => { const v = ages.filter(x => x.a >= lo && x.a <= hi); return { k, v: v.map(x => x.t.p.last), n: v.length }; });
  const avgSec = SECTIONS.map(s => { const a = ages.filter(x => x.t.sec === s.id); return { k: s.short, n: Math.round(a.reduce((s2, x) => s2 + x.a, 0) / a.length) }; });
  const regions = count(persons, p => p.region);
  const longest = TERMS.slice().sort((a, b) => days(b) - days(a))[0];
  const shortest = TERMS.slice().sort((a, b) => days(a) - days(b))[0];
  const oldestT = oldest[0], youngestT = youngest[0];
  const longList = TERMS.slice().sort((a, b) => days(b) - days(a)).slice(0, 5).map(t => ({ k: `${t.p.last} (${SERIES[t.series].short})`, n: days(t) }));
  const pChip = t => `<button class="chip" data-act="pres" data-id="${t.id}">${esc(t.p.full)} · ${TERMS.filter(x => x.pid === t.pid).map(shortNo).join(' / ')}</button>`;
  const multi = TERMS.filter(t => TERMS.filter(x => x.pid === t.pid).length > 1 && TERMS.find(x => x.pid === t.pid) === t);
  const kpi = (v, l, cls = '') => `<div class="stat ${cls}"><div class="v">${v}</div><div class="l">${l}</div></div>`;
  view().innerHTML = `
    <h2 class="section-title">Statistik</h2>
    ${lexSeg('stats')}
    <div class="stats" style="margin-top:0">${kpi(N, 'Amtszeiten', 'gold')}${kpi(persons.length, 'Personen')}${kpi(avgAge, 'Ø Alter', 'red')}</div>
    <section class="box mt"><span class="eyebrow">Vornamen</span><h3 class="sub-h">Häufigste Vornamen</h3>${bars(firstNames, { names: true })}
      <p class="note">Gezählt wird der erste Vorname jeder Person (Kurt Georg Kiesinger = Kurt).</p></section>
    <section class="box mt"><span class="eyebrow">Parteien</span><h3 class="sub-h">Amtszeiten nach Partei</h3>${bars(parties)}
      <h3 class="sub-h mt">Jahre an der Spitze</h3>${bars(partyYears, { fmt: n => n ? n + ' J.' : '< 1 J.' })}
      <p class="note">Ämter laufen teils parallel (z. B. Kanzler und Präsident), daher ergeben die Jahre zusammen mehr als 107.</p></section>
    <section class="box mt"><span class="eyebrow">Alter</span><h3 class="sub-h">Alter bei Amtsantritt</h3>${bars(buckets, { fmt: n => n + '×', names: true })}
      <div class="two mt">
        <div><div class="mini-h">Jüngste</div>${youngest.map(x => `<div class="rec"><b>${x.a}</b> ${esc(x.t.p.last)} <span class="muted">${SERIES[x.t.series].short}</span></div>`).join('')}</div>
        <div><div class="mini-h">Älteste</div>${oldest.map(x => `<div class="rec"><b>${x.a}</b> ${esc(x.t.p.last)} <span class="muted">${SERIES[x.t.series].short}</span></div>`).join('')}</div>
      </div>
      <h3 class="sub-h mt">Durchschnitt je Abschnitt</h3>${bars(avgSec, { cls: 'G', wide: true })}</section>
    <section class="box mt"><span class="eyebrow">Herkunft</span><h3 class="sub-h">Geburtsort (heutiges Land)</h3>${bars(regions, { names: true, wide: true })}
      <p class="note">„Ausland“: heute Polen, Russland oder Österreich (z. B. Hindenburg in Posen, Hitler in Braunau, Köhler in Skierbieszów).</p></section>
    <section class="box mt"><span class="eyebrow">Amtszeit</span><h3 class="sub-h">Rekorde</h3>
      <div class="recs">
        <div class="rec-box"><div class="rv">${(days(longest) / 365.25).toFixed(1).replace('.', ',')} J.</div><div class="rl">Längste Amtszeit<br><b>${esc(longest.p.full)}</b> (${esc(SERIES[longest.series].short)})</div></div>
        <div class="rec-box"><div class="rv">${days(shortest)} T.</div><div class="rl">Kürzeste Amtszeit<br><b>${esc(shortest.p.full)}</b></div></div>
        <div class="rec-box"><div class="rv">${oldestT.a}</div><div class="rl">Ältester bei Amtsantritt<br><b>${esc(oldestT.t.p.full)}</b></div></div>
        <div class="rec-box"><div class="rv">${youngestT.a}</div><div class="rl">Jüngster bei Amtsantritt<br><b>${esc(youngestT.t.p.full)}</b></div></div>
      </div>
      <h3 class="sub-h mt">Längste Amtszeiten</h3>${bars(longList, { cls: 'R', wide: true, fmt: n => (n / 365.25).toFixed(1).replace('.', ',') + ' J' })}</section>
    <section class="box mt"><span class="eyebrow">Mehrfach</span><h3 class="sub-h">Mehrere Amtszeiten: ${multi.length}</h3>
      <div class="chipwrap">${multi.map(pChip).join('')}</div>
      <p class="note">Marx und Müller waren je zweimal Reichskanzler; Stoph, Ulbricht, Honecker und Krenz hatten Staats-, Regierungs- oder Parteiämter.</p></section>
    <section class="box mt"><span class="eyebrow">Kurioses</span><h3 class="sub-h">Gut zu wissen</h3>
      <ul class="facts">${TRIVIA.map(x => `<li>${esc(x)}</li>`).join('')}</ul></section>`;
}

/* ═════════ Orden ═════════ */
const nSec = () => SECTIONS.filter(s => TERMS.filter(t => t.sec === s.id).every(t => lvl(t.id) === 5)).length;
const BADGES = [
  { name: 'Fleißarbeit', desc: 'Antworten insgesamt', tiers: [100, 500, 2000], val: () => S.total, glyph: 'Σ' },
  { name: 'Grundkenntnis', desc: 'Amtszeiten mindestens auf Level 3', tiers: [10, 30, N], val: () => TERMS.filter(t => lvl(t.id) >= 3).length, glyph: 'III' },
  { name: 'Meisterbrief', desc: 'Amtszeiten auf Level 5', tiers: [5, 25, N], val: () => TERMS.filter(t => lvl(t.id) === 5).length, glyph: 'V' },
  { name: 'Epochenkenner', desc: 'Abschnitte komplett auf Level 5', tiers: [1, 4, SECTIONS.length], val: nSec, glyph: '§' },
  { name: 'Prüfling', desc: 'Quizfragen beantwortet', tiers: [50, 250, 1000], val: () => S.quiz.q, glyph: '?' },
  { name: 'Bestnote', desc: 'Perfekte Quizrunden (10/10)', tiers: [1, 5, 20], val: () => S.quiz.perfect, glyph: '10' },
  { name: 'Ordnungsamt', desc: 'Richtig geordnete Runden', tiers: [5, 25, 100], val: () => S.order.perfect, glyph: '1·2' },
  { name: 'Langstrecke', desc: 'Beendete Marathon-Durchläufe', tiers: [1, 5, 20], val: () => S.mara.runs, glyph: 'M' },
  { name: 'Fehlerfrei', desc: 'Fehlerfreier Durchlauf mit mindestens 10 Einträgen, ohne Tipp und Auflösen', tiers: [1, 2, 3],
    val: () => S.mara.cleanAvg == null ? 0 : S.mara.cleanAvg <= 4 ? 3 : S.mara.cleanAvg <= 8 ? 2 : 1, glyph: '0',
    prog: () => S.mara.cleanAvg == null ? 'noch keiner' : `${String(S.mara.cleanAvg).replace('.', ',')} s/Eintrag`,
    tierText: ['geschafft', 'höchstens 8 s je Eintrag', 'höchstens 4 s je Eintrag'] },
  { name: 'Kettenglied', desc: 'Längste Kette im Marathon', tiers: [10, 25, N], val: () => S.mara.chain, glyph: '∞' },
  { name: 'Einzelkämpfer', desc: 'Abgeschlossene Einzeltrainings', tiers: [3, 15, 50], val: () => S.single, glyph: '1' },
  { name: 'Dranbleiber', desc: 'Tage-Serie (Bestwert)', tiers: [3, 7, 30], val: () => S.streak.best, glyph: 'T' }
];
const TIER = ['Bronze', 'Silber', 'Gold'];
const tierOf = b => { const v = b.val(); return b.tiers.filter(x => v >= x).length; };
const badgeProgress = b => { if (b.prog) return b.prog(); const v = b.val(), t = tierOf(b); return t >= 3 ? `${v} · Gold` : `${v}/${b.tiers[t]}`; };
function showBadge(i) {
  const b = BADGES[i], v = b.val(), tr = tierOf(b);
  openSheet(`<span class="eyebrow">Orden</span>
    <h3 class="section-title" style="font-size:22px">${esc(b.name)}</h3>
    <p class="section-sub">${esc(b.desc)}</p>
    <div class="tiers">${TIER.map((n, k) => `<div class="tier-row ${k < tr ? 'got' : ''}"><span class="disc ${k < tr ? 't' + (k + 1) : ''}">${esc(b.glyph)}</span>
      <span><b>${n}</b><br><span class="small" style="font-family:var(--mono)">${b.tierText ? esc(b.tierText[k]) : `${Math.min(v, b.tiers[k])}/${b.tiers[k]}`}</span></span>
      ${k < tr ? '<span class="tick">✓</span>' : ''}</div>`).join('')}</div>`);
}

/* ═════════ Routen & Start ═════════ */
const ROUTES = { home: renderHome, cards: renderCards, quiz: renderQuiz, sort: renderSort, marathon: renderMarathon, lexikon: renderLexikon, timeline: renderTimeline, stats: renderStats, errors: renderErrors, drill: renderDrill };

function intro() {
  const el = $('#intro');
  if (!el) return;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seq = TERMS.filter(t => t.series === 'rk' || t.series === 'bk').sort((a, b) => D(a.from) - D(b.from));
  const T0 = performance.now(), C_START = 2550, C_END = 3950, OUT = reduce ? 1200 : 4400;
  let raf, done = false, last = -1, finished = false;
  const tick = now => {
    const t = now - T0;
    if (t >= C_START && !done) {
      const k = Math.min(1, (t - C_START) / (C_END - C_START));
      const e = 1 - Math.pow(1 - k, 3);
      const i = Math.min(seq.length - 1, Math.round(e * (seq.length - 1)));
      if (i !== last) { last = i; const x = seq[i]; $('#inNo').textContent = SERIES[x.series].short; $('#inNum').textContent = x.n; $('#inName').textContent = x.p.full; $('#inYears').textContent = years(x); }
      if (k >= 1) { done = true; $('.in-counter').classList.add('done'); }
    }
    if (t < OUT) raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);
  const finish = fast => {
    if (finished) return; finished = true;
    cancelAnimationFrame(raf);
    if (fast) el.style.transitionDuration = '.35s';
    el.classList.add('out');
    setTimeout(() => { el.remove(); document.body.classList.remove('intro-on'); }, fast ? 380 : 620);
  };
  const t1 = setTimeout(() => finish(false), OUT);
  el.addEventListener('click', () => { clearTimeout(t1); finish(true); });
}

function init() {
  S.set.sections = S.set.sections.filter(id => SEC[id]);
  if (!S.set.sections.length) S.set.sections = SECTIONS.map(s => s.id);
  $('#tabbar').innerHTML = TABS.map(([r, l, ic]) => `<button data-route="${r}" class="tab"><span class="ti">${ic}</span><span>${l}</span></button>`).join('');
  const topbar = $('.topbar');
  const setHead = () => document.documentElement.style.setProperty('--head-h', topbar.offsetHeight + 'px');
  setHead(); window.addEventListener('resize', setHead); window.addEventListener('load', setHead);
  window.addEventListener('orientationchange', () => setTimeout(setHead, 300));
  if (window.ResizeObserver) new ResizeObserver(setHead).observe(topbar);
  setTimeout(setHead, 600);
  window.addEventListener('hashchange', () => { const r = location.hash.slice(1); if (ROUTES[r] && r !== curRoute) go(r); });
  const start = location.hash.slice(1);
  go(ROUTES[start] && start !== 'drill' ? start : 'home');
  intro();
  if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}
document.addEventListener('DOMContentLoaded', init);
