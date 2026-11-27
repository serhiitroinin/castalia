import { defineIcon, line, part, path, polyline, type Ctx } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * Hotel: a building on a ground line with a door at its foot and a big H sign on its face, the H that marks a
 * hotel on maps. At 16 the H shortens to keep a stroke of air above and below it. No solid.
 */
export default defineIcon({
  id: 'hotel',
  tier: 'standard',
  tags: ['lodging', 'stay', 'accommodation', 'building', 'travel', 'motel'],
  category: 'maps',
  parts: (ctx) => {
    const { p, s } = ctx;
    const v = (x: number, y: number, r = 0): [number, number, number] => [...p(x, y), s(r)];
    const P = (x: number, y: number) => p(x, y).join(' ');
    const [ht, hb] = strokeK(ctx) > 2 ? [7.25, 11.75] : [6.75, 12];
    return {
      building: part(
        [
          polyline([v(4.5, 21.25), v(4.5, 2.75, 2), v(19.5, 2.75, 2), v(19.5, 21.25)]),
          line(p(2.75, 21.25), p(21.25, 21.25)),
          polyline([v(9.75, 21.25), v(9.75, 16.25, 1.2), v(14.25, 16.25, 1.2), v(14.25, 21.25)]),
        ],
        { origin: p(12, 21.25) },
      ),
      sign: part([path(`M${P(9.5, ht)}L${P(9.5, hb)}M${P(14.5, ht)}L${P(14.5, hb)}M${P(9.5, (ht + hb) / 2)}L${P(14.5, (ht + hb) / 2)}`)], {
        origin: p(12, (ht + hb) / 2),
      }),
    };
  },
});
