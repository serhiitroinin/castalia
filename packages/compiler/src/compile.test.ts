import { describe, expect, it } from 'vitest';
import { signatureVariants } from '@castalia/rulebook';
import { circle, container, defineIcon, line, part, polygon, polyline, roundedRect } from '@castalia/dsl';
import * as samples from '../../../icons/index.ts';
import { compileIcon, compileTarget, cornerOccupant, emitIcon, gapCandidates, pickSignature, signatureVertex, targetsFor } from './index.js';

const icons = Object.values(samples);
/** Snapshot the original samples plus the corner-rule edge cases; the rest are covered by lint. */
const snapshotted = [samples.bell, samples.chat, samples.file, samples.home, samples.search, samples.trash, samples.folder, samples.bookmark];

describe('sample snapshots', () => {
  for (const def of snapshotted) {
    for (const target of targetsFor(def)) {
      for (const sig of signatureVariants) {
        it(`${def.id} ${target}/${sig}`, () => {
          expect(compileTarget(def, target, sig).svg).toMatchSnapshot();
        });
      }
    }
  }
});

describe('svg output rules', () => {
  it('root carries currentColor, viewBox, round caps; parts are named groups with origins', () => {
    const { svg } = compileTarget(samples.bell, 'ui', 'control');
    expect(svg).toMatch(/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">/);
    expect(svg).toMatch(/<g data-part="body" data-origin="[\d.]+ [\d.]+">/);
    expect(svg).toMatch(/<g data-part="clapper" data-origin="[\d.]+ [\d.]+">/);
    expect(svg).not.toMatch(/\d\.\d{4,}/);
    expect(svg).not.toMatch(/#[0-9a-f]{3,6}|transform=/i);
  });

  it('display doubles the grid', () => {
    const c = compileTarget(samples.home, 'display', 'control');
    expect(c.svg).toContain('viewBox="0 0 48 48"');
    expect(c.svg).toContain('stroke-width="2.5"');
  });

  it('solid fills closed shapes with currentColor and cuts holes evenodd', () => {
    // file's solid variant cuts its text lines out of the page
    const { svg } = compileTarget(samples.file, 'ui-solid', 'control');
    expect(svg).toContain('fill="currentColor" fill-rule="evenodd"');
  });

  it('is deterministic', () => {
    for (const def of icons) expect(compileTarget(def, 'ui', 'hybrid').svg).toBe(compileTarget(def, 'ui', 'hybrid').svg);
  });
});

describe('signature passes', () => {
  const box = defineIcon({
    id: 'box',
    tier: 'lean',
    parts: () => ({ body: container(roundedRect(4, 4, 16, 16, 2), {}) }),
  });

  it('corner sharpens the bottom-left vertex with a mitre join', () => {
    const shape = container(roundedRect(4, 4, 16, 16, 2));
    expect(signatureVertex(shape)).toBe(3);
    const c = compileIcon(box, { signature: 'corner' });
    expect(c.svg).toContain('stroke-linejoin="miter"');
    expect(compileIcon(box, { signature: 'control' }).svg).not.toContain('miter');
  });

  it('corner-tr sharpens the top-right vertex', () => {
    const shape = container(roundedRect(4, 4, 16, 16, 2));
    expect(signatureVertex(shape, 'tr')).toBe(1);
    const c = compileIcon(box, { signature: 'corner-tr' });
    expect(c.resolved.parts[0]!.elements[0]).toMatchObject({ miter: [1] });
  });

  it('corner skips kept vertices that do not hold the corner', () => {
    const roof = container(polygon([[4, 20], [12, 4], [20, 20]]), { keep: [1] });
    expect(signatureVertex(roof)).toBe(0);
  });

  it('a feature holding the signature corner wins: nothing is sharpened', () => {
    const roof = container(polygon([[4, 20], [12, 4], [20, 20]]), { keep: [0] });
    expect(cornerOccupant(roof)).toEqual({ kind: 'feature', index: 0 });
    expect(signatureVertex(roof)).toBeNull();
    // file: the dog-ear holds the top-right corner
    const file = compileTarget(samples.file, 'ui', 'corner-tr');
    expect(file.svg).not.toContain('miter');
    // chat: the tail drops from the bottom edge, so both signature corners are free
    expect(compileTarget(samples.chat, 'ui', 'corner').svg).toContain('miter');
    expect(compileTarget(samples.chat, 'ui', 'corner-tr').svg).toContain('miter');
    // bookmark: the notched tail holds the bottom-left corner, so only corner-tr sharpens
    expect(compileTarget(samples.bookmark, 'ui', 'corner').svg).not.toContain('miter');
    expect(compileTarget(samples.bookmark, 'ui', 'corner-tr').svg).toContain('miter');
    // folder: the tab holds the top-left; both signature corners are free
    expect(compileTarget(samples.folder, 'ui', 'corner').svg).toContain('miter');
    expect(compileTarget(samples.folder, 'ui', 'corner-tr').svg).toContain('miter');
  });

  it('the other corners still take the signature radius when a feature wins', () => {
    const page = compileTarget(samples.file, 'ui', 'corner-tr').resolved.parts[0]!.elements[0]!;
    expect(page.kind === 'shape' && page.vertices.map((v) => v.r)).toEqual([3, 0, 0, 3, 3]);
  });

  it('an open container end at the corner is an opening, not a sharpen site', () => {
    const bin = container(polyline([[5, 6], [6, 21], [18, 21], [19, 6]]));
    expect(cornerOccupant(bin, 'tr')).toEqual({ kind: 'opening', index: 3 });
    expect(signatureVertex(bin, 'tr')).toBeNull();
    expect(signatureVertex(bin, 'bl')).toBe(1);
  });

  it('gaps cut exactly one site, highest priority first', () => {
    const two = defineIcon({
      id: 'two',
      tier: 'lean',
      parts: () => ({
        a: line([4, 8], [20, 8], { gap: { at: [12, 8], mode: 'break' } }),
        b: line([4, 16], [20, 16], { gap: { at: [12, 16], mode: 'break', priority: 2 } }),
      }),
    });
    const c = compileIcon(two, { signature: 'gaps' });
    expect(c.gap?.part).toBe('b');
    expect(c.parts[0]!.elements[0]!.subpaths).toHaveLength(1);
    expect(c.parts[1]!.elements[0]!.subpaths).toHaveLength(2);
  });

  it('hybrid never cuts a container break', () => {
    expect(compileTarget(samples.chat, 'ui', 'gaps').gap).not.toBeNull();
    expect(compileTarget(samples.chat, 'ui', 'hybrid').gap).toBeNull();
    expect(compileTarget(samples.chat, 'ui', 'hybrid-tr').gap).toBeNull();
  });

  it('hybrid-tr = corner-tr geometry + hybrid gaps', () => {
    const a = compileTarget(samples.trash, 'ui', 'hybrid-tr');
    expect(a.gap?.part).toBe(compileTarget(samples.trash, 'ui', 'hybrid').gap?.part);
    expect(a.resolved).toEqual(compileTarget(samples.trash, 'ui', 'corner-tr').resolved);
  });

  it('gapCandidates orders by priority, stable', () => {
    const els = [
      { role: 'base', filled: false, source: { options: { gap: { at: [0, 0], mode: 'meet' } } } },
      { role: 'base', filled: false, source: { options: { gap: { at: [1, 1], mode: 'meet', priority: 1 } } } },
      { role: 'base', filled: false, source: { options: { gap: { at: [2, 2], mode: 'meet' } } } },
    ] as never[];
    expect(gapCandidates(els, () => true).map((c) => c.site.at[0])).toEqual([1, 0, 2]);
  });
});

describe('defaults', () => {
  it('compiles with the locked corner-tr signature unless told otherwise', () => {
    expect(compileIcon(samples.mail).signature).toBe('corner-tr');
    expect(compileTarget(samples.mail, 'ui').svg).toBe(compileTarget(samples.mail, 'ui', 'corner-tr').svg);
  });
});

describe('emit', () => {
  it('writes canonical corner-tr svg per target plus motion json for animated icons', () => {
    const files = emitIcon(samples.bell).map((f) => f.path).sort();
    expect(files).toEqual([
      'display/bell.svg',
      'motion/bell.display.motion.json',
      'motion/bell.motion.json',
      'ui-solid/bell.svg',
      'ui/bell.svg',
    ]);
    expect(emitIcon(samples.bell).find((f) => f.path === 'ui/bell.svg')!.compiled!.signature).toBe('corner-tr');
    const motion = JSON.parse(emitIcon(samples.trash).find((f) => f.path === 'motion/trash.motion.json')!.contents);
    const [ox, oy] = motion.parts.lid.origin as [number, number];
    expect(ox).toBeGreaterThanOrEqual(2);
    expect(oy).toBeLessThanOrEqual(22);
    expect(motion.recipes[0].trigger).toBe('hover');
  });
});

describe('solid holes', () => {
  it('cuts holes from the fill but strokes only the outer contour, so a hole keeps its authored size', () => {
    const svg = compileTarget(samples.info, 'ui-solid').svg;
    const paths = svg.split('\n').filter((l) => l.startsWith('<path'));
    expect(paths).toHaveLength(2);
    expect(paths[0]).toContain('fill-rule="evenodd"');
    expect(paths[0]).toContain('stroke="none"');
    expect(paths[1]).not.toContain('fill=');
    // The outline path carries only the ring, not the mark's holes.
    expect(paths[1]!.match(/M/g)).toHaveLength(1);
  });
});

describe('open-form signature', () => {
  const open = (id: string, parts: Parameters<typeof defineIcon>[0]['parts']) => defineIcon({ id, tier: 'lean', parts });
  const picked = (def: ReturnType<typeof defineIcon>) => compileIcon(def, { signature: 'corner-tr' }).mark;

  it('squares the terminal furthest toward the top-right (largest x − y)', () => {
    // A tick: terminals at (4,12) and (20,6); the joint (10,18) scores low.
    const tick = open('tick', () => ({ mark: polyline([[4, 12], [10, 18], [20, 6]]) }));
    const c = compileIcon(tick, { signature: 'corner-tr' });
    expect(c.mark).toMatchObject({ kind: 'terminal', part: 'mark', at: [20, 6], source: 'auto' });
    const stub = c.svg.split('\n').find((l) => l.includes('stroke-linecap="square"'));
    expect(stub).toBeDefined();
    expect(c.svg.match(/stroke-linecap="square"/g)).toHaveLength(1);
  });

  it('mitres a joint when it is the top-right feature', () => {
    const chevron = open('chev', () => ({ mark: polyline([[6, 4], [18, 12], [6, 20]]) }));
    const c = compileIcon(chevron, { signature: 'corner-tr' });
    // (6,4) scores 2, the joint (18,12) scores 6.
    expect(c.mark).toMatchObject({ kind: 'joint', at: [18, 12] });
    expect(c.svg).toContain('stroke-linecap="butt" stroke-linejoin="miter"');
  });

  it('candidates within the margin tie; the top-most wins, then the right-most', () => {
    const k = (kind: 'terminal' | 'joint', at: [number, number], order: number) =>
      ({ kind, part: 'p', element: 0, subpath: 0, d: 0, at, score: at[0] - at[1], hidden: false, override: false, order }) as const;
    // Scores 14 and 14.4: within 0.5, so the higher one (y = 4) wins despite the lower score.
    expect(pickSignature([k('terminal', [20, 6], 0), k('terminal', [18, 4], 1)])!.at).toEqual([18, 4]);
    // Same y: the right-most wins.
    expect(pickSignature([k('terminal', [19.8, 6], 0), k('terminal', [20, 6], 1)])!.at).toEqual([20, 6]);
    // Same point: a terminal beats a joint, then construction order.
    expect(pickSignature([k('joint', [20, 6], 0), k('terminal', [20, 6], 1)])!.kind).toBe('terminal');
    // Outside the margin the score decides.
    expect(pickSignature([k('terminal', [20, 6], 0), k('terminal', [18, 5], 1)])!.at).toEqual([20, 6]);
    // Hidden candidates never win on their own.
    expect(pickSignature([{ ...k('terminal', [20, 6], 0), hidden: true }])).toBeNull();
  });

  it("signature: 'here' forces the pick onto that element", () => {
    const two = open('two', () => ({
      a: line([4, 4], [20, 4]),
      b: line([4, 20], [12, 12], { signature: 'here' }),
    }));
    expect(picked(two)).toMatchObject({ part: 'b', at: [12, 12], source: 'override' });
  });

  it('a point override picks the nearest terminal or joint on that element, hidden or not', () => {
    // The tip touches the shaft's end, so it is hidden; the point override still puts the mitre there.
    expect(picked(samples.arrowRight)).toMatchObject({ kind: 'joint', at: [18.75, 11.25], source: 'override' });
    const auto = open('arw', () => ({ arrow: part([line([4.5, 11.25], [19.5, 11.25]), polyline([[13.5, 5.25], [19.5, 11.25], [13.5, 17.25]])]) }));
    expect(picked(auto)).toMatchObject({ kind: 'terminal', at: [13.5, 5.25], source: 'auto' });
  });

  it("signature: 'none' on an element or a part opts it out", () => {
    const el = open('el', () => ({ a: line([4, 4], [20, 4], { signature: 'none' }), b: line([4, 20], [12, 12]) }));
    expect(picked(el)).toMatchObject({ part: 'b' });
    const pt = open('pt', () => ({ a: part(line([4, 4], [20, 4]), { signature: 'none' }), b: line([4, 20], [12, 12]) }));
    expect(picked(pt)).toMatchObject({ part: 'b' });
    const all = open('all', () => ({ a: part(line([4, 4], [20, 4]), { signature: 'none' }) }));
    expect(picked(all)).toBeNull();
    expect(compileIcon(all, { signature: 'corner-tr' }).svg).not.toContain('stroke-linecap="square"');
  });

  it('a circle-only icon carries no signature; an inner stroke takes it when there is one', () => {
    const ring = open('ring', () => ({ ring: circle([12, 12], 9) }));
    expect(picked(ring)).toBeNull();
    const clock = open('clk', () => ({ ring: circle([12, 12], 9), hands: polyline([[12, 7], [12, 12], [15, 14]]) }));
    expect(picked(clock)).toMatchObject({ part: 'hands', at: [12, 7] });
    expect(picked(samples.clock)).toMatchObject({ kind: 'terminal', part: 'minute' });
  });

  it('a terminal that runs into another stroke is hidden and skipped', () => {
    // Two strokes meet at (18,6): neither end would show a square cap, so the pick falls to (6,6).
    const ell = open('ell', () => ({ a: line([6, 6], [18, 6]), b: line([18, 6], [18, 18]) }));
    expect(picked(ell)).toMatchObject({ part: 'a', at: [6, 6] });
  });

  it('icons with a container keep the container corner', () => {
    expect(picked(samples.file)).toMatchObject({ source: 'auto' });
    expect(['corner', 'feature', 'opening']).toContain(picked(samples.file)!.kind);
  });

  it('the stub tips feed the live-area bounds', () => {
    const tick = open('tock', () => ({ mark: polyline([[4, 12], [10, 18], [20, 6]]) }));
    const el = compileIcon(tick, { signature: 'corner-tr' }).parts.flatMap((p) => p.elements).find((e) => e.signature);
    expect(el!.signature!.tips).toHaveLength(2);
    // The square cap reaches hw past the end along the stroke direction.
    const far = Math.max(...el!.signature!.tips.map((p) => p[0]));
    expect(far).toBeGreaterThan(20);
  });
});
