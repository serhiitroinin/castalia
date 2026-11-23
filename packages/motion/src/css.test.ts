import { describe, expect, it } from 'vitest';
import { springs } from '@castalia/rulebook';
import { generateCss } from './css.js';
import { cssEasing, sampleSpring } from './easing.js';
import { motionSpecJsonSchema, validateMotion } from './schema.js';
import type { MotionSpec } from './types.js';

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
<g data-part="lid" data-origin="3.5 6.5">
<path d="M3.5 6.5L20.5 6.5"/>
</g>
<g data-part="check" data-origin="12 12">
<path d="M8 12L11 15L16 9"/>
</g>
</svg>
`;

const spec: MotionSpec = {
  version: 1,
  icon: 'trash',
  size: 'ui',
  viewBox: 24,
  parts: { lid: { origin: [3.5, 6.5], pathLength: 17 }, check: { origin: [12, 12], pathLength: 12 } },
  recipes: [
    {
      name: 'lift',
      trigger: 'hover',
      tracks: [
        { part: 'lid', property: 'rotate', duration: 'md', easing: 'ease.back-out', keyframes: [{ at: 0, value: 0 }, { at: 1, value: -15 }] },
        { part: 'lid', property: 'translate', duration: 'md', easing: 'ease.out', keyframes: [{ at: 0, value: [0, 0] }, { at: 1, value: [0, -1] }] },
      ],
    },
    { name: 'done', trigger: 'state', tracks: [{ part: 'check', property: 'draw', duration: 'sm', easing: 'spring.snappy', keyframes: [{ at: 0, value: 0 }, { at: 1, value: 1 }] }] },
    { name: 'spin', trigger: 'loop', tracks: [{ part: 'check', property: 'rotate', duration: 'xl', easing: 'linear', keyframes: [{ at: 0, value: 0 }, { at: 1, value: 360 }] }] },
  ],
};

describe('generateCss', () => {
  const out = generateCss(svg, spec);

  it('adds a class and an embedded style', () => {
    expect(out).toContain('class="castalia-trash"');
    expect(out).toContain('<style>');
  });

  it('maps triggers to :hover, .is-active and .is-loading', () => {
    expect(out).toMatch(/\.castalia-trash:hover \[data-part="lid"\] \{ animation: castalia-trash-lift-lid-rotate 320ms/);
    expect(out).toMatch(/\.castalia-trash\.is-active \[data-part="check"\]/);
    expect(out).toMatch(/\.castalia-trash\.is-loading \[data-part="check"\] \{ animation: [^;]+ infinite/);
  });

  it('pivots at the part origin in view-box space and composes transforms', () => {
    expect(out).toContain('transform-box: view-box; transform-origin: 3.5px 6.5px;');
    expect(out).toContain('rotate: -15deg');
    expect(out).toContain('translate: 0px -1px');
  });

  it('draw uses pathLength + dashoffset, springs become linear()', () => {
    expect(out).toContain('<path pathLength="1" d="M8 12L11 15L16 9"/>');
    expect(out).toContain('stroke-dashoffset');
    expect(cssEasing('spring.snappy')).toMatch(/^linear\(/);
    const s = sampleSpring(springs['spring.snappy']);
    expect(s[0]).toBe(0);
    expect(s[s.length - 1]).toBeCloseTo(1, 2);
  });

  it('respects prefers-reduced-motion and lands state recipes on their end pose', () => {
    expect(out).toMatch(/@media \(prefers-reduced-motion: reduce\) \{ \.castalia-trash \[data-part\] \{ animation: none !important; \}/);
    expect(out).toMatch(/is-active \[data-part="check"\] \{ stroke-dashoffset: 0; \}/);
  });
});

describe('schema', () => {
  it('validates parts and tokens', () => {
    expect(validateMotion(spec, ['lid', 'check'])).toEqual([]);
    const bad = validateMotion({ recipes: [{ name: 'x', trigger: 'hover', tracks: [{ part: 'nope', property: 'rotate', duration: 'huge' as never, easing: 'linear', keyframes: [{ at: 0, value: 0 }] }] }] }, ['lid']);
    expect(bad.map((i) => i.message).join(' ')).toMatch(/nope/);
    expect(bad.length).toBeGreaterThanOrEqual(2);
  });

  it('ships a JSON Schema', () => {
    expect(motionSpecJsonSchema.$schema).toMatch(/2020-12/);
  });
});
