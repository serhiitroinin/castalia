// Name normalisation: raw library icon name -> ordered tokens + merge key.
// Rules are documented in ../README.md; the data lives in ../synonyms.json.
import { readFileSync } from 'node:fs';

export const SYN = JSON.parse(readFileSync(new URL('../synonyms.json', import.meta.url), 'utf8'));

const STYLE = new Set(SYN.styleTokens);
const NUMWORDS = new Set(SYN.numberWords);
const KEEP_DIGIT = new Set(SYN.keepDigitTokens);
const TOKEN_SYN = Object.fromEntries(Object.entries(SYN.tokenSynonyms).filter(([k]) => !k.startsWith('_')));
const MOD_ALIAS = Object.fromEntries(Object.entries(SYN.modifierAliases).filter(([k]) => !k.startsWith('_')));
export const MODIFIERS = SYN.modifierOrder;
const MODSET = new Set(MODIFIERS);
const DIRS = new Set(['up', 'down', 'left', 'right']);

const compile = (rules) => (rules || []).filter(Array.isArray).map(([re, to]) => [new RegExp(re), to]);
const LIB_RULES = Object.fromEntries(
  Object.entries(SYN.libRewrite).filter(([k]) => !k.startsWith('_')).map(([k, v]) => [k, compile(v)]),
);
const PHRASE = SYN.phraseRewrite.rules.map(([a, b]) => [new RegExp(`(^|-)${a}(?=-|$)`, 'g'), `$1${b}`]);

export const hyphenize = (s) =>
  String(s).toLowerCase().replace(/[_\s./]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');

function applyLib(lib, s) {
  for (const [re, to] of LIB_RULES[lib] || []) s = s.replace(re, to);
  return s.replace(/-+/g, '-').replace(/^-|-$/g, '');
}

function digitToken(t) {
  if (KEEP_DIGIT.has(t)) return t;
  if (/^\d+$/.test(t)) return null; // trash-2 -> trash
  if (/^\d+x\d+$/.test(t)) return null; // squares-2x2
  if (/\d/.test(t)) {
    const stripped = t.replace(/\d+$/, ''); // trash3 -> trash, check2 -> check
    if (/\d/.test(stripped)) return t; // keep odd tokens (e.g. 1st) untouched
    return stripped.length >= 2 || /^[a-z]$/.test(stripped) ? stripped : null;
  }
  return t;
}

/**
 * Normalise a raw name. `lib` selects per-library rewrites ('*' = none; 'react-icons:bs' etc. chain to their base lib).
 * Returns { tokens (display order), key (sorted multiset), norm (the rewritten raw string) }.
 */
export function normalize(lib, raw, baseLib) {
  let s = hyphenize(raw);
  if (lib !== '*') s = applyLib(lib, s);
  if (baseLib) s = applyLib(baseLib, s);
  for (const [re, to] of PHRASE) s = s.replace(re, to);
  let toks = s.split('-').filter(Boolean);
  // style / size tokens (keep if it is the whole name)
  if (toks.length > 1) toks = toks.filter((t) => !STYLE.has(t)) ;
  if (!toks.length) toks = s.split('-').filter(Boolean);
  // digits
  const dig = toks.map(digitToken).filter(Boolean);
  toks = dig.length ? dig : toks;
  // number words (dice-six -> dice) unless sole token
  if (toks.length > 1) {
    const nw = toks.filter((t) => !NUMWORDS.has(t));
    if (nw.length) toks = nw;
  }
  // token synonyms (may expand to several tokens), then position-based modifier aliases
  toks = toks.flatMap((t) => (TOKEN_SYN[t] ? TOKEN_SYN[t].split('-') : [t]));
  toks = toks.map((t, i) => (i > 0 && MOD_ALIAS[t] ? MOD_ALIAS[t] : t));
  // collapse immediate repeats created by synonyms (gear-settings), but keep check-check
  const out = [];
  for (const t of toks) if (out[out.length - 1] !== t || t === 'check' || t === 'chevron') out.push(t);
  // Merge key: order-free for object/modifier tokens (check-circle == circle-check), but direction
  // tokens keep their order so chevrons-up-down and chevrons-down-up stay distinct.
  const body = out.filter((t) => !DIRS.has(t)).sort();
  const dirs = out.filter((t) => DIRS.has(t));
  return { tokens: out, key: body.join('-') + (dirs.length ? `|${dirs.join('-')}` : ''), norm: s };
}

/** Make an id from ordered tokens: object first, closed-vocabulary modifiers moved to the end in canonical order. */
export function idFromTokens(tokens) {
  if (tokens.length <= 1) return tokens.join('-');
  const [head, ...rest] = tokens;
  const dirs = new Set(['up', 'down', 'left', 'right']);
  // arrows/chevrons: directions are part of the object, keep their order
  if (/^(arrow|arrows|chevron|chevrons|caret|triangle|corner|move|navigation)$/.test(head)) {
    const mods = rest.filter((t) => MODSET.has(t) && !dirs.has(t));
    const body = rest.filter((t) => !(MODSET.has(t) && !dirs.has(t)));
    return [head, ...body, ...MODIFIERS.filter((m) => mods.includes(m))].join('-');
  }
  const mods = rest.filter((t) => MODSET.has(t));
  const body = rest.filter((t) => !MODSET.has(t));
  const ordered = [];
  for (const m of MODIFIERS) for (const t of mods) if (t === m) ordered.push(t);
  return [head, ...body, ...ordered].join('-');
}

const DIGIT_WORDS = { 0: 'zero', 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine' };
// Digit tokens get a word that names the thing, not the number ("3d" is spatial, not "three-d").
const DIGIT_IDS = { '2fa': 'mfa', '3d': 'spatial', '2d': 'flat', '4k': 'uhd', '8k': 'uhd-plus', '360': 'panorama', '24h': 'all-day', '1x': 'single', '2x': 'double', '5g': 'cellular-fast', '4g': 'cellular', '3g': 'cellular-slow' };
/** Castalia ids carry no digits: known tokens get a meaningful word, anything else is spelled out (and flagged by the build). */
export function dedigit(id) {
  return id
    .split('-')
    .map((t) => DIGIT_IDS[t] || (/\d/.test(t) ? t.replace(/\d+/g, (d) => `-${[...d].map((c) => DIGIT_WORDS[c]).join('-')}-`) : t))
    .join('-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}
