import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Scores } from './config.js';
import { carriedIcons, constructionHash, constructionHashes } from './carry.js';
import { collect, formatCollect, judgeRoot, leakCheck, stageForJudges } from './dispatch.js';
import { fakeL3Verdict } from './fake.js';
import { reviewHtml, trajectories } from './history.js';
import { ingest } from './ingest.js';
import type { L3Key } from './judging.js';
import { assessL1, nearCopyBar } from './l1.js';
import { diffPng } from './pixels.js';
import { isGlyph, tierOf, type RoundMeta } from './prepare.js';
import { roundDir, writeJson, write } from './runs.js';
import { loadRoundScore, renderReport, score, type RoundScore } from './score.js';
import { decide } from './judging.js';

const all = (n: number): Scores => ({ legibility16: n, craft: n, consistency: n, signature: n, distinctiveness: n });
const square = (x: number): string => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><rect x="${x}" y="4" width="10" height="16" fill="currentColor"/></svg>`;

let tmp: string;
const B = 'unit';

function seedRound(n: number): L3Key {
  const meta: RoundMeta = {
    batch: B,
    round: n,
    icons: ['home', 'bell'],
    files: { home: 'icons/home.ts', bell: 'icons/bell.ts' },
    parts: { home: ['roof', 'body'], bell: ['dome', 'clapper'] },
    goldenSource: 'test',
    references: { home: { noReference: false, equivalent: null, sources: {} }, bell: { noReference: false, equivalent: null, sources: {} } },
    levels: ['l3'],
    prepared: 'now',
  };
  const dir = roundDir(B, n);
  writeJson(join(dir, 'meta.json'), meta);
  writeJson(join(dir, 'l1.json'), []);
  write(join(dir, 'renders', 'home.svg'), square(4 + n));
  const key: L3Key = {
    level: 'l3',
    arenas: {
      home: { seed: 1, key: { A: 'lucide', B: 'castalia', C: 'tabler' }, names: {}, noReference: false, equivalent: null },
      bell: { seed: 2, key: { A: 'castalia', B: 'lucide' }, names: {}, noReference: false, equivalent: null },
    },
  };
  writeJson(join(dir, 'l3', 'key.json'), key);
  return key;
}

function verdictFile(judge: string, n: number, homeFirst: boolean, homeScore: number): string {
  const f = join(tmp, `${judge}-${n}.json`);
  const v = {
    level: 'l3',
    arenas: [
      {
        arena: 'home',
        ranking: homeFirst ? ['B', 'A', 'C'] : ['A', 'B', 'C'],
        scores: { A: all(8), B: all(homeScore), C: all(7) },
        feedback: [{ entry: 'B', part: 'roof', issue: 'Roof apex too sharp at 16px', fix: 'Round the apex join' }],
      },
      { arena: 'bell', ranking: ['B', 'A'], scores: { A: all(7), B: all(8) }, feedback: [{ entry: 'A', part: 'clapper', issue: 'Clapper merges with the dome', fix: 'Lower the clapper by 1 unit' }] },
    ],
  };
  // judges sometimes wrap JSON in a fence
  writeFileSync(f, judge === 'b' ? '```json\n' + JSON.stringify(v) + '\n```' : JSON.stringify(v));
  return f;
}

beforeAll(() => {
  tmp = mkdtempSync(join(tmpdir(), 'climb-test-'));
  process.env.CASTALIA_CLIMB_RUNS = join(tmp, 'runs');
});
afterAll(() => {
  rmSync(tmp, { recursive: true, force: true });
  delete process.env.CASTALIA_CLIMB_RUNS;
});

describe('ingest → score → history on disk', () => {
  it('round 1: pending until all three judges are in, then scores and briefs', () => {
    seedRound(1);
    ingest({ batch: B, round: 1, judge: 'a', file: verdictFile('a', 1, false, 7.5) });
    expect(score({ batch: B, round: 1 }).score.icons.find((i) => i.icon === 'home')!.status).toBe('pending');
    ingest({ batch: B, round: 1, judge: 'b', file: verdictFile('b', 1, false, 7.5) });
    ingest({ batch: B, round: 1, judge: 'c', file: verdictFile('c', 1, true, 7.5) });
    const r = score({ batch: B, round: 1 });
    const home = r.score.icons.find((i) => i.icon === 'home')!;
    expect(home.status).toBe('fail');
    expect(home.result!.medianRank).toBe(2);
    expect(r.feedback.find((f) => f.icon === 'home')).toMatchObject({ part: 'roof', weight: 1, judges: ['a', 'b', 'c'] });
    expect(existsSync(join(roundDir(B, 1), 'l3', 'report.md'))).toBe(true);
    const brief = readFileSync(join(roundDir(B, 1), 'briefs', 'home.md'), 'utf8');
    expect(brief).toContain('icons/home.ts');
    expect(brief).toContain('Roof apex too sharp');
    expect(brief).toContain('chamfer-leaf-tr');
    // raw verdict kept, unblinded judgement stored
    expect(existsSync(join(roundDir(B, 1), 'verdicts', 'l3', 'b.raw.json'))).toBe(true);
  });

  it('round 2: deltas against round 1, pass when the panel agrees', () => {
    seedRound(2);
    for (const j of ['a', 'b', 'c']) ingest({ batch: B, round: 2, judge: j, file: verdictFile(j, 2, j !== 'c', 8.5) });
    const r = score({ batch: B, round: 2 });
    const home = r.score.icons.find((i) => i.icon === 'home')!;
    expect(home.status).toBe('pass');
    expect(home.delta).toBe(1);
    expect(r.briefs.some((b) => b.endsWith('home.md'))).toBe(false);
    // bell: ours ranked last by everyone → still failing, still briefed; the batch is not done
    expect(r.briefs.some((b) => b.endsWith('bell.md'))).toBe(true);
    expect(r.score.batchPasses).toBe(false);
    expect(loadRoundScore(B, 2)?.round).toBe(2);
  });

  it('rejects a verdict for an unknown round or with a bad judge id', () => {
    expect(() => ingest({ batch: B, round: 9, judge: 'a', file: verdictFile('a', 9, true, 9) })).toThrow(/no round 9/);
    expect(() => ingest({ batch: B, round: 1, judge: '../x', file: verdictFile('a', 1, true, 9) })).toThrow(/judge id/);
  });

  it('history: trajectory + self-contained review page with a 48px diff', () => {
    const t = trajectories(B).find((x) => x.icon === 'home')!;
    expect(t.rounds.map((r) => [r.round, r.status, r.score])).toEqual([
      [1, 'fail', 7.5],
      [2, 'pass', 8.5],
    ]);
    const html = reviewHtml(B);
    expect(html).toContain('data:image/png;base64,');
    expect(html).toContain('px changed vs r1');
    expect(html).toContain('Roof apex too sharp'); // feedback applied in round 2
    expect(html).not.toMatch(/<script|https?:\/\/(?!www\.w3\.org)/);
  });
});

describe('fake judges', () => {
  it('produce valid, key-consistent verdicts', () => {
    const key = seedRound(3);
    const v = fakeL3Verdict(key, 'x', 3, { home: ['roof'] });
    expect(v.arenas.map((a) => a.arena).sort()).toEqual(['bell', 'home']);
    for (const a of v.arenas) expect([...a.ranking].sort()).toEqual(Object.keys(key.arenas[a.arena]!.key).sort());
  });
});

describe('L1', () => {
  const metrics = { inkDensity: 0.2, blur: 0.5, collisions: 0, collidingPairs: [], opticalOffset: [0, 0] as [number, number] } as never;
  it('near-copy bar rises above how alike the references are', () => {
    expect(nearCopyBar(null)).toBe(0.92);
    expect(nearCopyBar(0.85)).toBe(0.92);
    expect(nearCopyBar(0.95)).toBe(0.96);
    const sim = [{ source: 'tabler', name: 'search', value: 0.946 }];
    expect(assessL1({ lint: [], metrics, neighbourInk: [], similarity: sim }).failures).toHaveLength(1);
    expect(assessL1({ lint: [], metrics, neighbourInk: [], similarity: sim, referenceFloor: 0.997 }).failures).toHaveLength(0);
  });
  it('fails collisions and ink far from the golden neighbours, warns near', () => {
    const r = assessL1({ lint: [], metrics: { ...(metrics as object), collisions: 3, collidingPairs: ['a+b'] } as never, neighbourInk: [0.1], similarity: [] });
    expect(r.failures.join()).toMatch(/collisions: 3/);
    expect(r.failures.join()).toMatch(/2× the golden/);
    expect(assessL1({ lint: [], metrics, neighbourInk: [0.14], similarity: [] }).warnings.join()).toMatch(/ink density/);
  });

  it('only warns when a lean glyph is light, but still fails a heavy one', () => {
    const light = { ...(metrics as object), inkDensity: 0.04 } as never;
    expect(assessL1({ lint: [], metrics: light, neighbourInk: [0.1], similarity: [] }).failures.join()).toMatch(/ink density/);
    const lean = assessL1({ lint: [], metrics: light, neighbourInk: [0.1], similarity: [], tier: 'lean' });
    expect(lean.failures).toHaveLength(0);
    expect(lean.warnings.join()).toMatch(/ink density/);
    expect(assessL1({ lint: [], metrics, neighbourInk: [0.05], similarity: [], tier: 'lean' }).failures.join()).toMatch(/ink density/);
  });
});

describe('pixel diff', () => {
  it('reports no change for identical drawings and some change for a shift', () => {
    expect(diffPng(square(4), square(4)).changed).toBe(0);
    const d = diffPng(square(4), square(8));
    expect(d.changed).toBeGreaterThan(0);
    expect(d.png.subarray(1, 4).toString()).toBe('PNG');
  });
});

describe('lean glyphs in the round', () => {
  it('tierOf: the recorded tier wins; older rounds read tier from the construction', () => {
    expect(tierOf({ tiers: { x: 'rich' }, files: { x: 'icons/x.ts' } }, 'x')).toBe('rich');
    expect(tierOf({ files: { x: 'icons/x.ts' } }, 'x')).toBe('lean');
    expect(tierOf({ files: { home: 'icons/home.ts' } }, 'home')).toBe('standard');
    expect(tierOf({ files: {} }, 'gone')).toBe('standard');
  });

  it('isGlyph: the recorded list wins; older rounds read glyph: true from the construction', () => {
    expect(isGlyph({ glyphs: [], files: { x: 'icons/x.ts' } }, 'x')).toBe(false);
    expect(isGlyph({ files: { x: 'icons/x.ts' } }, 'x')).toBe(true);
    // A lean-tier object is not a glyph: it keeps the full pass rule.
    expect(isGlyph({ files: { bookmark: 'icons/bookmark.ts' } }, 'bookmark')).toBe(false);
    expect(isGlyph({ files: {} }, 'gone')).toBe(false);
  });

  it('the report states the lean rule, lists lean icons and blanks their uncounted categories', () => {
    const js = ['a', 'b', 'c'].map((judge) => ({
      icon: 'x', level: 'l3' as const, judge, rank: 2, entrants: 4, scores: { ...all(9), signature: 3 }, feedback: [], competitors: [],
    }));
    const result = decide('x', js as never, { level: 'l3', lean: true });
    expect(result.status).toBe('pass');
    const rs: RoundScore = {
      batch: B, round: 9, level: 'l3', judges: ['a', 'b', 'c'], batchPasses: true, flags: [],
      icons: [{ icon: 'x', file: 'icons/x.ts', l1: null, result, status: result.status, score: result.score, prevScore: null, delta: null, plateau: false, equivalent: null }],
    };
    const md = renderReport(rs, [], js as never);
    expect(md).toContain('Lean glyphs: signature and distinctiveness do not count; median rank ≤ 2');
    expect(md).toContain('Lean glyphs in this round: x.');
    expect(md).toMatch(/\| x \(lean\) \| pass \| 2\/4 \| 0\/3 \| 9\.0 \| 9\.0 \| 9\.0 \| – \| – \| 9\.00/);
  });
});

describe('judge-prep staging', () => {
  const packet = (): string => {
    const p = join(tmp, 'packet');
    rmSync(p, { recursive: true, force: true });
    write(join(p, 'prompt.md'), '# Icon arena\n\n- `arena-home.png`\n');
    writeJson(join(p, 'schema.json'), { type: 'object' });
    write(join(p, 'arena-home.png'), 'png');
    return p;
  };

  it('copies the packet once per judge, wipes old copies, and fills the task text', () => {
    const root = judgeRoot(7, join(tmp, 'stage'));
    expect(root).toMatch(/[/\\]arena-[0-9a-f]{10}$/);
    expect(root).not.toMatch(/castalia|r07|07/i);
    expect(judgeRoot(7, join(tmp, 'stage'))).toBe(root);
    write(join(root, 'l3-opus', 'stale.txt'), 'old');
    const slots = stageForJudges(packet(), root, ['opus', 'codex', 'muse']);
    expect(slots.map((s) => s.judge)).toEqual(['opus', 'codex', 'muse']);
    expect(existsSync(join(root, 'l3-opus', 'stale.txt'))).toBe(false);
    expect(existsSync(join(root, 'l3-codex', 'arena-home.png'))).toBe(true);
    expect(existsSync(join(root, 'out'))).toBe(true);
    const opus = slots[0]!;
    expect(opus.out).toBe(join(root, 'out', 'l3-opus.json'));
    expect(opus.task).toBe(
      `You are a judge. Everything you need is in the folder \`${join(root, 'l3-opus')}\`. Read \`prompt.md\` there and follow it exactly. Look at every PNG it lists, at real size as well as zoomed. Write your verdict as a single JSON object to \`${opus.out}\`, validating against \`schema.json\` in the same folder. Do not read any other files or folders, and do not search the web. Reply with only the output path when done.`,
    );
  });

  it('fails loudly on library names or key files and removes the copies', () => {
    const root = judgeRoot(8, join(tmp, 'stage'));
    const p = packet();
    write(join(p, 'prompt.md'), 'Entry B is from Material Symbols');
    expect(() => stageForJudges(p, root, ['opus'])).toThrow(/blindness leak[\s\S]*mentions material/);
    expect(existsSync(join(root, 'l3-opus'))).toBe(false);
    const q = packet();
    writeJson(join(q, 'key.json'), { level: 'l3' });
    expect(() => stageForJudges(q, root, ['opus'])).toThrow(/unblinding file key\.json/);
    expect(leakCheck(packet())).toEqual([]);
  });
});

describe('carry forward unchanged passes (--only-changed)', () => {
  const C = 'carry';
  const arenaKeys: L3Key['arenas'] = {
    home: { seed: 1, key: { A: 'lucide', B: 'castalia', C: 'tabler' }, names: {}, noReference: false, equivalent: null },
    bell: { seed: 2, key: { A: 'castalia', B: 'lucide' }, names: {}, noReference: false, equivalent: null },
  };

  function seed(batch: string, n: number, judged: string[], opts: { hashes?: Record<string, string>; carried?: Record<string, number> } = {}): void {
    const dir = roundDir(batch, n);
    const meta: RoundMeta = {
      batch, round: n, icons: ['home', 'bell'],
      files: { home: 'icons/home.ts', bell: 'icons/bell.ts' },
      parts: { home: ['roof', 'body'], bell: ['dome', 'clapper'] },
      ...(opts.hashes ? { hashes: opts.hashes } : {}),
      goldenSource: 'test',
      references: { home: { noReference: false, equivalent: null, sources: {} }, bell: { noReference: false, equivalent: null, sources: {} } },
      levels: ['l3'], prepared: 'now',
    };
    writeJson(join(dir, 'meta.json'), meta);
    writeJson(join(dir, 'l1.json'), []);
    const key: L3Key = { level: 'l3', arenas: Object.fromEntries(judged.map((id) => [id, arenaKeys[id]!])), ...(opts.carried ? { carried: opts.carried } : {}) };
    writeJson(join(dir, 'l3', 'key.json'), key);
  }

  /** Each judge's verdict: `pass` icons get ours first at `score`, the rest ours last at 6. */
  function judgeAll(batch: string, n: number, judged: string[], pass: string[], score = 8.5): void {
    for (const judge of ['a', 'b', 'c']) {
      const arenas = judged.map((id) => {
        const k = arenaKeys[id]!.key;
        const ours = Object.keys(k).find((l) => k[l] === 'castalia')!;
        const others = Object.keys(k).filter((l) => l !== ours);
        const ok = pass.includes(id);
        return {
          arena: id,
          ranking: ok ? [ours, ...others] : [...others, ours],
          scores: Object.fromEntries(Object.keys(k).map((l) => [l, l === ours ? all(ok ? score : 6) : all(7.5)])),
          feedback: [{ entry: ours, part: 'general', issue: 'Too heavy at 16px', fix: 'Thin the outline' }],
        };
      });
      const f = join(tmp, `${batch}-${n}-${judge}.json`);
      writeFileSync(f, JSON.stringify({ level: 'l3', arenas }));
      ingest({ batch, round: n, judge, file: f });
    }
  }

  it('carries only a latest-L3 pass whose construction hash is unchanged', () => {
    seed(C, 1, ['home', 'bell'], { hashes: { home: 'h1', bell: 'b1' } });
    judgeAll(C, 1, ['home', 'bell'], ['home']);
    expect(score({ batch: C, round: 1 }).score.icons.map((i) => i.status)).toEqual(['pass', 'fail']);
    expect(carriedIcons(C, 2, { home: 'h1', bell: 'b1' })).toEqual({ home: 1 }); // bell failed: re-judged
    expect(carriedIcons(C, 2, { home: 'h2', bell: 'b1' })).toEqual({}); // home edited: re-judged
  });

  it('score keeps the carried pass, does not count it as judged, and holds back the batch pass', () => {
    seed(C, 2, ['bell'], { hashes: { home: 'h1', bell: 'b2' }, carried: { home: 1 } });
    judgeAll(C, 2, ['bell'], ['bell']);
    const r = score({ batch: C, round: 2 });
    const home = r.score.icons.find((i) => i.icon === 'home')!;
    expect(home).toMatchObject({ status: 'pass', carried: 1, score: null, delta: null, plateau: false });
    expect(home.result!.medianRank).toBe(1); // round 1's result, shown for reference
    expect(r.score.icons.find((i) => i.icon === 'bell')!.status).toBe('pass');
    expect(r.score.batchPasses).toBe(false);
    expect(r.score.confirmationPending).toBe(true);
    expect(r.feedback.every((f) => f.icon === 'bell')).toBe(true);
    expect(r.briefs).toEqual([]);
    expect(r.report).toContain('carried: 1');
    expect(r.report).toContain('Batch passes pending a full confirmation round');
    expect(trajectories(C).find((t) => t.icon === 'home')!.rounds.map((x) => x.score)).toEqual([8.5, null]);
  });

  it('a carried pass chains back to the round that judged it; the confirmation round deltas skip carried rounds', () => {
    expect(carriedIcons(C, 3, { home: 'h1', bell: 'b2' })).toEqual({ home: 1, bell: 2 });
    seed(C, 3, ['home', 'bell'], { hashes: { home: 'h1', bell: 'b2' } });
    judgeAll(C, 3, ['home', 'bell'], ['home', 'bell'], 9);
    const r = score({ batch: C, round: 3 });
    const home = r.score.icons.find((i) => i.icon === 'home')!;
    expect(home.carried).toBeUndefined();
    expect(home.prevScore).toBe(8.5); // round 1, not the carried round 2
    expect(home.delta).toBe(0.5);
    expect(r.score.batchPasses).toBe(true);
    expect(r.score.confirmationPending).toBe(false);
  });

  it('a passing round without hashes counts as changed unless --assume-unchanged lists the icon', () => {
    seed('legacy', 1, ['home', 'bell']);
    judgeAll('legacy', 1, ['home', 'bell'], ['home', 'bell']);
    score({ batch: 'legacy', round: 1 });
    expect(carriedIcons('legacy', 2, { home: 'h', bell: 'b' })).toEqual({});
    expect(carriedIcons('legacy', 2, { home: 'h', bell: 'b' }, ['home'])).toEqual({ home: 1 });
  });

  it('collect: needs three verdict files, rejects invalid ones, then scores and prints a compact table', () => {
    seed(C, 4, ['bell'], { hashes: { home: 'h1', bell: 'b3' }, carried: { home: 3 } });
    const key = JSON.parse(readFileSync(join(roundDir(C, 4), 'l3', 'key.json'), 'utf8')) as L3Key;
    const root = judgeRoot(4, join(tmp, 'collect'));
    const put = (judge: string, body: unknown): void => write(join(root, 'out', `l3-${judge}.json`), JSON.stringify(body));
    put('opus', fakeL3Verdict(key, 'opus', 4));
    put('codex', fakeL3Verdict(key, 'codex', 4));
    expect(() => collect({ batch: C, round: 4, root })).toThrow(/only 2\/3 verdicts in[\s\S]*missing muse: .*l3-muse\.json/);
    put('muse', { level: 'l3', arenas: [] });
    expect(() => collect({ batch: C, round: 4, root })).toThrow(/invalid verdicts[\s\S]*muse/);
    put('muse', fakeL3Verdict(key, 'muse', 4));
    const r = collect({ batch: C, round: 4, root });
    expect(r.ingested).toEqual(['opus', 'codex', 'muse']);
    expect(r.missing).toEqual([]);
    expect(r.briefsDir).toBe(join(roundDir(C, 4), 'briefs'));
    const table = formatCollect(r.score);
    expect(table).toMatch(/^icon\s+status\s+rank\s+legibility16\s+craft\s+consistency\s+signature\s+distinctiveness$/m);
    expect(table).toMatch(/^home\s+carried r3\s+1\s+9\/8\s+9\/8\s+9\/8\s+9\/8\s+9\/8$/m);
    expect(table).toMatch(/^bell\s+(pass|fail)\s+\d/m);
    expect(table).toMatch(/\d+(\.\d)?\/\d+(\.\d)?/);
    expect(table).toMatch(/pass \d\/2 \(1 carried, not re-judged\)/);
    expect(table).not.toMatch(/briefs/);
  });

  it('hashes construction files by content', () => {
    const h = constructionHash('icons/home.ts');
    expect(h).toMatch(/^[0-9a-f]{16}$/);
    expect(constructionHashes({ home: 'icons/home.ts', gone: 'icons/nope-nope.ts' })).toEqual({ home: h });
  });
});

describe('round-form arenas', () => {
  it('asks judges to score signature as family discipline only where the icon carries no mark', async () => {
    const { l3Prompt } = await import('./prompts.js');
    const plain = l3Prompt({ arenas: [{ file: 'arena-a.png', arena: 'a', letters: ['A', 'B'] }] });
    expect(plain).not.toContain('Round-form arenas');
    const round = l3Prompt({ arenas: [{ file: 'arena-g.png', arena: 'g', letters: ['A', 'B'], unmarked: true }] });
    expect(round).toContain('Round-form arenas');
    expect(round).toContain('arena `g`, entries A, B — round form');
  });
});
