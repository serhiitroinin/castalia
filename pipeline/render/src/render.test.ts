import { describe, expect, it } from 'vitest';
import { compileIcon, compileTarget } from '@castalia/compiler';
import { defineIcon, line } from '@castalia/dsl';
import * as samples from '../../../icons/index.ts';
import { anonymise, elementSvgs, nestSvg, pixelMetrics, rasterize, renderSheetPng, sheetSvg } from './index.js';

describe('raster', () => {
  it('renders currentColor ink at the requested pixel size', () => {
    const px = rasterize(compileTarget(samples.search, 'ui').svg, 16);
    expect(px.width).toBe(16);
    let ink = 0;
    for (let i = 3; i < px.data.length; i += 4) ink += px.data[i]!;
    expect(ink).toBeGreaterThan(0);
  });
});

describe('metrics', () => {
  it('splits elements and measures a horizontal bar exactly', () => {
    // Unsnapped so the bar stays exactly centred.
    const bar = compileIcon(defineIcon({ id: 'bar', tier: 'lean', parts: () => ({ body: line([4, 12], [20, 12]) }) }), { snap: false });
    expect(elementSvgs(bar.svg)).toHaveLength(1);
    const m = pixelMetrics(bar, 24);
    expect(m.collisions).toBe(0);
    expect(Math.abs(m.opticalOffset[0])).toBeLessThan(0.15);
    expect(Math.abs(m.opticalOffset[1])).toBeLessThan(0.15);
    expect(m.inkDensity).toBeGreaterThan(0.04);
  });

  it('places the optical centre between the ink box centre and the centroid', () => {
    // An L: box centred, mass pulled to the bottom-left corner.
    const ell = compileIcon(defineIcon({ id: 'ell', tier: 'lean', parts: () => ({ a: line([4, 4], [4, 20]), b: line([4, 20], [20, 20]) }) }));
    const m = pixelMetrics(ell, 24);
    expect(Math.abs(m.boxOffset[0])).toBeLessThan(0.15);
    expect(m.centroidOffset[0]).toBeLessThan(-3);
    for (const k of [0, 1]) expect(m.opticalOffset[k]).toBeCloseTo((m.boxOffset[k]! + m.centroidOffset[k]!) / 2, 2);
  });

  it('detects strokes that merge at 16px', () => {
    const tight = compileIcon(
      defineIcon({ id: 'tight', tier: 'lean', parts: () => ({ a: line([4, 11], [20, 11]), b: line([4, 13], [20, 13]) }) }),
    );
    expect(pixelMetrics(tight, 16).collidingPairs).toEqual(['a#0~b#0']);
    const airy = compileIcon(
      defineIcon({ id: 'airy', tier: 'lean', parts: () => ({ a: line([4, 9], [20, 9]), b: line([4, 15], [20, 15]) }) }),
    );
    expect(pixelMetrics(airy, 16).collisions).toBe(0);
  });
});

describe('sheet', () => {
  it('nests arbitrary svg documents (viewBox inferred from width/height)', () => {
    const out = nestSvg('<?xml version="1.0"?><svg width="32" height="32"><path d="M0 0h32"/></svg>', 10, 20, 16, '#000');
    expect(out).toContain('viewBox="0 0 32 32" x="10" y="20" width="16" height="16"');
    expect(out).toContain('<path d="M0 0h32"/>');
  });

  it('anonymises deterministically and returns a key', () => {
    const cols = ['ui', 'ui-20', 'ui-16', 'display', 'lucide', 'phosphor'].map((label) => ({ label, cells: [] }));
    const a = anonymise(cols, 3);
    expect(a.columns.map((c) => c.label)).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
    expect(Object.values(a.key).sort()).toEqual(cols.map((c) => c.label).sort());
    expect(anonymise(cols, 3).key).toEqual(a.key);
  });

  it('renders a labelled contact sheet PNG', () => {
    const svg = sheetSvg({
      title: 't',
      rows: ['bell'],
      columns: [{ label: 'ui', cells: [compileTarget(samples.bell, 'ui').svg] }],
      sizes: [16, 24],
    });
    const png = renderSheetPng(svg);
    expect(png.subarray(1, 4).toString()).toBe('PNG');
  });
});

describe('buildIcons', () => {
  it('keeps the previous output when an icon fails to compile', async () => {
    const { mkdtempSync, mkdirSync, writeFileSync, readFileSync } = await import('node:fs');
    const { tmpdir } = await import('node:os');
    const { join } = await import('node:path');
    const { buildIcons } = await import('./index.js');
    const dir = join(mkdtempSync(join(tmpdir(), 'castalia-build-')), 'build');
    mkdirSync(join(dir, 'ui'), { recursive: true });
    writeFileSync(join(dir, 'ui', 'old.svg'), '<svg/>');
    const broken = { def: { id: 'broken' } } as unknown as Parameters<typeof buildIcons>[0][number];
    expect(() => buildIcons([broken], dir)).toThrow();
    expect(readFileSync(join(dir, 'ui', 'old.svg'), 'utf8')).toBe('<svg/>');
  });
});
