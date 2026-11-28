// Castalia icon browser. No framework: one index, lazily loaded drawing sets, string-rendered grid.
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const DIRS = { o16: 'ui-16', o20: 'ui-20', o24: 'ui', o48: 'display', s16: 'ui-solid-16', s20: 'ui-solid-20', s24: 'ui-solid' };
const SIZES = [16, 20, 24, 48];
const RENDERED_STROKE = { 16: 1.5, 20: 1.5, 24: 1.5, 48: 2.5 };
const SPECIMENS = ['bell', 'folder', 'camera', 'heart', 'lock', 'mail', 'compass', 'calendar', 'coffee', 'rocket', 'cloud-rain', 'message-circle'];

const state = {
  q: '', style: 'o', size: 24, cat: null, f: { m: false, s: false, w: false }, names: true,
  sel: null, dStyle: 'o', dSize: 24, dInit: null, spec: 'drawn',
};
const CAT_LABEL = { ai: 'AI', dev: 'Developer', 'data-charts': 'Data & charts', 'text-editing': 'Text editing' };
const catLabel = (c) => CAT_LABEL[c] ?? c.replace(/-/g, ' ').replace(/^./, (x) => x.toUpperCase());
const TRIGGER = { hover: 'on hover', state: 'on state change', loop: 'while loading', reveal: 'on reveal', once: 'once' };
const solidMode = () => state.style === 's' && state.size !== 48;
const mobile = () => matchMedia('(max-width: 980px)').matches;
let META, ICONS, BY;
const DATA = {};
const pending = {};
const load = (key) =>
  DATA[key] ? Promise.resolve(DATA[key]) : (pending[key] ??= fetch(`data/${key}.json`).then((r) => r.json()).then((d) => (DATA[key] = d)));
const vkey = (style, size) => (style === 's' && size !== 48 ? `s${size}` : `o${size}`);

function svg(id, key, extra = '') {
  const inner = DATA[key]?.[id];
  if (inner == null) return '';
  const vb = key === 'o48' ? 48 : 24;
  const e = BY.get(id);
  const cls = e?.m ? (key === 'o48' ? `md-${id}` : `m-${id}`) : '';
  return `<svg viewBox="0 0 ${vb} ${vb}" class="${cls}" fill="none" stroke="currentColor" stroke-width="${META.stroke[key]}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${inner}</svg>`;
}

// ── search ─────────────────────────────
function prep(e) {
  e._t = e.t.join(' | ');
  e._l = Object.values(e.l);
  e._words = e.id.split('-');
}
// Exact names win. Then icons whose name starts with the query word ("arrow" finds arrow-up before link),
// then a base icon whose early tag is the query ("settings" finds gear before file-settings), then other
// name words, prefixes and tags. Tags come from many libraries and get noisier further down the list, so
// only the first few count as synonyms, and only the first one as the icon's other name. Tokens of one or two letters match whole words only ("ai" is not "airplay").
const PRIMARY_TAGS = 6;
function score(e, toks, phrase) {
  let total = 0;
  const spaced = phrase.replace(/-/g, ' ');
  if (e.id === phrase) total += 200;
  else if (phrase.includes('-') && e.id.startsWith(phrase)) total += 120;
  const ti = e.t.indexOf(spaced);
  if (ti >= 0) total += e._words.length === 1 ? (ti === 0 ? 55 : ti < PRIMARY_TAGS ? 30 : 10) : ti < PRIMARY_TAGS ? 15 : 5;
  if (e._l.includes(phrase)) total += 60;
  for (const t of toks) {
    const short = t.length <= 2;
    let best = 0;
    if (e.id === t) best = 100;
    else if (e._words[0] === t) best = 90;
    else if (e._words.includes(t)) best = 60;
    else if (!short && e.id.startsWith(t)) best = 55;
    else if (!short && e._words.some((w) => w.startsWith(t))) best = 45;
    else if (!short && e.id.includes(t)) best = 30;
    if (best < 40) {
      const i = e.t.indexOf(t);
      if (i >= 0) best = Math.max(best, i < PRIMARY_TAGS ? 38 : 24);
      else if (e.t.some((x) => x.split(' ').includes(t))) best = Math.max(best, 26);
      else if (!short && e.t.some((x) => x.split(' ').some((w) => w.startsWith(t)))) best = Math.max(best, 18);
      else if (!short && e._l.some((x) => x.includes(t))) best = Math.max(best, 12);
      else if (e.c === t || (!short && e.c.startsWith(t))) best = Math.max(best, 8);
    }
    if (!best) return 0;
    total += best;
  }
  return total - e._words.length * 2 - e.id.length * 0.05;
}
// Fallback for typos: edit distance 1 (2 for longer words) against name words and tags.
function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let pp = [];
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      // adjacent transposition counts as one edit
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], pp[j - 2] + 1);
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return max + 1;
    pp = prev;
    prev = cur;
  }
  return prev[b.length];
}
function fuzzy(list, toks) {
  const out = [];
  for (const e of list) {
    let total = 0;
    for (const t of toks) {
      const max = t.length >= 7 ? 2 : t.length >= 4 ? 1 : 0;
      if (!max) return [];
      const words = [...e._words, ...e.t.flatMap((x) => x.split(' '))];
      const d = Math.min(...words.map((w) => lev(t, w, max)));
      if (d > max) { total = 0; break; }
      total += (e._words.some((w) => lev(t, w, max) <= max) ? 20 : 10) - d * 4;
    }
    if (total > 0) out.push([e, total - e.id.length * 0.05]);
  }
  return out.sort((a, b) => b[1] - a[1]).map((x) => x[0]);
}
// Returns { list, fuzzy, byCat } where byCat counts matches per category before the category filter.
function filtered() {
  const q = state.q.trim().toLowerCase();
  const phrase = q.replace(/\s+/g, '-');
  const toks = q.split(/\s+/).filter(Boolean);
  let pool = ICONS.filter((e) => (!state.f.m || e.m) && (!state.f.s || e.s) && (!state.f.w || e.w) && (!solidMode() || e.s));
  let isFuzzy = false;
  if (toks.length) {
    const hits = pool.map((e) => [e, score(e, toks, phrase)]).filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
    if (hits.length) pool = hits;
    else {
      pool = fuzzy(pool, toks);
      isFuzzy = pool.length > 0;
    }
  }
  const byCat = {};
  for (const e of pool) byCat[e.c] = (byCat[e.c] ?? 0) + 1;
  return { list: state.cat ? pool.filter((e) => e.c === state.cat) : pool, fuzzy: isFuzzy, byCat, total: pool.length };
}

// ── grid ─────────────────────────────
function cell(e) {
  const key = solidMode() && e.s ? `s${state.size}` : `o${state.size}`;
  const sel = state.sel === e.id ? ' sel' : '';
  const mk = (e.w ? '<i class="w" title="Weak recognition"></i>' : '') + (e.m ? '<i class="m" title="Animated"></i>' : '');
  const label = `${e.id}${e.m ? ', animated' : ''}${e.w ? ', weak recognition' : ''}`;
  return `<div class="cw"><button class="cell${sel}" data-id="${e.id}" tabindex="-1" aria-label="${label}" title="${e.id}">${svg(e.id, key)}<span class="nm">${e.id.replace(/-/g, '-<wbr>')}</span>${mk ? `<span class="mk">${mk}</span>` : ''}<span class="cp">Copied</span></button><button class="qc" data-copy="${e.id}" tabindex="-1" aria-label="Copy ${e.id} SVG" title="Copy SVG"><i class="ci">${copyGlyph}</i></button></div>`;
}
let copyGlyph = '';
const TOUCH = matchMedia('(hover: none)');
let playing = 0;
const playIO = 'IntersectionObserver' in window ? new IntersectionObserver((entries) => {
  for (const en of entries) {
    if (!en.isIntersecting || playing >= 6) continue;
    const c = en.target;
    playIO.unobserve(c);
    playing++;
    setTimeout(() => c.classList.add('play'), 150);
    setTimeout(() => { c.classList.remove('play'); playing--; }, 1800);
  }
}, { threshold: 0.75 }) : null;
function watchMotion(res) {
  if (!playIO || !TOUCH.matches || REDUCED.matches) return;
  playIO.disconnect();
  for (const c of $$('.cell', res)) if (BY.get(c.dataset.id)?.m) playIO.observe(c);
}
let lastList = [];
async function render() {
  const keys = [`o${state.size}`];
  if (solidMode()) keys.push(`s${state.size}`);
  await Promise.all(keys.map(load));
  const { list, fuzzy: isFuzzy, byCat, total } = filtered();
  lastList = list;
  copyGlyph ||= svg('copy', 'o24');
  const res = $('#results');
  res.className = `size-${state.size}${state.f.m ? ' f-m' : ''}`;
  document.documentElement.style.setProperty('--sz', `${state.size}px`);
  const q = state.q.trim();
  const anyFilter = state.f.m || state.f.s || state.f.w || state.cat || solidMode();
  if (!list.length) {
    res.innerHTML = '';
    $('#empty').hidden = false;
    $('#empty-q').textContent = state.q || 'these filters';
    $('#empty-clear').hidden = !q;
    $('#empty-reset').hidden = !anyFilter;
    $('#empty-req').href = `https://github.com/serhiitroinin/castalia/issues/new?title=${encodeURIComponent(`Icon request: ${state.q}`)}`;
  } else {
    $('#empty').hidden = true;
    if (q) {
      res.innerHTML = `<div class="grid">${list.map(cell).join('')}</div>`;
    } else {
      const groups = new Map();
      for (const e of list) (groups.get(e.c) ?? groups.set(e.c, []).get(e.c)).push(e);
      res.innerHTML = [...groups.keys()].sort((a, b) => catLabel(a).localeCompare(catLabel(b))).map((c) =>
        `<section class="group" id="cat-${c}"><div class="group-h"><h2>${esc(catLabel(c))}</h2><span>${groups.get(c).length}</span></div><div class="grid">${groups.get(c).map(cell).join('')}</div></section>`).join('');
    }
    const first = $('.cell.sel', res) ?? $('.cell', res);
    if (first) first.tabIndex = 0;
    watchMotion(res);
  }
  // scope line: what you are looking at, and how to widen it
  const n = list.length;
  const what = `<b>${n.toLocaleString()}</b> ${n === 1 ? 'icon' : 'icons'}`;
  const parts = [];
  if (q) parts.push(isFuzzy ? `close matches for “${esc(q)}”` : `for “${esc(q)}”`);
  if (state.cat) parts.push(`in ${esc(catLabel(state.cat))}`);
  if (solidMode()) parts.push('with a solid drawing');
  let widen = '';
  if (state.cat && total > n) widen = ` <button class="link" data-widen="cat">Show all ${total.toLocaleString()} ${q ? 'matches' : 'icons'}</button>`;
  else if (q) widen = ` <button class="link" data-widen="q">Clear search</button>`;
  $('#scope').innerHTML = `${what} ${parts.join(' ')}${isFuzzy ? ' <span class="muted">(no exact match)</span>' : ''}${widen}`;
  const style = solidMode() ? 'Solid' : 'Outline';
  $('#count').innerHTML = `<b>${n.toLocaleString()}</b> · ${state.size}px · ${style}`;
  // sidebar counts follow the query and filters
  const filteredView = q || state.f.m || state.f.s || state.f.w || solidMode();
  for (const b of $$('#cats button')) {
    const c = b.dataset.c;
    const k = c ? byCat[c] ?? 0 : total;
    b.querySelector('.n').textContent = filteredView ? k : c ? META.categories.find((x) => x.id === c).n : META.count;
    b.classList.toggle('zero', !!c && filteredView && !k);
  }
  syncControls();
  writeUrl();
}

function syncControls() {
  for (const b of $$('#seg-style button')) {
    b.setAttribute('aria-checked', String(b.dataset.v === (solidMode() ? 's' : 'o')));
    b.disabled = b.dataset.v === 's' && state.size === 48;
    b.title = b.disabled ? 'No solid display drawings at 48px' : '';
  }
  for (const b of $$('#seg-size button')) b.setAttribute('aria-checked', String(+b.dataset.v === state.size));
  for (const b of $$('.chip')) b.setAttribute('aria-pressed', String(state.f[b.dataset.f]));
  for (const b of $$('#cats button')) b.setAttribute('aria-current', String((b.dataset.c || null) === state.cat));
  $('#labels').checked = state.names;
  document.body.classList.toggle('no-names', !state.names);
}

// ── url ─────────────────────────────
function writeUrl() {
  const p = new URLSearchParams();
  if (state.q) p.set('q', state.q);
  if (state.cat) p.set('cat', state.cat);
  if (state.style === 's') p.set('style', 'solid');
  if (state.size !== 24) p.set('size', state.size);
  for (const k of ['m', 's', 'w']) if (state.f[k]) p.set({ m: 'animated', s: 'has-solid', w: 'weak' }[k], '1');
  if (state.sel) {
    p.set('icon', state.sel);
    if (state.dSize !== state.size) p.set('dsize', state.dSize);
    if (state.dStyle !== state.style) p.set('dstyle', state.dStyle === 's' ? 'solid' : 'outline');
  }
  const s = p.toString();
  history.replaceState(null, '', s ? `?${s}` : location.pathname);
}
function readUrl() {
  const p = new URLSearchParams(location.search);
  state.q = p.get('q') ?? '';
  state.cat = p.get('cat');
  state.style = p.get('style') === 'solid' ? 's' : 'o';
  state.size = SIZES.includes(+p.get('size')) ? +p.get('size') : 24;
  state.f = { m: p.has('animated'), s: p.has('has-solid'), w: p.has('weak') };
  state.sel = p.get('icon');
  if (state.sel) {
    state.dInit = {
      size: SIZES.includes(+p.get('dsize')) ? +p.get('dsize') : state.size,
      style: p.get('dstyle') ? (p.get('dstyle') === 'solid' ? 's' : 'o') : state.style,
    };
  }
  $('#q').value = state.q;
}

// ── copy ─────────────────────────────
const rawCache = new Map();
async function raw(id, key) {
  const k = `${key}/${id}`;
  if (!rawCache.has(k)) rawCache.set(k, fetch(`svg/${DIRS[key]}/${id}.svg`).then((r) => {
    if (!r.ok) throw new Error(`svg ${r.status}`);
    return r.text();
  }).catch((err) => { rawCache.delete(k); throw err; }));
  const size = +key.slice(1);
  return (await rawCache.get(k)).trim().replace(/ width="\d+" height="\d+"/, ` width="${size}" height="${size}"`);
}
const pascal = (id) => id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join('').replace(/^(\d)/, 'Icon$1');
function toJsx(id, text) {
  const body = text
    .replace(/\s(?!data-)([a-z]+(?:-[a-z]+)+)=/g, (_, a) => ` ${a.replace(/-([a-z])/g, (_, c) => c.toUpperCase())}=`)
    .replace(/<svg\b([^>]*)>/, '<svg$1 {...props}>')
    .replace(/\n/g, '\n    ');
  return `export function ${pascal(id)}Icon(props) {\n  return (\n    ${body}\n  );\n}\n`;
}
async function copy(text, label) {
  try {
    await navigator.clipboard.writeText(text);
    toast(label);
    return true;
  } catch {
    toast('Copy failed: your browser blocked clipboard access');
    return false;
  }
}
let toastT;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg;
  t.classList.add('on');
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove('on'), 1600);
}
async function copySvgFromGrid(id, el) {
  const e = BY.get(id);
  const key = solidMode() && e.s ? `s${state.size}` : `o${state.size}`;
  if (await copy(await raw(id, key), `Copied ${id}.svg at ${state.size}px`) && el) {
    el.classList.add('copied');
    setTimeout(() => el.classList.remove('copied'), 900);
  }
}

// A failed SVG fetch (offline, 404) surfaces as a toast instead of a silent no-op.
addEventListener('unhandledrejection', () => toast('Couldn’t load that icon. Check your connection and try again.'));

// ── detail panel ─────────────────────────────
async function openDetail(id, { focus = false } = {}) {
  const e = BY.get(id);
  if (!e) return;
  state.sel = id;
  const wasHidden = $('#panel').hidden;
  if (wasHidden) {
    state.dSize = state.dInit?.size ?? state.size;
    state.dStyle = state.dInit?.style ?? state.style;
    state.dInit = null;
    if (!document.activeElement?.closest?.('#panel')) lastFocus = document.activeElement;
  }
  if (state.dSize === 48 || !e.s) state.dStyle = 'o';
  await Promise.all(['o16', 'o20', 'o24', 'o48', ...(e.s ? ['s16', 's20', 's24'] : [])].map(load));
  if (state.sel !== id) return; // a later click won while this one was loading
  for (const c of $$('.cell.sel')) c.classList.remove('sel');
  $(`.cell[data-id="${CSS.escape(id)}"]`)?.classList.add('sel');
  const panel = $('#panel');
  panel.hidden = false;
  $('#scrim').hidden = false;
  document.body.classList.add('panel-open');
  setModal(true);
  $('#p-name').textContent = id;
  $('#p-cat').textContent = catLabel(e.c);
  $('#p-cat').dataset.c = e.c;
  $('#p-flags').innerHTML = [
    e.s ? '<span class="flag"><span class="dot dot-s"></span>Solid</span>' : '',
    e.m ? '<span class="flag"><span class="dot dot-m"></span>Animated</span>' : '',
    e.w ? '<span class="flag"><span class="dot dot-w"></span>Weak recognition</span>' : '',
  ].join('');
  // libraries
  const libs = Object.entries(e.l);
  $('#p-libs-sec').hidden = !libs.length;
  $('#p-libs').innerHTML = libs.map(([k, v]) => `<dt>${META.libs[k]}</dt><dd>${esc(v)}</dd>`).join('');
  // tags
  $('#p-tags-sec').hidden = !e.t.length;
  $('#p-tags').innerHTML = e.t.slice(0, 18).map((t) => `<button data-tag="${esc(t)}">${esc(t)}</button>`).join('');
  // weak
  $('#p-weak-sec').hidden = !e.w;
  if (e.w) {
    $('#p-weak').innerHTML = `<p>In the blind naming test this icon scored <b>${esc(e.w.round)}</b>, below the two-of-three bar. Judges said: <i>${esc(e.w.said)}</i>.</p><p>${esc(e.w.why[0].toUpperCase() + e.w.why.slice(1))}.</p><p>Pair it with a visible text label.</p>`;
  }
  // related: same category, most shared tags
  const tags = new Set(e.t);
  const rel = ICONS.filter((x) => x.id !== id && (x.c === e.c || x.t.some((t) => tags.has(t))))
    .map((x) => [x, x.t.filter((t) => tags.has(t)).length + (x.c === e.c ? 1.5 : 0) + (x._words[0] === e._words[0] ? 2 : 0)])
    .sort((a, b) => b[1] - a[1]).slice(0, 12).map((x) => x[0]);
  $('#p-related').innerHTML = rel.map((x) => `<button data-id="${x.id}" title="${x.id}">${svg(x.id, 'o24')}</button>`).join('');
  $('#p-anim-links').hidden = !e.m;
  $('#p-anim').hidden = !e.m;
  $('.p-btns').classList.toggle('has-anim', !!e.m);
  $('#p-motion-json').href = `svg/motion/${id}.motion.json`;
  $('#p-motion').hidden = !e.m;
  if (e.m) {
    $('#p-motion').innerHTML = e.m.map(([name, trig, ms, ease]) =>
      `<span><b>${esc(name)}</b> ${TRIGGER[trig] ?? trig}${ms ? ` · ${ms}&nbsp;ms` : ''}${ease ? ` · ${esc(ease)}` : ''}</span>`).join('') +
      '<span class="muted">Copy SVG gives the still drawing. Animated copies the 24px outline with its own &lt;style&gt;; the Motion spec drives CSS, Motion or Reanimated.</span>';
  }
  renderDetail();
  writeUrl();
  if (focus || (wasHidden && mobile())) $('#p-close').focus({ preventScroll: true });
}
// On narrow screens the panel is a bottom sheet: modal, page behind it inert and still.
let lastFocus = null;
function setModal(on) {
  const modal = on && mobile();
  $('#panel').setAttribute('aria-modal', String(modal));
  for (const el of $$('body > :not(#panel):not(#toast):not(#scrim):not(script)')) el.inert = modal;
  document.body.classList.toggle('lock', modal);
}
function detailKey() {
  const e = BY.get(state.sel);
  return state.dStyle === 's' && e.s && state.dSize !== 48 ? `s${state.dSize}` : `o${state.dSize}`;
}
async function renderDetail() {
  const id = state.sel;
  const e = BY.get(id);
  const key = detailKey();
  writeUrl();
  $('#p-art').innerHTML = svg(id, key);
  for (const b of $$('#p-style button')) {
    b.setAttribute('aria-checked', String(b.dataset.v === (key.startsWith('s') ? 's' : 'o')));
    b.disabled = b.dataset.v === 's' && (!e.s || state.dSize === 48);
  }
  // motion controls
  const play = $('#p-play');
  if (e.m) {
    play.innerHTML = e.m.map(([name, trig]) =>
      `<button data-trig="${trig}" ${trig === 'state' || trig === 'loop' ? 'aria-pressed="false"' : ''} title="Play ${esc(name)} (${TRIGGER[trig] ?? trig})"><i class="ci" data-icon="play"></i>${esc(name)}</button>`).join('');
    fillChromeIcons(play);
  } else play.innerHTML = '';
  // per-size strip
  const style = state.dStyle === 's' && e.s ? 's' : 'o';
  $('#p-sizes').innerHTML = SIZES.map((s) => {
    const k = style === 's' && s !== 48 ? `s${s}` : `o${s}`;
    const note = style === 's' ? (s === 48 ? 'outline only' : 'solid') : `${RENDERED_STROKE[s]}px stroke`;
    return `<button class="p-size" data-size="${s}" aria-pressed="${s === state.dSize}"${style === 's' && s === 48 ? ' title="No solid drawing at 48px; this shows the outline"' : ''}><span class="art">${svg(id, k, `width="${s}" height="${s}"`)}</span><span><b>${s}px</b><br>${note}</span></button>`;
  }).join('');
  // code + download
  const text = await raw(id, key);
  if (state.sel !== id || detailKey() !== key) return;
  $('#p-code').innerHTML = text.replace(/(<\/?)([a-z]+)|\s([a-z:-]+)(?==")|[^<\s]+|\s+|</g, (m, open, tag, attr) =>
    tag ? `${esc(open)}<span class="tg">${tag}</span>` : attr ? ` <span class="at">${attr}</span>` : esc(m));
  // Download the same bytes Copy SVG puts on the clipboard.
  const dl = $('#p-dl');
  const file = `${id}${key.startsWith('s') ? '-solid' : ''}-${state.dSize}.svg`;
  if (dl.dataset.url) URL.revokeObjectURL(dl.dataset.url);
  dl.dataset.url = URL.createObjectURL(new Blob([text], { type: 'image/svg+xml' }));
  dl.href = dl.dataset.url;
  dl.download = file;
  $('#p-file').textContent = `· ${file} · from build/${DIRS[key].replace('build/', '')}`;
  await load('o24');
  drawPixels('#p-px', id, style === 's' ? 's16' : 'o16');
  drawPixels('#p-px-scaled', id, style === 's' ? 's24' : 'o24');
}
function drawPixels(sel, id, key) {
  const c = $(sel);
  const ctx = c.getContext('2d');
  const ink = getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#191a17';
  const markup = svg(id, key, 'width="16" height="16" xmlns="http://www.w3.org/2000/svg"').replace(/currentColor/g, ink).replace(/ class="[^"]*"/, '');
  const img = new Image();
  img.onload = () => {
    ctx.clearRect(0, 0, 16, 16);
    ctx.drawImage(img, 0, 0, 16, 16);
  };
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
}
function closeDetail() {
  const id = state.sel;
  state.sel = null;
  $('#panel').hidden = true;
  $('#scrim').hidden = true;
  document.body.classList.remove('panel-open');
  setModal(false);
  for (const c of $$('.cell.sel')) c.classList.remove('sel');
  writeUrl();
  const back = (id && $(`.cell[data-id="${CSS.escape(id)}"]`)) || (lastFocus?.isConnected && lastFocus);
  back?.focus({ preventScroll: true });
  lastFocus = null;
}

// ── chrome icons (the site's own UI uses Castalia) ─────────────────────────────
function fillChromeIcons(root = document) {
  if (!DATA.o24) return;
  for (const el of $$('[data-icon]', root)) if (!el.firstChild) el.innerHTML = svg(el.dataset.icon, 'o24');
}

// ── hero specimen ─────────────────────────────
let specI = 0;
let specTimer;
function specimen() {
  const ids = SPECIMENS.filter((id) => BY.has(id));
  const id = ids[specI % ids.length];
  const row = $('#spec-row');
  row.classList.remove('swap');
  void row.offsetWidth;
  const scaled = state.spec === 'scaled';
  // "Scaled from 24": the 24px drawing shrunk or enlarged, so its 1.5px stroke becomes 1px at 16 and 3px at 48.
  const label = (s) => (scaled ? `${+(1.5 * s / 24).toFixed(2)}px stroke` : `${RENDERED_STROKE[s]}px stroke`);
  const draw = (s, extra) => (scaled ? svg(id, 'o24', extra).replace(/ class="[^"]*"/, '') : svg(id, `o${s}`, extra));
  row.innerHTML = SIZES.map((s) =>
    `<div class="spec-cell"><div class="spec-frame f${s}">${draw(s, `width="${s}" height="${s}"`)}</div><div class="spec-label"><b>${s}px</b>${label(s)}</div></div>`).join('');
  $('#spec-actual').innerHTML = SIZES.map((s) => draw(s, `width="${s}" height="${s}"`)).join('');
  row.classList.add('swap');
  $('#spec-name').textContent = id;
  $('#spec-note').textContent = scaled
    ? 'One 24px drawing resized. At 16 the stroke thins to 1px and lands between pixels; at 48 it bloats to 3px and the detail stays coarse.'
    : 'Each size is its own drawing, with strokes placed on that size’s pixel grid so they don’t smear across two pixels. The 48px display drawing uses 2.5px and finer detail.';
  $('#specimen').dataset.id = id;
  for (const b of $$('#spec-mode button')) b.setAttribute('aria-checked', String(b.dataset.v === state.spec));
  // let the display drawing show its motion
  const big = $('.spec-frame.f48', row);
  if (!scaled && !REDUCED.matches && BY.get(id)?.m && big) setTimeout(() => big.classList.add('play'), 700);
}
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)');
function startSpecimen() {
  clearInterval(specTimer);
  if (REDUCED.matches) return;
  specTimer = setInterval(() => {
    if (document.hidden || $('#specimen').matches(':hover, :focus-within')) return;
    specI++;
    specimen();
  }, 3200);
}

// ── keyboard grid navigation ─────────────────────────────
function moveFocus(dir) {
  const cells = $$('#results .cell');
  if (!cells.length) return;
  let cur = document.activeElement?.classList?.contains('cell') ? document.activeElement : $('#results .cell.sel');
  if (!cur) return cells[0].focus();
  const i = cells.indexOf(cur);
  let next;
  if (dir === 'left') next = cells[i - 1];
  else if (dir === 'right') next = cells[i + 1];
  else {
    const r = cur.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const rows = cells.map((c) => [c, c.getBoundingClientRect()]);
    const cand = rows.filter(([, b]) => (dir === 'down' ? b.top > r.top + 4 : b.top < r.top - 4));
    if (!cand.length) return;
    const rowTop = dir === 'down' ? Math.min(...cand.map(([, b]) => b.top)) : Math.max(...cand.map(([, b]) => b.top));
    next = cand.filter(([, b]) => Math.abs(b.top - rowTop) < 4)
      .sort((a, b) => Math.abs(a[1].left + a[1].width / 2 - x) - Math.abs(b[1].left + b[1].width / 2 - x))[0]?.[0];
  }
  if (next) {
    cur.tabIndex = -1;
    next.tabIndex = 0;
    next.focus();
    next.scrollIntoView({ block: 'nearest' });
    if (state.sel) openDetail(next.dataset.id);
  }
}

function showKeys() {
  if ($('.keys')) return $('.keys').remove();
  const d = document.createElement('div');
  d.className = 'keys';
  d.innerHTML = `<div class="keys-card" role="dialog" aria-label="Keyboard shortcuts"><h2>Keyboard</h2><dl>
  <dt><kbd>/</kbd><kbd>⌘K</kbd></dt><dd>Search</dd>
  <dt><kbd>←</kbd><kbd>→</kbd><kbd>↑</kbd><kbd>↓</kbd></dt><dd>Move through icons</dd>
  <dt><kbd>Enter</kbd></dt><dd>Open details</dd>
  <dt><kbd>C</kbd></dt><dd>Copy SVG</dd>
  <dt><kbd>⇧C</kbd></dt><dd>Copy as React component</dd>
  <dt><kbd>⇧</kbd>+click</dt><dd>Copy SVG from the grid</dd>
  <dt><kbd>1</kbd>–<kbd>4</kbd></dt><dd>Size 16 · 20 · 24 · 48</dd>
  <dt><kbd>S</kbd></dt><dd>Outline / solid</dd>
  <dt><kbd>Esc</kbd></dt><dd>Close or clear</dd></dl></div>`;
  d.onclick = () => {
    d.remove();
    $('#keys-btn')?.focus();
  };
  document.body.append(d);
}

// ── events ─────────────────────────────
function bind() {
  let qT;
  $('#q').addEventListener('input', (ev) => {
    state.q = ev.target.value;
    clearTimeout(qT);
    qT = setTimeout(() => {
      render();
      if (state.q) toTools();
    }, 60);
  });
  $('#q').addEventListener('keydown', (ev) => {
    if (ev.key === 'Enter') {
      ev.preventDefault();
      $('#results .cell')?.focus();
    }
  });
  $('#seg-style').addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b || b.disabled) return;
    state.style = b.dataset.v;
    render();
  });
  $('#seg-size').addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    setSize(+b.dataset.v);
  });
  for (const c of $$('.chip')) c.addEventListener('click', () => {
    state.f[c.dataset.f] = !state.f[c.dataset.f];
    render();
  });
  $('#labels').addEventListener('change', (ev) => {
    state.names = ev.target.checked;
    syncControls();
  });
  $('#cats').addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    state.cat = b.dataset.c || null;
    render().then(() => window.scrollTo({ top: Math.min(window.scrollY, $('#tools').offsetTop - $('#bar').offsetHeight) }));
  });
  $('#results').addEventListener('click', (ev) => {
    const q = ev.target.closest('.qc');
    if (q) return copySvgFromGrid(q.dataset.copy, q.previousElementSibling);
    const c = ev.target.closest('.cell');
    if (!c) return;
    if (ev.shiftKey) return copySvgFromGrid(c.dataset.id, c);
    if (state.sel === c.dataset.id && !$('#panel').hidden) return closeDetail();
    openDetail(c.dataset.id);
  });
  $('#results').addEventListener('focusin', (ev) => {
    const c = ev.target.closest('.cell');
    if (!c) return;
    for (const x of $$('#results .cell[tabindex="0"]')) if (x !== c) x.tabIndex = -1;
    c.tabIndex = 0;
  });
  $('#grid').addEventListener('click', (ev) => {
    const w = ev.target.closest('[data-widen]');
    if (!w) return;
    if (w.dataset.widen === 'cat') state.cat = null;
    else {
      state.q = '';
      $('#q').value = '';
    }
    render();
  });
  $('#empty-clear').addEventListener('click', () => {
    state.q = '';
    $('#q').value = '';
    render();
    $('#q').focus();
  });
  $('#empty-reset').addEventListener('click', () => {
    state.f = { m: false, s: false, w: false };
    state.cat = null;
    if (state.style === 's') state.style = 'o';
    render();
  });
  $('#spec-mode').addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    ev.stopPropagation();
    state.spec = b.dataset.v;
    specimen();
  });
  $('#keys-btn').addEventListener('click', showKeys);
  $('#browse').addEventListener('click', (ev) => {
    ev.preventDefault();
    toTools('smooth');
    setTimeout(() => $('#q').focus({ preventScroll: true }), 350);
  });
  $('#p-close').addEventListener('click', closeDetail);
  $('#scrim').addEventListener('click', closeDetail);
  $('#p-cat').addEventListener('click', (ev) => {
    state.cat = ev.currentTarget.dataset.c;
    state.q = '';
    $('#q').value = '';
    render().then(() => $(`#cat-${state.cat}`)?.scrollIntoView());
  });
  $('#p-tags').addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    state.q = b.dataset.tag;
    state.cat = null;
    $('#q').value = state.q;
    render();
  });
  $('#p-related').addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (b) openDetail(b.dataset.id);
  });
  $('#p-style').addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b || b.disabled) return;
    state.dStyle = b.dataset.v;
    renderDetail();
  });
  $('#p-sizes').addEventListener('click', (ev) => {
    const b = ev.target.closest('.p-size');
    if (!b) return;
    state.dSize = +b.dataset.size;
    if (state.dSize === 48) state.dStyle = 'o';
    renderDetail();
  });
  $('#p-play').addEventListener('click', (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    const art = $('#p-art');
    const s = $('svg', art);
    const trig = b.dataset.trig;
    if (trig === 'state' || trig === 'loop') {
      const cls = trig === 'state' ? 'is-active' : 'is-loading';
      const on = !s.classList.contains(cls);
      s.classList.toggle(cls, on);
      b.setAttribute('aria-pressed', String(on));
    } else {
      const cls = trig === 'hover' ? 'play' : 'reveal';
      art.classList.remove(cls);
      void art.offsetWidth;
      art.classList.add(cls);
      setTimeout(() => art.classList.remove(cls), 1400);
    }
  });
  $('#panel').addEventListener('click', async (ev) => {
    const b = ev.target.closest('[data-act]');
    if (!b) return;
    const id = state.sel;
    const key = detailKey();
    const act = b.dataset.act;
    let ok = false;
    if (act === 'svg') ok = await copy(await raw(id, key), `Copied ${id}.svg at ${state.dSize}px`);
    if (act === 'jsx') ok = await copy(toJsx(id, await raw(id, key)), `Copied <${pascal(id)}Icon /> React component`);
    if (act === 'anim') ok = await copy((await load('anim'))[id], `Copied animated ${id}.svg (24px outline)`);
    if (act === 'name') ok = await copy(id, `Copied “${id}”`);
    if (act === 'link') ok = await copy(location.href, 'Copied link');
    if (ok && b.classList.contains('btn')) {
      const html = b.innerHTML;
      b.classList.add('ok');
      b.textContent = 'Copied';
      setTimeout(() => {
        b.classList.remove('ok');
        b.innerHTML = html;
      }, 1100);
    }
  });
  $('#spec-row').addEventListener('click', () => openDetail($('#specimen').dataset.id));
  matchMedia('(max-width: 980px)').addEventListener('change', () => setModal(!$('#panel').hidden));
  $('#theme').addEventListener('click', () => {
    const dark = document.documentElement.dataset.theme
      ? document.documentElement.dataset.theme === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = dark ? 'light' : 'dark';
    try { localStorage.setItem('castalia-theme', document.documentElement.dataset.theme); } catch {}
    if (state.sel) renderDetail();
  });

  document.addEventListener('keydown', (ev) => {
    const typing = ev.target.matches?.('input, textarea');
    if ((ev.key === '/' && !typing) || (ev.key.toLowerCase() === 'k' && (ev.metaKey || ev.ctrlKey))) {
      ev.preventDefault();
      $('#q').focus();
      $('#q').select();
      return;
    }
    if (ev.key === 'Escape') {
      if ($('.keys')) return $('.keys').remove();
      if (!$('#panel').hidden) return closeDetail();
      if (!typing && (state.cat || state.f.m || state.f.s || state.f.w)) {
        state.cat = null;
        state.f = { m: false, s: false, w: false };
        return render();
      }
      if (typing && state.q) {
        state.q = '';
        $('#q').value = '';
        render();
      } else if (typing) ev.target.blur();
      return;
    }
    if (typing || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    const arrows = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };
    if (arrows[ev.key] && (document.activeElement?.classList.contains('cell') || state.sel)) {
      ev.preventDefault();
      return moveFocus(arrows[ev.key]);
    }
    if (ev.key === '?') return showKeys();
    if ('1234'.includes(ev.key) && ev.key.length === 1) return setSize(SIZES[+ev.key - 1]);
    if (ev.key.toLowerCase() === 's' && ev.key.length === 1) {
      if (state.size === 48) return;
      state.style = state.style === 's' ? 'o' : 's';
      return render();
    }
    if (ev.key.toLowerCase() === 'c') {
      const id = document.activeElement?.dataset?.id ?? state.sel;
      if (!id || !BY.has(id)) return;
      if (ev.shiftKey) {
        const key = state.sel === id ? detailKey() : vkey(BY.get(id).s ? state.style : 'o', state.size);
        raw(id, key).then((t) => copy(toJsx(id, t), `Copied <${pascal(id)}Icon />`));
      } else if (state.sel === id && !$('#panel').hidden) {
        raw(id, detailKey()).then((t) => copy(t, `Copied ${id}.svg at ${state.dSize}px`));
      } else copySvgFromGrid(id, document.activeElement);
    }
  });
}
// Bring the toolbar to the top so results are in view (never scrolls back up past it).
function toTools(behavior = 'instant') {
  const top = $('#tools').offsetTop - $('#bar').offsetHeight;
  if (window.scrollY < top) window.scrollTo({ top, behavior });
}
function setSize(s) {
  state.size = s;
  if (s === 48) state.style = 'o';
  state.dSize = s;
  render();
  if (state.sel) renderDetail();
}

// ── boot ─────────────────────────────
async function boot() {
  readUrl();
  const [idx] = await Promise.all([fetch('data/index.json').then((r) => r.json()), load('o24')]);
  META = idx.meta;
  ICONS = idx.icons;
  ICONS.forEach(prep);
  BY = new Map(ICONS.map((e) => [e.id, e]));
  state.dSize = state.size;
  $('#st-count').textContent = META.count.toLocaleString();
  $('#st-solid').textContent = META.solid;
  $('#st-motion').textContent = META.motion;
  $('#st-cats').textContent = META.categories.length;
  $('#q').placeholder = `Search ${META.count.toLocaleString()} icons`;
  const cats = [...META.categories].sort((a, b) => a.id.localeCompare(b.id));
  $('#cats').innerHTML = `<li><button class="all" data-c=""><span>All icons</span><span class="n">${META.count}</span></button></li>` +
    cats.sort((a, b) => catLabel(a.id).localeCompare(catLabel(b.id)))
      .map((c) => `<li><button data-c="${c.id}"><span>${esc(catLabel(c.id))}</span><span class="n">${c.n}</span></button></li>`).join('');
  bind();
  fillChromeIcons();
  await render();
  // A shared link with a query, filter or icon lands on the results, not the hero.
  if (state.q || state.cat || state.f.m || state.f.s || state.f.w || state.sel || state.style === 's' || state.size !== 24) toTools();
  if (state.sel && BY.has(state.sel)) {
    await openDetail(state.sel);
    $(`.cell[data-id="${CSS.escape(state.sel)}"]`)?.scrollIntoView({ block: 'center' });
  } else state.sel = null;
  // hero specimen needs every size
  await Promise.all(['o16', 'o20', 'o48'].map(load));
  specimen();
  startSpecimen();
}
boot();
