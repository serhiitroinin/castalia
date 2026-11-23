import { describe, expect, it } from 'vitest';
import { signatureVariants } from '@castalia/rulebook';
import { container, defineIcon, line, polygon, polyline, roundedRect } from '@castalia/dsl';
import * as samples from '../../../icons/index.ts';
import { compileIcon, compileTarget, cornerOccupant, emitIcon, gapCandidates, signatureVertex, targetsFor } from './index.js';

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
    expect(svg).toContain('<g data-part="body" data-origin="12 4">');
    expect(svg).toContain('<g data-part="clapper" data-origin="12 17.25">');
    expect(svg).not.toMatch(/\d\.\d{4,}/);
    expect(svg).not.toMatch(/#[0-9a-f]{3,6}|transform=/i);
  });

  it('display doubles the grid', () => {
    const c = compileTarget(samples.home, 'display', 'control');
    expect(c.svg).toContain('viewBox="0 0 48 48"');
    expect(c.svg).toContain('stroke-width="2.5"');
  });

  it('solid fills closed shapes with currentColor and cuts holes evenodd', () => {
    const { svg } = compileTarget(samples.home, 'ui-solid', 'control');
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
    // chat: the tail holds the bottom-left corner, top-right is free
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
    expect(motion.parts.lid.origin).toEqual([3.75, 8.25]);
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
