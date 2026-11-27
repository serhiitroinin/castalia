import { arc, defineIcon, dot, line, part, polygon } from '@castalia/dsl';

/**
 * The bathroom scale (UI units, centrelines): a squircle platform 3.5–20.5 (reach 5) with a dial window near its
 * top edge: an arc (radius 4.5 about (12, 11.25), 200°–340°) and a needle from the pivot.
 */
export const PLATFORM = { l: 3.5, r: 20.5, t: 3.5, b: 20.5, reach: 5 } as const;
export const DIAL = { c: [12, 11.25] as const, r: 4.5, from: 200, to: 340, needle: 295, len: 2.5 } as const;

/**
 * Scale: a bathroom scale seen from above, a rounded square platform with the dial at its top (an arc and a
 * needle leaning right); from 24px the pivot is marked. A flat platform with a dial, so it never reads as weight's
 * kettlebell. Solid: the platform fills, dial and needle cut out.
 */
export default defineIcon({
  id: 'scale',
  tier: 'standard',
  tags: ['bathroom scale', 'weigh', 'body weight', 'mass', 'measure', 'health'],
  category: 'health',
  solid: true,
  parts: (ctx) => {
    const { p, s } = ctx;
    const { l, r, t, b, reach } = PLATFORM;
    const [cx, cy] = DIAL.c;
    const len = ctx.stroke / s(1) > 2 ? 2 : DIAL.len;
    const a = (DIAL.needle * Math.PI) / 180;
    return {
      platform: part([
        polygon([[...p(l, t), s(reach)], [...p(r, t), s(reach)], [...p(r, b), s(reach)], [...p(l, b), s(reach)]], {
          fill: true,
        }),
      ]),
      dial: part([arc(p(cx, cy), s(DIAL.r), DIAL.from, DIAL.to, { knock: true })]),
      needle: part([line(p(cx, cy), p(cx + len * Math.cos(a), cy + len * Math.sin(a)), { knock: true })], {
        origin: p(cx, cy),
      }),
    };
  },
});
