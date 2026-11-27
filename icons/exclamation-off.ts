import { defineIcon, dot, part, polygon, type Ctx, type Element } from '@castalia/dsl';
import { cutSlash } from './_cut.ts';

/**
 * The bare exclamation mark drawn as a glyph: a wedge stem (4.5 wide at the top, 1.5 at the foot,
 * soft corners) and a dot (radius 1.6) below, ink about 17.5 tall on centre.
 */
function bang({ p, s }: Ctx): Element[] {
  return [
    polygon([
      [...p(9.75, 3.75), s(2)],
      [...p(14.25, 3.75), s(2)],
      [...p(12.75, 14.5), s(1.2)],
      [...p(11.25, 14.5), s(1.2)],
    ] as [number, number, number][]),
    dot(p(12, 19.25), s(1.6)),
  ];
}

/**
 * Alert off: the bare exclamation mark (a wedge stem and a dot) crossed by the `off` slash. The slash meets the stem near its middle, so a badge knockout would cut the
 * stem in two; the slash passes under the stem instead and is cut back around it with the badge gap, as
 * candy-off (`cutSlash`).
 * A glyph: no solid.
 */
export default defineIcon({
  id: 'exclamation-off',
  tier: 'lean',
  glyph: true,
  tags: ['exclamation', 'warning', 'off', 'disabled', 'muted', 'no alerts'],
  category: 'status',
  parts: (ctx) => {
    const mark = bang(ctx);
    return { mark: part(mark), off: part(cutSlash(ctx, mark)) };
  },
});
