import { describe, expect, it } from 'vitest';
import { compileIcon, compileTarget } from '@castalia/compiler';
import { defineIcon, line } from '@castalia/dsl';
import * as samples from '../../../icons/index.ts';
import { anonymise, bakeoffHtml, characterHtml, characterIds, elementSvgs, nestSvg, pixelMetrics, rasterize, renderSheetPng, sheetSvg, toSymbol } from './index.js';

describe('raster', () => {
  it('renders currentColor ink at the requested pixel size', () => {
    const px = rasterize(compileTarget(samples.search, 'ui', 'control').svg, 16);
    expect(px.width).toBe(16);
    let ink = 0;
    for (let i = 3; i < px.data.length; i += 4) ink += px.data[i]!;
    expect(ink).toBeGreaterThan(0);
  });
});

describe('metrics', () => {
  it('splits elements and measures a horizontal bar exactly', () => {
    // Opted out of the open-form signature so both ends stay round and the bar is symmetric.
    const bar = compileIcon(defineIcon({ id: 'bar', tier: 'lean', parts: () => ({ body: line([4, 12], [20, 12], { signature: 'none' }) }) }));
    expect(elementSvgs(bar.svg)).toHaveLength(1);
    // With the signature, the squared-end stub joins its element instead of counting as a second one.
    const marked = compileIcon(defineIcon({ id: 'marked', tier: 'lean', parts: () => ({ body: line([4, 12], [20, 12]) }) }));
    expect(marked.svg).toMatch(/stroke-linecap="square"/);
    expect(elementSvgs(marked.svg)).toHaveLength(1);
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
    const cols = ['control', 'corner', 'gaps', 'hybrid', 'lucide', 'phosphor'].map((label) => ({ label, cells: [] }));
    const a = anonymise(cols, 3);
    expect(a.columns.map((c) => c.label)).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
    expect(Object.values(a.key).sort()).toEqual(cols.map((c) => c.label).sort());
    expect(anonymise(cols, 3).key).toEqual(a.key);
  });

  it('renders a labelled contact sheet PNG', () => {
    const svg = sheetSvg({
      title: 't',
      rows: ['bell'],
      columns: [{ label: 'control', cells: [compileTarget(samples.bell, 'ui', 'control').svg] }],
      sizes: [16, 24],
    });
    const png = renderSheetPng(svg);
    expect(png.subarray(1, 4).toString()).toBe('PNG');
  });
});

describe('bakeoff', () => {
  const icons = Object.values(samples).map((def) => ({ file: `${def.id}.ts`, def }));
  const ref = '<?xml version="1.0"?><!-- licence --><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 4h16"/></svg>';

  it('turns an SVG into a symbol that keeps its presentation attributes', () => {
    expect(toSymbol(ref, 'x')).toBe('<symbol id="x" viewBox="0 0 24 24"><g fill="none" stroke="currentColor"><path d="M4 4h16"/></g></symbol>');
  });

  it('writes a self-contained page with every icon in every variant', () => {
    const html = bakeoffHtml(icons, { 'lucide/home': ref }, ['control', 'hybrid']);
    expect(html).not.toMatch(/https?:\/\//);
    expect(html).not.toMatch(/<(script|link|img)\b[^>]*\b(src|href)=/);
    for (const v of ['control', 'hybrid']) {
      for (const { def } of icons) expect(html).toContain(`id="${v}--${def.id}--ui"`);
    }
    expect(html).toContain('href="#ref--lucide--home"');
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe('character bake-off', () => {
  const icons = Object.values(samples).map((def) => ({ file: `${def.id}.ts`, def }));
  const ref = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M4 4h16"/></svg>';

  it('writes a self-contained page with every target, icon, size and reference', () => {
    const html = characterHtml(icons, { 'lucide/home': ref, 'tabler/gear': ref });
    expect(html).not.toMatch(/https?:\/\//);
    expect(html).not.toMatch(/<(script|link|img)\b[^>]*\b(src|href)=/);
    for (const ch of ['control', 'gaps', 'chamfer', 'tight', 'leaf', 'chamfer-leaf']) {
      for (const id of characterIds) {
        expect(html).toContain(`id="ch-${ch}--${id}--ui"`);
        expect(html).toContain(`id="ch-${ch}--${id}--display"`);
      }
    }
    expect(html).toContain('href="#ref--lucide--home"');
    expect(html).toContain('href="#ref--tabler--gear"');
    for (const px of [16, 24, 48]) expect(html).toContain(`width="${px}"`);
    expect(html).toContain('class="dark"');
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
