import { defineIcon, line, part, polygon, type Ctx } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * Binoculars: two barrels, each a narrow eyepiece widening to a tall lens body with a rounded base, joined by a
 * single bridge rail at the waist. Solid: barrels fill, joined by a solid bridge block.
 */
export default defineIcon({
  id: 'binoculars',
  tier: 'standard',
  tags: ['look', 'search', 'explore', 'view', 'spy', 'watch'],
  category: 'maps',
  solid: true,
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    const v = (x: number, y: number, r = 0): [number, number, number] => [...p(x, y), s(r)];
    // Inner sides: at 16 they step out so the two barrels keep a stroke of air between them.
    const i = strokeK(ctx) > 2 ? 9.5 : 9.75;
    const barrel = (m: (x: number) => number) =>
      polygon(
        [v(m(4.25), 3.25, 1.5), v(m(i - 1.25), 3.25, 1.5), v(m(i), 11.5, 2), v(m(i), 20.75, 3.5), v(m(2.75), 20.75, 3.5), v(m(2.75), 11.5, 2)],
        { fill: true },
      );
    const bridge = solid
      ? [polygon([v(9.5, 9.5), v(14.5, 9.5), v(14.5, 13.5), v(9.5, 13.5)], { fill: true })]
      : [line(p(i, 11.5), p(24 - i, 11.5))];
    return {
      barrels: part([barrel((x) => x), barrel((x) => 24 - x)], { origin: p(12, 12) }),
      bridge: part(bridge, { origin: p(12, 12) }),
    };
  },
});
