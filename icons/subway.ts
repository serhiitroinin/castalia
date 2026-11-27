import { defineIcon, dot, line, part, path, roundedRect, type Ctx } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The scene (UI units, centrelines): a tunnel portal, an arch of radius `R` about `c` standing on the floor, and
 * inside it the front of a metro train, `train` (x0, x1, top, bottom), with its windscreen's lower edge at `glass`,
 * two headlights at `lights` (from 20) and two legs splaying down to the rails on the floor.
 */
export const SUBWAY = { c: [12, 12] as const, R: 9.25, floor: 21.25, train: [7.5, 16.5, 7.25, 17.75], glass: 11.75, lights: 15 } as const;

/**
 * Subway: the front of a metro train standing in a round tunnel portal: a rounded cab with a windscreen line, from 20
 * two headlights, and two legs to the rails. The arch makes it underground, apart from a plain train. No solid.
 */
export default defineIcon({
  id: 'subway',
  tier: 'standard',
  tags: ['metro', 'underground', 'tube', 'train', 'transit', 'tunnel'],
  category: 'maps',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { c, R, floor, train, glass, lights } = SUBWAY;
    const [x0, x1, t, b] = train;
    const P = (x: number, y: number): string => p(x, y).map((v) => +v.toFixed(4)).join(' ');
    const r = +(p(R, 0)[0] - p(0, 0)[0]).toFixed(4);
    const legs = strokeK(ctx) > 2 ? 1.25 : 1.5;
    return {
      tunnel: part([path(`M${P(c[0] - R, floor)}V${p(0, c[1])[1]}A${r} ${r} 0 0 1 ${P(c[0] + R, c[1])}V${p(0, floor)[1]}`)]),
      train: part([
        roundedRect(...p(x0, t), s(x1 - x0), s(b - t), [s(3.5), s(3.5), s(1.5), s(1.5)]),
        line(p(x0, glass), p(x1, glass)),
        dot(p(x0 + 2.5, lights), undefined, { min: 20 }),
        dot(p(x1 - 2.5, lights), undefined, { min: 20 }),
        line(p(x0 + 2, b), p(x0 + 2 - legs, floor)),
        line(p(x1 - 2, b), p(x1 - 2 + legs, floor)),
      ]),
    };
  },
});
