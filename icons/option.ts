import { defineIcon, line, part, polyline } from '@castalia/dsl';

/**
 * The option key ⌥ (UI units, centrelines): a stepped stroke, a top run from x 2.5 to 8.25 at y 6, a diagonal down
 * to (14.75, 19) and a bottom run on to x 20.5, its two bends at reach 2; beside it the short top bar, x 13.75–20.5.
 * Set half a unit left and low of centre, against the pull of the top bar.
 * The bar's left end and the diagonal keep two strokes of air at 16.
 */
const OPT = { l: 2.5, r: 20.5, t: 6, b: 19, bend: [8.25, 14.75], bar: 13.75, reach: 2 } as const;

/** Option: the Mac ⌥ modifier key. A key symbol: glyph, no solid. */
export default defineIcon({
  id: 'option',
  tier: 'standard',
  glyph: true,
  tags: ['alt', 'modifier', 'keyboard', 'mac', 'shortcut', 'key'],
  category: 'dev',
  parts: ({ p, s }) => {
    const { l, r, t, b, bend, bar, reach } = OPT;
    return {
      key: part([
        polyline([p(l, t), [...p(bend[0], t), s(reach)], [...p(bend[1], b), s(reach)], p(r, b)]),
        line(p(bar, t), p(r, t)),
      ]),
    };
  },
});
