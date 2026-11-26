import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { PixelMetrics } from '@castalia/render';
import { collect, formatCollect, judgeOut, leakCheck, stageForJudges } from './dispatch.js';
import { fakeVerdict } from './fake.js';
import { formatTrajectories, trajectories } from './history.js';
import { assessL1, nearCopyBar } from './l1.js';
import { acceptedNames, hitAt, matches, words } from './meaning.js';
import { parseVerdict, VerdictError, type NamingKey } from './naming.js';
import { assignCodes, type RoundMeta } from './prepare.js';
import type { Concept } from './refs.js';
import { roundDir, write, writeJson } from './runs.js';
import { decide, firstsNeeded } from './score.js';

const concepts = new Map<string, Concept>([
  ['settings', { id: 'settings', libs: { lucide: 'cog', tabler: 'settings', phosphor: 'gear-six' } }],
  ['bell', { id: 'bell', libs: { material: 'notifications', fluent: 'alert' } }],
]);
const meaning = { concepts: { gear: ['settings'] }, accept: { gear: ['preferences'], bell: ['reminder'] } };

describe('name matching', () => {
  it('normalises case, punctuation, plurals and library suffixes', () => {
    expect(words('Notifications!')).toEqual(['notification']);
    expect(words('search-01')).toEqual(['search']);
    expect(words('glass')).toEqual(['glass']);
  });

  it('accepts the id, mapped concepts, every library name and the accept list', () => {
    const a = acceptedNames('gear', concepts, meaning);
    // stored normalised (plurals folded); matching normalises guesses the same way
    expect(a).toEqual(expect.arrayContaining(['gear', 'setting', 'cog', 'gear six', 'preference']));
    expect(acceptedNames('bell', concepts, meaning)).toEqual(expect.arrayContaining(['bell', 'notification', 'alert', 'reminder']));
  });

  it('a guess matches when it contains an accepted name as whole words', () => {
    const a = acceptedNames('gear', concepts, meaning);
    expect(matches('Settings', a)).toBe(true);
    expect(matches('app settings cog', a)).toBe(true);
    expect(matches('sun', a)).toBe(false);
    expect(matches('gearbox', a)).toBe(false);
    expect(matches('down left arrow', ['arrow down left'])).toBe(true);
    expect(matches('down arrow', ['arrow down left'])).toBe(false);
  });

  it('reports the position of the first right guess', () => {
    const a = acceptedNames('bell', concepts, meaning);
    expect(hitAt(['notifications'], a)).toBe(1);
    expect(hitAt(['cup', 'bell'], a)).toBe(2);
    expect(hitAt(['cup', 'lamp'], a)).toBeNull();
  });
});

describe('pass rule', () => {
  const acc = ['bell', 'notification'];
  const ans = (...firsts: string[]) => firsts.map((g, k) => ({ icon: 'bell', judge: `j${k}`, guesses: [g, 'bell'] }));

  it('2 of 3 needed with three judges', () => {
    expect(firstsNeeded(3)).toBe(2);
    expect(firstsNeeded(4)).toBe(3);
  });

  it('passes when 2 of 3 first guesses are right', () => {
    const d = decide(ans('bell', 'notifications', 'cup'), acc);
    expect(d.status).toBe('pass');
    expect(d.first).toBe(2);
    expect(d.any).toBe(3);
  });

  it('a right second guess does not count toward the pass', () => {
    expect(decide(ans('bell', 'cup', 'lamp'), acc).status).toBe('fail');
  });

  it('is pending while a judge is missing, even if the others agree', () => {
    expect(decide(ans('bell', 'bell'), acc).status).toBe('pending');
  });
});

describe('verdicts', () => {
  const key: NamingKey = { codes: { 'q-01': 'bell', 'q-02': 'gear' } };

  it('unblinds answers through the key', () => {
    const a = parseVerdict({ answers: [{ image: 'q-02', guesses: ['settings'] }, { image: 'q-01', guesses: ['bell', 'alarm'] }] }, key, 'x');
    expect(a).toEqual([
      { icon: 'gear', judge: 'x', guesses: ['settings'] },
      { icon: 'bell', judge: 'x', guesses: ['bell', 'alarm'] },
    ]);
  });

  it('rejects too many guesses, unknown, duplicate and missing images', () => {
    expect(() => parseVerdict({ answers: [{ image: 'q-01', guesses: ['a', 'b', 'c', 'd'] }] }, key, 'x')).toThrow(VerdictError);
    expect(() => parseVerdict({ answers: [{ image: 'q-01', guesses: ['a'] }, { image: 'q-01', guesses: ['a'] }, { image: 'q-02', guesses: ['b'] }] }, key, 'x')).toThrow(/twice/);
    expect(() => parseVerdict({ answers: [{ image: 'q-01', guesses: ['a'] }] }, key, 'x')).toThrow(/q-02 has no answer/);
    expect(() => parseVerdict({ answers: [{ image: 'q-09', guesses: ['a'] }, { image: 'q-01', guesses: ['a'] }, { image: 'q-02', guesses: ['a'] }] }, key, 'x')).toThrow(/unknown image q-09/);
  });

  it('fake verdicts round-trip through validation', () => {
    expect(parseVerdict(fakeVerdict(key, 'f'), key, 'f')).toHaveLength(2);
  });
});

describe('image codes', () => {
  const ids = ['a', 'b', 'c', 'd', 'e', 'f'];
  it('are a stable permutation per (batch, round) and reshuffle across rounds', () => {
    const r1 = assignCodes('b', 1, ids);
    expect(assignCodes('b', 1, ids)).toEqual(r1);
    expect(Object.values(r1).sort()).toEqual(ids);
    expect(Object.keys(r1)[0]).toBe('q-01');
    expect(Object.values(assignCodes('b', 2, ids))).not.toEqual(Object.values(r1));
  });
});

describe('L1', () => {
  const metrics = (over: Partial<PixelMetrics> = {}): PixelMetrics => ({
    icon: 'x',
    target: 'ui-16',
    px: 16,
    inkDensity: 0.2,
    blur: 0.3,
    collisions: 0,
    collidingPairs: [],
    opticalOffset: [0, 0],
    centroidOffset: [0, 0],
    boxOffset: [0, 0],
    ...over,
  });

  it('holds ink to the seed set median; lean icons may run light', () => {
    expect(assessL1({ lint: [], metrics: metrics(), seedInk: 0.2, similarity: [] }).failures).toEqual([]);
    expect(assessL1({ lint: [], metrics: metrics({ inkDensity: 0.08 }), seedInk: 0.2, similarity: [] }).failures[0]).toMatch(/seed set/);
    expect(assessL1({ lint: [], metrics: metrics({ inkDensity: 0.08 }), seedInk: 0.2, similarity: [], lean: true }).failures).toEqual([]);
  });

  it('fails collisions and a far-off optical centre', () => {
    const r = assessL1({ lint: [], metrics: metrics({ collisions: 2, collidingPairs: ['a#0+b#0'], opticalOffset: [1.2, 0] }), seedInk: null, similarity: [] });
    expect(r.failures).toHaveLength(2);
  });

  it('near-copy bar rises with how alike the references are', () => {
    expect(nearCopyBar(null)).toBe(0.92);
    expect(nearCopyBar(0.99)).toBe(1);
  });
});

describe('round on disk: stage → collect → score → history', () => {
  let tmp: string;
  const B = 'unit';

  function seedRound(n: number): NamingKey {
    const meta: RoundMeta = { batch: B, round: n, icons: ['bell', 'gear', 'broken'], files: { bell: 'icons/bell.ts', gear: 'icons/gear.ts', broken: 'icons/broken.ts' }, references: {}, seedInk: 0.2, prepared: 'now' };
    const dir = roundDir(B, n);
    writeJson(join(dir, 'meta.json'), meta);
    writeJson(join(dir, 'l1.json'), [
      { icon: 'bell', file: 'icons/bell.ts', ok: true, failures: [], warnings: ['16px blur 0.75'], lint: [], metrics: null, inkRatio: 1, similarity: [] },
      { icon: 'gear', file: 'icons/gear.ts', ok: true, failures: [], warnings: [], lint: [], metrics: null, inkRatio: 1, similarity: [] },
      { icon: 'broken', file: 'icons/broken.ts', ok: false, failures: ['does not compile: boom'], warnings: [], lint: [], metrics: null, inkRatio: null, similarity: [] },
    ]);
    const key: NamingKey = { codes: assignCodes(B, n, ['bell', 'gear']) };
    writeJson(join(dir, 'key.json'), key);
    write(join(dir, 'packet', 'prompt.md'), '# What does this icon show?\n');
    writeJson(join(dir, 'packet', 'schema.json'), {});
    for (const c of Object.keys(key.codes)) write(join(dir, 'packet', `${c}.png`), 'png');
    return key;
  }

  beforeAll(() => {
    tmp = mkdtempSync(join(tmpdir(), 'climb-test-'));
    process.env.CASTALIA_CLIMB_RUNS = join(tmp, 'runs');
  });
  afterAll(() => {
    rmSync(tmp, { recursive: true, force: true });
    delete process.env.CASTALIA_CLIMB_RUNS;
  });

  it('stages blind copies and refuses leaky packets', () => {
    seedRound(1);
    const root = join(tmp, 'judges');
    const slots = stageForJudges(join(roundDir(B, 1), 'packet'), root, ['a', 'b', 'c'], ['bell', 'gear']);
    expect(slots.map((s) => existsSync(join(s.dir, 'prompt.md')))).toEqual([true, true, true]);
    expect(slots[0]!.task).not.toMatch(/unit|round|castalia/i);

    const leaky = join(tmp, 'leaky');
    mkdirSync(leaky);
    writeFileSync(join(leaky, 'bell.png'), '');
    writeFileSync(join(leaky, 'key.json'), '{}');
    writeFileSync(join(leaky, 'prompt.md'), 'compare with Lucide');
    expect(leakCheck(leaky, ['bell']).map((l) => l.problem)).toEqual(expect.arrayContaining(['file named after icon bell', 'unblinding file key.json', 'mentions lucide']));
    expect(() => stageForJudges(leaky, join(tmp, 'j2'), ['a'], ['bell'])).toThrow(/blindness leak/);
  });

  it('collects, scores, writes report and briefs, and tracks history', () => {
    const root = join(tmp, 'judges');
    const key = seedRound(1);
    expect(() => collect({ batch: B, round: 1, judges: ['a', 'b', 'c'], root })).toThrow(/only 0\/3/);
    writeJson(judgeOut(root, 'a'), fakeVerdict(key, 'a', ['gear']));
    writeFileSync(judgeOut(root, 'b'), '```json\n' + JSON.stringify(fakeVerdict(key, 'b', ['gear'])) + '\n```');
    writeJson(judgeOut(root, 'c'), fakeVerdict(key, 'c'));
    const r = collect({ batch: B, round: 1, judges: ['a', 'b', 'c'], root });
    const status = Object.fromEntries(r.score.icons.map((i) => [i.icon, i.status]));
    expect(status).toEqual({ bell: 'pass', gear: 'fail', broken: 'l1-fail' });
    expect(r.score.batchPasses).toBe(false);
    expect(formatCollect(r.score)).toMatch(/gear\s+fail\s+1\/3\s+3\/3/);
    const brief = readFileSync(join(r.briefsDir, 'gear.md'), 'utf8');
    expect(brief).toMatch(/Only 1 of 3/);
    expect(brief).toMatch(/blob/);
    expect(readFileSync(join(r.briefsDir, 'broken.md'), 'utf8')).toMatch(/does not compile/);
    expect(existsSync(join(r.briefsDir, 'bell.md'))).toBe(false);
    expect(readFileSync(r.reportFile, 'utf8')).toMatch(/bell: 16px blur/);

    const key2 = seedRound(2);
    const root2 = join(tmp, 'judges2');
    for (const j of ['a', 'b', 'c']) writeJson(judgeOut(root2, j), fakeVerdict(key2, j));
    collect({ batch: B, round: 2, judges: ['a', 'b', 'c'], root: root2 });
    const gear = trajectories(B).find((t) => t.icon === 'gear')!;
    expect(gear.rounds.map((x) => x.status)).toEqual(['fail', 'pass']);
    expect(formatTrajectories(trajectories(B))).toMatch(/gear\s+r1 fail 1\/3\s+→\s+r2 pass 3\/3/);
  });

  it('stops on an invalid verdict and names the judge', () => {
    const key = seedRound(3);
    const root = join(tmp, 'judges3');
    writeJson(judgeOut(root, 'a'), fakeVerdict(key, 'a'));
    writeJson(judgeOut(root, 'b'), { answers: [] });
    writeJson(judgeOut(root, 'c'), fakeVerdict(key, 'c'));
    expect(() => collect({ batch: B, round: 3, judges: ['a', 'b', 'c'], root })).toThrow(/b \(/);
  });
});
