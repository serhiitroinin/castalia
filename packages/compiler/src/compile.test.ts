import { describe, expect, it } from 'vitest';
import { characterSignatures, characterVariants, signatureVariants, grids } from '@castalia/rulebook';
import { circle, container, defineIcon, geometry as G, line, part, polygon, polyline, roundedRect, type Vec } from '@castalia/dsl';
import * as samples from '../../../icons/index.ts';
import {
  chamferContainer,
  chamferLeafContainer,
  chamferLeg,
  compileIcon,
  compileTarget,
  cornerOccupant,
  emitIcon,
  gapCandidates,
  leafContainer,
  pickSignature,
  signatureVertex,
  targetsFor,
  tightGrid,
  tunedChamferContainer,
} from './index.js';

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
    // chat: the tail drops from the bottom edge near the left and holds the bottom-left corner,
    // so only corner-tr sharpens
    expect(compileTarget(samples.chat, 'ui', 'corner').svg).not.toContain('miter');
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
  it('compiles with the locked chamfer-tr signature unless told otherwise', () => {
    expect(compileIcon(samples.mail).signature).toBe('chamfer-tr');
    expect(compileTarget(samples.mail, 'ui').svg).toBe(compileTarget(samples.mail, 'ui', 'chamfer-tr').svg);
  });
});

describe('emit', () => {
  it('writes canonical chamfer-tr svg per target plus motion json for animated icons', () => {
    const files = emitIcon(samples.bell).map((f) => f.path).sort();
    expect(files).toEqual([
      'display/bell.svg',
      'motion/bell.display.motion.json',
      'motion/bell.motion.json',
      'ui-solid/bell.svg',
      'ui/bell.svg',
    ]);
    expect(emitIcon(samples.bell).find((f) => f.path === 'ui/bell.svg')!.compiled!.signature).toBe('chamfer-tr');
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
    // The base stops one stroke short of the end; the stub redraws that stretch plus hw past the
    // endpoint with butt caps, so no stretch of the stroke is drawn twice.
    const el = c.parts[0]!.elements[0]!;
    const base = el.subpaths[0]!;
    const near = [G.subpathStart(base), G.subpathEnd(base)].sort((p, q) => G.dist(p, [20, 6]) - G.dist(q, [20, 6]))[0]!;
    expect(G.dist(near, [20, 6])).toBeCloseTo(grids.ui.stroke);
    const stub = el.signature!.stub;
    expect(G.dist(G.subpathStart(stub), near)).toBeCloseTo(0);
    const tip = G.subpathEnd(stub);
    expect(G.dist(tip, [20, 6])).toBeCloseTo(grids.ui.stroke / 2);
    expect(c.svg.match(/stroke-linecap="butt"/g)).toHaveLength(1);
    expect(c.svg).not.toContain('stroke-linecap="square"');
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

describe('character bake-off targets', () => {
  const ui = grids.ui;
  const box = defineIcon({
    id: 'box',
    tier: 'lean',
    parts: (ctx) => ({ body: container(roundedRect(ctx.s(3), ctx.s(3), ctx.s(18), ctx.s(18), ctx.r.outer)) }),
  });
  const shapeOf = (c: ReturnType<typeof compileIcon>) => {
    const el = c.resolved.parts[0]!.elements[0]!;
    if (el.kind !== 'shape') throw new Error('not a shape');
    return el;
  };

  it('the locked default is the tuned chamfer; control stays corner-tr', () => {
    expect(characterSignatures.control).toBe('corner-tr');
    expect(characterSignatures.chamfer).toBe('chamfer-tr');
    expect(characterSignatures['chamfer-leaf']).toBe('chamfer-leaf-tr');
    expect(signatureVariants).toContain('chamfer-tr');
    expect(signatureVariants).toContain('chamfer-leaf-tr');
    for (const def of icons) {
      for (const target of targetsFor(def)) {
        expect(compileTarget(def, target).svg).toBe(compileTarget(def, target, 'chamfer-tr').svg);
      }
    }
  });

  it('chamfer + leaf: chamfered top-right, leaf bottom-left picked after the chamfer insert', () => {
    const square = container(polygon([[4, 4], [20, 4], [20, 20], [4, 20]]));
    const out = chamferLeafContainer(square, 3, 3, 4.5);
    // tr (index 1) split into two sharp vertices; bl moved from index 3 to 4.
    expect(out.vertices.map((v) => [v.x, v.y, v.r])).toEqual([
      [4, 4, 3],
      [17, 4, 0],
      [20, 7, 0],
      [20, 20, 3],
      [4, 20, 4.5],
    ]);
    expect(out.miter).toEqual([1, 2]);
    // A kept bottom-left vertex is left alone; the chamfer still happens.
    const kept = chamferLeafContainer(container(polygon([[4, 4], [20, 4], [20, 20], [4, 20]]), { keep: [3] }), 3, 3, 4.5);
    expect(kept.vertices.map((v) => v.r)).toEqual([3, 0, 0, 3, 0]);
    expect(kept.keep).toEqual([4]);
    // A feature at the top-right (file's dog-ear) wins over the chamfer; the leaf still applies.
    const c = compileTarget(samples.file, 'ui', 'chamfer-leaf-tr');
    expect(c.svg).toBe(compileTarget(samples.file, 'ui', 'leaf-tr').svg);
    // Open forms: a slanted terminal (a clip-path cut), unlike the tuned chamfer-tr.
    expect(compileTarget(samples.check, 'ui', 'chamfer-leaf-tr').svg).toContain('clip-path=');
  });

  it('the slanted terminal follows stroke-width: a clipped square-cap stroke, no filled stub', () => {
    for (const target of ['ui', 'display'] as const) {
      const c = compileTarget(samples.check, target, 'chamfer-leaf-tr');
      expect(c.mark?.kind).toBe('terminal');
      const id = `castalia-check${target === 'display' ? '-display' : ''}-cut`;
      expect(c.svg).not.toContain('fill="currentColor"');
      expect(c.svg).toMatch(new RegExp(`^<svg [^\\n]*>\\n<defs><clipPath id="${id}"><path d="[^"]+"/></clipPath></defs>\\n`));
      expect(c.svg).toContain(`stroke-linecap="square" clip-path="url(#${id})"/>`);
      // The stub inherits the root stroke-width (no per-element override), so an edit on <svg> reaches it.
      const stub = c.svg.split('\n').find((l) => l.includes('clip-path='))!;
      expect(stub).not.toContain('stroke-width');
      expect(c.svg.match(/clip-path=/g)).toHaveLength(1);
    }
  });

  it('chamfer replaces exactly the signature vertex with two sharp vertices on a 45° cut', () => {
    const shape = container(roundedRect(3, 3, 18, 18, 3));
    const tr = signatureVertex(shape, 'tr')!;
    const v = shape.vertices[tr]!;
    const out = chamferContainer(shape, 3, 3);
    expect(out.vertices).toHaveLength(shape.vertices.length + 1);
    const a = out.vertices[tr]!;
    const b = out.vertices[tr + 1]!;
    expect([a.x, a.y, a.r]).toEqual([v.x - 3, v.y, 0]);
    expect([b.x, b.y, b.r]).toEqual([v.x, v.y + 3, 0]);
    expect((Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI).toBeCloseTo(45, 9);
    expect(out.miter).toEqual([tr, tr + 1]);
    // Every other vertex is unchanged in position and takes the signature radius.
    const others = out.vertices.filter((_, i) => i !== tr && i !== tr + 1);
    expect(others.map((o) => [o.x, o.y])).toEqual(shape.vertices.filter((_, i) => i !== tr).map((o) => [o.x, o.y]));
    expect(others.every((o) => o.r === 3)).toBe(true);
  });

  it('chamfer: a feature at the corner still wins, and kept indices follow the insert', () => {
    const roof = container(polygon([[4, 20], [12, 4], [20, 20]]), { keep: [1] });
    expect(cornerOccupant(roof, 'tr')!.kind).toBe('feature');
    expect(chamferContainer(roof, 3, 3).vertices).toHaveLength(3);
    // file: the dog-ear holds the top-right; chamfer output = tight-tr output (tight radii, nothing cut)
    expect(compileTarget(samples.file, 'ui', 'chamfer-tr').svg).toBe(compileTarget(samples.file, 'ui', 'tight-tr').svg);
    const flag = container(polygon([[4, 4], [20, 4], [20, 20], [4, 20]]), { keep: [3] });
    const out = chamferContainer(flag, 3, 3);
    expect(out.keep).toEqual([4]);
    expect(out.vertices[4]).toMatchObject({ x: 4, y: 20 });
  });

  it('chamfer + leaf scales its cut with Display radii and draws in the svg', () => {
    const uiShape = shapeOf(compileIcon(box, { signature: 'chamfer-leaf-tr' }));
    const dShape = shapeOf(compileIcon(box, { size: 'display', signature: 'chamfer-leaf-tr' }));
    expect(uiShape.vertices.filter((v) => v.r === 0)).toHaveLength(2);
    const leg = (s: typeof uiShape) => {
      const [a, b] = s.vertices.filter((v) => v.r === 0);
      return Math.abs(b!.y - a!.y);
    };
    expect(leg(uiShape)).toBeCloseTo(ui.radii.outer);
    expect(leg(dShape)).toBeCloseTo(grids.display.radii.outer);
    expect(compileIcon(box, { signature: 'chamfer-leaf-tr' }).svg).toContain('stroke-linejoin="miter"');
  });

  it('chamfer + leaf cuts an open-form terminal at 45° and trims the stroke under it', () => {
    const bar = defineIcon({ id: 'bar', tier: 'lean', parts: () => ({ bar: line([4, 12], [20, 12]) }) });
    const c = compileIcon(bar, { signature: 'chamfer-leaf-tr' });
    expect(c.mark).toMatchObject({ kind: 'terminal', at: [20, 12] });
    const el = c.parts[0]!.elements[0]!;
    expect(el.signature!.kind).toBe('slant');
    // The base stroke now stops one stroke width short of the end.
    expect(G.subpathEnd(el.subpaths[0]!)[0]).toBeCloseTo(20 - ui.stroke);
    // The stub is the trimmed end, redrawn as a stroke from L back to hw past the endpoint.
    const seg = el.signature!.stub.segments;
    expect(el.signature!.stub.closed).toBe(false);
    expect(seg).toHaveLength(1);
    expect(G.subpathStart(el.signature!.stub)).toEqual([20 - ui.stroke, 12]);
    expect(G.subpathEnd(el.signature!.stub)[0]).toBeCloseTo(20 + ui.stroke / 2);
    // Face (tips): from the top edge at the endpoint to the bottom edge 2·hw further on; the top-right is cut away.
    const [top, bottom] = [...el.signature!.tips].sort((p, q) => p[1] - q[1]) as [Vec, Vec];
    expect(top[0]).toBeCloseTo(20);
    expect(top[1]).toBeCloseTo(12 - ui.stroke / 2);
    expect(bottom[0]).toBeCloseTo(20 + ui.stroke);
    expect(bottom[1]).toBeCloseTo(12 + ui.stroke / 2);
    // The clip's edge is the face line: both face ends sit on it, the stub's back end is inside.
    const clip = el.signature!.clip!;
    expect(clip.closed).toBe(true);
    const edge = clip.segments[0]!;
    if (edge.type !== 'line') throw new Error('clip edge is not a line');
    const onEdge = (p: Vec) => G.cross(G.sub(edge.p1, edge.p0), G.sub(p, edge.p0));
    expect(onEdge(top)).toBeCloseTo(0, 9);
    expect(onEdge(bottom)).toBeCloseTo(0, 9);
    expect(c.svg).toContain('<clipPath id="castalia-bar-cut">');
    expect(c.svg).toContain('stroke-linecap="square" clip-path="url(#castalia-bar-cut)"');
    expect(c.svg).not.toContain('fill="currentColor"');
    // Joints stay mitred.
    const chev = defineIcon({ id: 'chev', tier: 'lean', parts: () => ({ mark: polyline([[6, 4], [18, 12], [6, 20]]) }) });
    expect(compileIcon(chev, { signature: 'chamfer-leaf-tr' }).svg).toBe(compileIcon(chev, { signature: 'corner-tr' }).svg);
  });

  it('tuned chamfer: tight container radii, no leaf, the longest pixel-snapped leg that fits', () => {
    const legOf = (s: { vertices: readonly { x: number; y: number; r: number }[]; miter: readonly number[] }) => {
      if (s.miter.length !== 2) return null;
      const [a, b] = s.miter.map((i) => s.vertices[i]!);
      return Math.abs(b!.x - a!.x);
    };
    // 18-square box: 4.5 leg (3 px at 16px); the other corners on outer × tight; no leaf.
    const c = shapeOf(compileIcon(box, { signature: 'chamfer-tr' }));
    expect(legOf(c)).toBe(4.5);
    expect(c.vertices.filter((v) => v.r !== 0).map((v) => v.r)).toEqual([1.5, 1.5, 1.5]);
    expect(shapeOf(compileIcon(box, { size: 'display', signature: 'chamfer-tr' })).vertices.find((v) => v.r > 0)!.r).toBeCloseTo(
      grids.display.radii.outer / 2,
    );
    // Display picks the same step, scaled with its radii.
    expect(legOf(shapeOf(compileIcon(box, { size: 'display', signature: 'chamfer-tr' })))).toBeCloseTo(grids.display.radii.outer * 1.5);
    // Ladder: the edge share decides the step; nothing fits → a sharp mitred corner.
    const sq = (w: number, h: number) => container(polygon([[4, 4], [4 + w, 4], [4 + w, 4 + h], [4, 4 + h]]));
    expect(legOf(tunedChamferContainer(sq(16.5, 12), ui))).toBe(4.5);
    expect(legOf(tunedChamferContainer(sq(10.5, 10.5), ui))).toBe(3);
    expect(legOf(tunedChamferContainer(sq(12, 3.75), ui))).toBe(1.5);
    const sharp = tunedChamferContainer(sq(12, 3), ui);
    expect(sharp.vertices).toHaveLength(4);
    expect(sharp.miter).toEqual([1]);
    expect(chamferLeg([16.5, 12], [4.5, 3, 1.5], 0.4)).toBe(4.5);
    expect(chamferLeg([16.5, 12], [4.5, 3, 1.5], 0.4, (l) => l < 4)).toBe(3);
    // A stroke meeting the edge inside the cut forces a shorter leg (mail's flap meets the side at 8.25).
    const envelope = compileIcon(samples.mail).resolved.parts.find((p) => p.name === 'envelope')!.elements[0]!;
    if (envelope.kind !== 'shape') throw new Error('not a shape');
    expect(legOf(envelope)).toBe(3);
    // Kept feature vertices on outer / inner tighten too; detail radii stay.
    const folder = compileIcon(samples.folder).resolved.parts[0]!.elements[0]!;
    if (folder.kind !== 'shape') throw new Error('not a shape');
    expect(folder.vertices.slice(0, 3).map((v) => v.r)).toEqual([1, 1, 1]);
  });

  it('tuned chamfer: open forms keep the squared terminal of corner-tr, no clip-path anywhere', () => {
    for (const def of icons) {
      for (const target of targetsFor(def)) {
        const c = compileTarget(def, target, 'chamfer-tr');
        expect(c.svg).not.toContain('clip-path');
        if (!c.parts.some((p) => p.elements.some((e) => e.source.kind === 'shape' && e.source.container))) {
          expect(c.svg).toBe(compileTarget(def, target, 'corner-tr').svg);
        }
      }
    }
  });

  it('tight halves outer, inner and the signature corner radius; the top-right stays sharp', () => {
    const t = tightGrid(ui);
    expect([t.radii.outer, t.radii.inner, t.radii.detail, t.signature.cornerRadius]).toEqual([1.5, 1, ui.radii.detail, 1.5]);
    const d = tightGrid(grids.display);
    expect(d.radii.outer).toBeCloseTo(grids.display.radii.outer / 2);
    expect(d.radii.inner).toBeCloseTo(grids.display.radii.inner / 2);
    const c = compileIcon(box, { signature: 'tight-tr' });
    expect(shapeOf(c).vertices.map((v) => v.r)).toEqual([1.5, 0, 1.5, 1.5]);
    expect(c.svg).toContain('A1.5 1.5');
    expect(c.grid.radii.outer).toBe(1.5);
    // The rulebook grid itself is not touched.
    expect(ui.radii.outer).toBe(3);
  });

  it('leaf rounds the bottom-left-most vertex (max y − x) at outer × 1.5', () => {
    const shape = container(polygon([[4, 4], [20, 4], [20, 20], [4, 20]]));
    const out = leafContainer(shape, 3, 4.5);
    expect(cornerOccupant(shape, 'bl')!.index).toBe(3);
    expect(out.vertices.map((v) => v.r)).toEqual([3, 0, 3, 4.5]);
    expect(out.miter).toEqual([1]);
    expect(shapeOf(compileIcon(box, { signature: 'leaf-tr' })).vertices.map((v) => v.r)).toEqual([3, 0, 3, 4.5]);
    expect(shapeOf(compileIcon(box, { size: 'display', signature: 'leaf-tr' })).vertices[3]!.r).toBeCloseTo(grids.display.radii.outer * 1.5);
  });

  it('leaf skips a kept bottom-left vertex', () => {
    const shape = container(polygon([[4, 4], [20, 4], [20, 20], [4, 20]]), { keep: [3] });
    expect(leafContainer(shape, 3, 4.5).vertices.map((v) => v.r)).toEqual([3, 0, 3, 0]);
  });

  it('gaps = hybrid-tr geometry plus the corner-tr open-form mark, never on a gap-cut end', () => {
    for (const def of icons) {
      const gaps = compileTarget(def, 'ui', 'gaps-tr');
      expect(gaps.gap).toEqual(compileTarget(def, 'ui', 'hybrid-tr').gap);
      if (gaps.gap) continue;
      expect(gaps.svg).toBe(compileTarget(def, 'ui', 'corner-tr').svg);
    }
    // A stroke whose top-right end is cut back by a gap: the mark stays on an original end.
    const meet = defineIcon({
      id: 'meet',
      tier: 'lean',
      parts: () => ({
        post: line([16, 4], [16, 20]),
        arm: line([4, 12], [16, 12], { gap: { at: [16, 12], mode: 'meet' } }),
      }),
    });
    const c = compileIcon(meet, { signature: 'gaps-tr' });
    expect(c.gap?.part).toBe('arm');
    expect(c.mark).toMatchObject({ part: 'post', at: [16, 4] });
  });

  it('every character target compiles every icon at every size', () => {
    for (const ch of characterVariants) {
      for (const def of icons) for (const target of targetsFor(def)) expect(compileTarget(def, target, characterSignatures[ch]).svg).toMatch(/^<svg /);
    }
  });
});

describe('character snapshots', () => {
  for (const def of [samples.home, samples.folder, samples.check, samples.search]) {
    for (const ch of characterVariants.filter((c) => c !== 'control')) {
      it(`${def.id} ui/${ch}`, () => {
        expect(compileTarget(def, 'ui', characterSignatures[ch]).svg).toMatchSnapshot();
      });
    }
  }
});
