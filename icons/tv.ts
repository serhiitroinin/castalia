import { arc, defineIcon, line, part, polyline, roundedRect, type Ctx } from '@castalia/dsl';

/**
 * The set: a landscape squircle screen (centreline 2.75–21.25 × 6.75–18.5, ink on the 20-wide keyline, reach 4.5)
 * with rabbit-ear antennae rising from the middle of its top edge to 2.75, and two short feet under the
 * straight run of its floor.
 */
export const TV = { l: 2.75, r: 21.25, t: 6.75, b: 18.5, reach: 4.5, ears: { x: 4, y: 2.75 }, feet: { x: 7.5, y: 21 } } as const;

/**
 * TV: screen, antennae, feet, and from 24px the house highlight, a short arc in the screen's upper left.
 * Solid: the screen fills and the highlight cuts out; antennae and feet stay lines.
 */
export default defineIcon({
  id: 'tv',
  tier: 'rich',
  tags: ['television', 'screen', 'broadcast', 'channels', 'watch', 'display'],
  category: 'media',
  solid: true,
  parts: ({ p, s }: Ctx) => {
    const { l, r, t, b, reach, ears, feet } = TV;
    return {
      screen: part([roundedRect(...p(l, t), s(r - l), s(b - t), s(reach), { fill: true })]),
      antenna: part([polyline([p(12 - ears.x, ears.y), p(12, t), p(12 + ears.x, ears.y)])], { origin: p(12, t) }),
      feet: part([line(p(feet.x, b), p(feet.x, feet.y)), line(p(24 - feet.x, b), p(24 - feet.x, feet.y))]),
      highlight: part([arc(p(9, 13.5), s(3), 190, 260, { knock: true, min: 24 })]),
    };
  },
});
