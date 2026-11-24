import { describe, expect, it } from 'vitest';
import type { Scores } from './config.js';
import { fakeL3Verdict } from './fake.js';
import { decide, detectPlateau, jaccard, mapPart, mergeFeedback, parseVerdict, unblindL2, unblindL3, VerdictError, type Judgement, type L3Key } from './judging.js';
import { arenaSeed, hashSeed, shuffleArena } from './shuffle.js';

const all = (n: number): Scores => ({ legibility16: n, craft: n, consistency: n, signature: n, distinctiveness: n });
const j = (judge: string, rank: number | null, scores: Scores = all(9), icon = 'home', feedback: Judgement['feedback'] = []): Judgement => ({
  icon,
  judge,
  level: 'l3',
  rank,
  entrants: 6,
  scores,
  feedback,
});

const sources = ['castalia', 'lucide', 'phosphor', 'tabler', 'material', 'iconoir'];

describe('shuffle', () => {
  it('is deterministic per seed and a permutation', () => {
    const entries = sources.map((s) => ({ source: s, value: `<svg id="${s}"/>` }));
    const a = shuffleArena(entries, 42);
    const b = shuffleArena(entries, 42);
    expect(a).toEqual(b);
    expect(a.letters.map((l) => l.letter)).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
    expect(Object.values(a.key).sort()).toEqual([...sources].sort());
    for (const l of a.letters) expect(l.value).toBe(`<svg id="${a.key[l.letter]}"/>`);
  });

  it('reshuffles across rounds and icons, stably per (batch, round, icon)', () => {
    expect(arenaSeed('b', 1, 'home')).toBe(arenaSeed('b', 1, 'home'));
    expect(arenaSeed('b', 1, 'home')).not.toBe(arenaSeed('b', 2, 'home'));
    expect(arenaSeed('b', 1, 'home')).not.toBe(arenaSeed('b', 1, 'bell'));
    const entries = sources.map((s) => ({ source: s, value: s }));
    const orders = new Set(Array.from({ length: 12 }, (_, r) => Object.values(shuffleArena(entries, arenaSeed('b', r, 'home')).key).join()));
    expect(orders.size).toBeGreaterThan(6);
    // ours is not stuck in one slot
    const slots = new Set(Array.from({ length: 30 }, (_, r) => shuffleArena(entries, hashSeed(`x${r}`)).letters.find((l) => l.value === 'castalia')!.letter));
    expect(slots.size).toBeGreaterThan(3);
  });

  it('rejects duplicate sources', () => {
    expect(() => shuffleArena([{ source: 'a', value: 1 }, { source: 'a', value: 2 }], 1)).toThrow(/duplicate/);
  });
});

const key: L3Key = {
  level: 'l3',
  arenas: {
    home: { seed: 1, key: { A: 'lucide', B: 'castalia', C: 'tabler' }, names: { lucide: 'house', tabler: 'home' }, noReference: false, equivalent: null },
    widget: { seed: 2, key: { A: 'castalia' }, names: {}, noReference: true, equivalent: null },
  },
};
const sc = { A: all(8), B: all(9), C: all(7) };
const verdict = (over: Record<string, unknown> = {}): unknown => ({
  level: 'l3',
  arenas: [
    {
      arena: 'home',
      ranking: ['B', 'A', 'C'],
      scores: sc,
      feedback: [
        { entry: 'B', part: 'roof', issue: 'Roof apex too sharp at 16px.', fix: 'Round the apex join.' },
        { entry: 'A', part: 'door', issue: 'Door is too small to read.', fix: 'Widen the door.' },
      ],
      ...over,
    },
    { arena: 'widget', ranking: ['A'], scores: { A: all(8.6) }, feedback: [] },
  ],
});

describe('ingest validation + unblinding', () => {
  it('unblinds ours from the key and keeps competitors', () => {
    const js = unblindL3(parseVerdict(verdict(), 'l3') as never, key, 'opus');
    const home = js.find((x) => x.icon === 'home')!;
    expect(home.rank).toBe(1);
    expect(home.scores).toEqual(all(9));
    expect(home.feedback).toEqual([{ part: 'roof', issue: 'Roof apex too sharp at 16px.', fix: 'Round the apex join.' }]);
    expect(home.competitors?.map((c) => [c.source, c.rank])).toEqual([
      ['lucide', 2],
      ['tabler', 3],
    ]);
    expect(js.find((x) => x.icon === 'widget')!.rank).toBeNull();
  });

  it('rejects schema violations', () => {
    expect(() => parseVerdict({ level: 'l3', arenas: [] }, 'l3')).toThrow(VerdictError);
    expect(() => parseVerdict(verdict({ scores: { ...sc, B: { ...all(9), craft: 11 } } }), 'l3')).toThrow(/craft/);
    expect(() => parseVerdict(verdict({ scores: { ...sc, B: { ...all(9), extra: 1 } } }), 'l3')).toThrow(VerdictError);
    expect(() => parseVerdict({ level: 'l2', icons: [{ icon: 'home', scores: all(9) }] }, 'l2')).toThrow(/feedback/);
  });

  it('rejects rankings that are not a permutation, missing scores, unknown entries and missing arenas', () => {
    const bad = (over: Record<string, unknown>): (() => void) => () => unblindL3(parseVerdict(verdict(over), 'l3') as never, key, 'x');
    expect(bad({ ranking: ['B', 'A'] })).toThrow(/exactly once/);
    expect(bad({ ranking: ['B', 'B', 'C'] })).toThrow(/exactly once/);
    expect(bad({ scores: { A: all(8), B: all(9) } })).toThrow(/no scores for entry C/);
    expect(bad({ scores: { ...sc, D: all(1) }, ranking: ['B', 'A', 'C'] })).toThrow(/unknown entry D/);
    expect(bad({ feedback: [{ entry: 'E', part: 'x', issue: 'something off', fix: 'fix it now' }] })).toThrow(/feedback for unknown entry E/);
    const onlyHome = { level: 'l3', arenas: [(verdict() as { arenas: unknown[] }).arenas[0]] };
    expect(() => unblindL3(parseVerdict(onlyHome, 'l3') as never, key, 'x')).toThrow(/missing arenas: widget/);
  });

  it('L2: rejects unknown, duplicate and missing icons', () => {
    const m = { level: 'l2' as const, icons: ['home', 'bell'], parts: {} };
    const v = (icons: string[]) => parseVerdict({ level: 'l2', icons: icons.map((icon) => ({ icon, scores: all(8), feedback: [] })) }, 'l2') as never;
    expect(unblindL2(v(['home', 'bell']), m, 'opus')).toHaveLength(2);
    expect(() => unblindL2(v(['home']), m, 'opus')).toThrow(/missing icons: bell/);
    expect(() => unblindL2(v(['home', 'bell', 'home']), m, 'opus')).toThrow(/twice/);
    expect(() => unblindL2(v(['home', 'bell', 'star']), m, 'opus')).toThrow(/unknown icon "star"/);
  });

  it('fake verdicts round-trip through validation', () => {
    for (const judge of ['a', 'b', 'c']) expect(unblindL3(parseVerdict(fakeL3Verdict(key, judge, 1), 'l3') as never, key, judge)).toHaveLength(2);
  });

  it('carried icons are not arenas: judges never see them and verdicts need not cover them', () => {
    const k: L3Key = { level: 'l3', arenas: { home: key.arenas.home! }, carried: { widget: 2 } };
    const v = fakeL3Verdict(k, 'a', 1);
    expect(v.arenas.map((x) => x.arena)).toEqual(['home']);
    expect(unblindL3(parseVerdict(v, 'l3') as never, k, 'a').map((x) => x.icon)).toEqual(['home']);
    expect(() => unblindL3(parseVerdict(fakeL3Verdict(key, 'a', 1), 'l3') as never, k, 'a')).toThrow(/unknown arena "widget"/);
  });
});

describe('pass rule', () => {
  const opts = { level: 'l3' as const };
  it('passes with median rank 1, ≥2/3 firsts and every category ≥ 8', () => {
    const r = decide('home', [j('a', 1), j('b', 1), j('c', 2)], opts);
    expect(r.status).toBe('pass');
    expect(r.medianRank).toBe(1);
    expect(r.firsts).toBe(2);
  });

  it('fails on a single first place even if scores are high', () => {
    const r = decide('home', [j('a', 1), j('b', 2), j('c', 2)], opts);
    expect(r.status).toBe('fail');
    expect(r.reasons.join()).toMatch(/median rank 2/);
  });

  it('uses the median per category: one low judge does not sink a category, two do', () => {
    expect(decide('home', [j('a', 1, { ...all(9), craft: 5 }), j('b', 1), j('c', 1)], opts).status).toBe('pass');
    const r = decide('home', [j('a', 1, { ...all(9), craft: 7.9 }), j('b', 1, { ...all(9), craft: 7.9 }), j('c', 1)], opts);
    expect(r.status).toBe('fail');
    expect(r.reasons.join()).toMatch(/craft 7.9/);
  });

  it('a category exactly at the bar passes', () => {
    expect(decide('home', [j('a', 1, all(8)), j('b', 1, all(8)), j('c', 1, all(8))], opts).status).toBe('pass');
  });

  it('is pending while a judge is missing, even if the others agree', () => {
    const r = decide('home', [j('a', 1), j('b', 1)], opts);
    expect(r.status).toBe('pending');
    expect(r.reasons).toEqual(['2/3 judges in']);
  });

  it('counts firsts against the expected panel, not just who answered', () => {
    expect(decide('home', [j('a', 1), j('b', 3), j('c', 2), j('d', 1)], { ...opts, expectedJudges: 4 }).status).toBe('fail');
    expect(decide('home', [j('a', 1), j('b', 1), j('c', 2), j('d', 1)], { ...opts, expectedJudges: 4 }).status).toBe('pass');
  });

  it('no-reference: ignores rank and needs ≥ 8.5 everywhere', () => {
    const o = { ...opts, noReference: true };
    expect(decide('home', [j('a', null, all(8.5)), j('b', null, all(8.6)), j('c', null, all(9))], o).status).toBe('pass');
    const r = decide('home', [j('a', null, all(8.4)), j('b', null, all(8.4)), j('c', null, all(9))], o);
    expect(r.status).toBe('fail');
    expect(r.bar).toBe(8.5);
  });

  it('closest-equivalent references: rank rule AND the 8.5 bar', () => {
    const o = { ...opts, equivalent: true };
    expect(decide('home', [j('a', 1, all(8.2)), j('b', 1, all(8.2)), j('c', 1, all(8.2))], o).status).toBe('fail');
    expect(decide('home', [j('a', 2, all(9)), j('b', 2, all(9)), j('c', 1, all(9))], o).status).toBe('fail');
    expect(decide('home', [j('a', 1, all(9)), j('b', 1, all(9)), j('c', 4, all(9))], o).status).toBe('pass');
  });

  it('flags disagreement on rank spread', () => {
    expect(decide('home', [j('a', 1), j('b', 1), j('c', 5)], opts).disagreement).toBe(true);
    expect(decide('home', [j('a', 1), j('b', 1), j('c', 2)], opts).disagreement).toBe(false);
  });

  it('signature and distinctiveness: beat the best reference by 0.5 instead of an absolute 8', () => {
    const field = (sig: number, dist: number) => [
      { source: 'lucide', rank: 2, scores: { ...all(8), signature: sig, distinctiveness: dist } },
      { source: 'tabler', rank: 3, scores: { ...all(8), signature: 5, distinctiveness: 5 } },
    ];
    const ours = { ...all(9), signature: 7, distinctiveness: 6.5 };
    const mk = (sig: number, dist: number) => ['a', 'b', 'c'].map((n) => ({ ...j(n, 1, ours), competitors: field(sig, dist) }));
    const beats = decide('home', mk(6.5, 6), { level: 'l3' });
    expect(beats.status).toBe('pass');
    expect(beats.bestReference).toEqual({ signature: 6.5, distinctiveness: 6 });
    expect(beats.thresholds).toMatchObject({ signature: 7, distinctiveness: 6.5, craft: 8 });
    const close = decide('home', mk(6.5, 6.5), { level: 'l3' });
    expect(close.status).toBe('fail');
    expect(close.reasons.join()).toMatch(/0.5 above the best reference: distinctiveness 6.5 vs 6.5/);
  });

  it('no-reference arenas keep the absolute bar on signature and distinctiveness', () => {
    const r = decide('home', ['a', 'b', 'c'].map((n) => j(n, null, { ...all(9), signature: 7 })), { level: 'l3', noReference: true });
    expect(r.status).toBe('fail');
    expect(r.thresholds.signature).toBe(8.5);
  });

  it('L2 gate skips signature and distinctiveness (no references to beat)', () => {
    const r = decide('home', [{ ...j('f', null, { ...all(8.5), signature: 5, distinctiveness: 5 }), level: 'l2' }], { level: 'l2' });
    expect(r.status).toBe('l2-pass');
  });

  it('L2 is a single-judge gate', () => {
    const l2 = (s: Scores): Judgement => ({ ...j('opus', null, s), level: 'l2' });
    expect(decide('home', [l2(all(8))], { level: 'l2' }).status).toBe('l2-pass');
    expect(decide('home', [l2({ ...all(9), legibility16: 7 })], { level: 'l2' }).status).toBe('fail');
  });
});

describe('lean-glyph pass rule', () => {
  const lean = { level: 'l3' as const, lean: true };
  // Signature and distinctiveness are deliberately low: they must not count.
  const spare = (v: number): Scores => ({ ...all(v), signature: 3, distinctiveness: 4 });

  it('passes at median rank 2 with legibility, craft and consistency ≥ 8.5', () => {
    const r = decide('home', [j('a', 2, spare(8.5)), j('b', 2, spare(9)), j('c', 3, spare(9))], lean);
    expect(r.status).toBe('pass');
    expect(r.lean).toBe(true);
    expect(r.counted).toEqual(['legibility16', 'craft', 'consistency']);
    expect(r.firsts).toBe(0);
  });

  it('fails at median rank 3', () => {
    const r = decide('home', [j('a', 3, spare(9)), j('b', 3, spare(9)), j('c', 1, spare(9))], lean);
    expect(r.status).toBe('fail');
    expect(r.reasons.join()).toMatch(/median rank 3 \(lean glyph needs ≤ 2\)/);
  });

  it('needs 8.5, not 8, on the counted categories', () => {
    const r = decide('home', [j('a', 1, { ...spare(9), craft: 8.4 }), j('b', 1, { ...spare(9), craft: 8.4 }), j('c', 1, spare(9))], lean);
    expect(r.status).toBe('fail');
    expect(r.bar).toBe(8.5);
    expect(r.reasons.join()).toMatch(/craft 8.4/);
  });

  it('scores the mean of the counted categories only', () => {
    const r = decide('home', [j('a', 1, { ...spare(9), craft: 8.7 }), j('b', 1, { ...spare(9), craft: 8.7 }), j('c', 1, spare(9))], lean);
    expect(r.score).toBe(8.9);
    expect(r.minCategory).toBe(8.7);
  });

  it('the same verdicts fail a standard icon', () => {
    expect(decide('home', [j('a', 2, spare(9)), j('b', 2, spare(9)), j('c', 1, spare(9))], { level: 'l3' }).status).toBe('fail');
  });

  it('without references the rank rule is skipped', () => {
    expect(decide('home', [j('a', null, spare(8.5)), j('b', null, spare(8.5)), j('c', null, spare(8.5))], { ...lean, noReference: true }).status).toBe('pass');
  });

  it('L2 gate for lean glyphs: the three counted categories at 8.5', () => {
    const l2 = (s: Scores): Judgement => ({ ...j('opus', null, s), level: 'l2' });
    expect(decide('home', [l2(spare(8.5))], { level: 'l2', lean: true }).status).toBe('l2-pass');
    expect(decide('home', [l2({ ...spare(9), legibility16: 8.2 })], { level: 'l2', lean: true }).status).toBe('fail');
  });
});

describe('feedback merge', () => {
  const parts = ['roof', 'body', 'door'];
  const fb = (part: string, issue: string, fix: string) => ({ part, issue, fix });

  it('maps judge wording onto DSL part names', () => {
    expect(mapPart('roof', parts)).toEqual({ part: 'roof', valid: true });
    expect(mapPart('the roof apex', parts)).toEqual({ part: 'roof', valid: true });
    expect(mapPart('doors', parts)).toEqual({ part: 'door', valid: true });
    expect(mapPart('Overall', parts)).toEqual({ part: 'general', valid: true });
    expect(mapPart('chimney', parts)).toEqual({ part: 'general', valid: false });
  });

  it('dedupes the same point from several judges and weights by agreement', () => {
    const merged = mergeFeedback(
      [
        j('a', 1, all(9), 'home', [fb('roof', 'Roof apex is too sharp at 16px', 'Round the apex join'), fb('door', 'Door too narrow', 'Widen the door to 4 units')]),
        j('b', 2, all(9), 'home', [fb('the roof', 'The roof apex looks too sharp and pointy', 'Use a rounder apex join')]),
        j('c', 1, all(9), 'home', [fb('roof', 'Roof overhang is missing', 'Extend eaves beyond the walls'), fb('chimney', 'Chimney is unclear', 'Remove the chimney')]),
      ],
      () => parts,
    );
    const apex = merged.find((m) => m.part === 'roof' && /apex/.test(m.issue))!;
    expect(apex.judges).toEqual(['a', 'b']);
    expect(apex.weight).toBe(0.67);
    expect(apex.issue).toBe('The roof apex looks too sharp and pointy');
    expect(merged.filter((m) => m.part === 'roof')).toHaveLength(2);
    const chimney = merged.find((m) => m.rawPart === 'chimney')!;
    expect(chimney).toMatchObject({ part: 'general', partValid: false, weight: 0.33 });
    expect(merged[0]).toBe(apex);
  });

  it('counts a judge once per merged item', () => {
    const merged = mergeFeedback([j('a', 1, all(9), 'home', [fb('door', 'Door too narrow at 16px', 'Widen the door'), fb('door', 'Door is too narrow', 'Widen door')])], () => parts);
    expect(merged).toHaveLength(1);
    expect(merged[0]!.weight).toBe(1);
  });

  it('jaccard ignores stopwords and plural/tense endings', () => {
    expect(jaccard('the strokes merge', 'stroke merged')).toBe(1);
    expect(jaccard('handle too long', 'lens is clipped')).toBe(0);
  });
});

describe('plateau', () => {
  it('needs more than N rounds of history', () => {
    expect(detectPlateau([7, 7, 7]).plateau).toBe(false);
  });
  it('flags no improvement over the last 3 rounds', () => {
    const p = detectPlateau([7.5, 7.4, 7.6, 7.5]);
    expect(p.plateau).toBe(true);
    expect(p.reason).toMatch(/gain 0.1 < 0.25/);
  });
  it('does not flag steady climbing', () => {
    expect(detectPlateau([6, 6.5, 7, 7.5]).plateau).toBe(false);
  });
  it('ignores unscored rounds (L1 fail) and respects the threshold', () => {
    expect(detectPlateau([7, NaN, 7.2, 7.1, 7.2]).plateau).toBe(true);
    expect(detectPlateau([7, 7.1, 7.1, 7.3], 3, 0.25).plateau).toBe(false);
    expect(detectPlateau([7, 7.1, 7.1, 7.3], 3, 0.5).plateau).toBe(true);
  });
});
