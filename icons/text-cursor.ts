import { defineIcon, line, part, path, type Ctx, type Element } from '@castalia/dsl';

/**
 * The I-beam (UI units, centrelines): an upright stem at `x` from `t` to `b`, each end splitting into two arms
 * that flare out `arm` each side. Each arm is one quarter curve leaving the stem `flare` from the end (the
 * smaller of 2.5 and `arm`) and landing level at the tip, so the ends curl open like a mouse I-beam instead of
 * a letter's square serifs. Mirror-symmetric about the stem. Shared with text-cursor-input.
 */
export function iBeam({ p }: Ctx, x: number, t: number, b: number, arm: number): Element[] {
  const f = Math.min(2.5, arm);
  const P = (u: number, v: number) => p(u, v).join(' ');
  // Stem and the two left arms as one stroke; the right arms as two short curves off it.
  const left = `M${P(x - arm, t)} Q${P(x, t)} ${P(x, t + f)} L${P(x, b - f)} Q${P(x, b)} ${P(x - arm, b)}`;
  const right = `M${P(x + arm, t)} Q${P(x, t)} ${P(x, t + f)} M${P(x + arm, b)} Q${P(x, b)} ${P(x, b - f)}`;
  return [path(left), path(right)];
}

/**
 * Text-cursor: the I-beam, 17 tall (3.5–20.5), arms 3.5 each side, with the short crossbar (±2) a text cursor
 * carries at its middle, where the caret sits on the text line. A glyph: no solid.
 */
export default defineIcon({
  id: 'text-cursor',
  tier: 'standard',
  glyph: true,
  tags: ['i-beam', 'caret', 'cursor', 'typing', 'insert', 'text'],
  category: 'text-editing',
  parts: (ctx) => {
    const { p } = ctx;
    return { cursor: part([...iBeam(ctx, 12, 3.5, 20.5, 3.5), line(p(10, 12), p(14, 12))]) };
  },
});
