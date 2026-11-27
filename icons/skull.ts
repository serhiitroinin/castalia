import { defineIcon, dot, part, path, polyline, transformPath } from '@castalia/dsl';
import { is16 } from './heart-plus.ts';

/**
 * The skull's outline (UI units): a round cranium (circle about 12 10.5, radius 8) whose sides curve in to the
 * cheekbones, then a narrower jaw dropping square to a flat chin with soft corners.
 */
const SKULL =
  'M4 10.5A8 8 0 0 1 20 10.5C20 13.25 19 15.25 16.5 16.25L16.5 19.25Q16.5 20.75 15 20.75L9 20.75Q7.5 20.75 7.5 19.25L7.5 16.25C5 15.25 4 13.25 4 10.5Z';

/** Eye sockets (UI units): two discs either side of the axis, and the nose, a small upturned V between and below. */
const EYE = { dx: 3.5, y: 11, r: 2, r16: 1.5 } as const;
const NOSE = { half: 1, top: 13.75, foot: 15.25 } as const;
/** Teeth (from 24): two short lines down from the jaw's top, splitting it into three. */
const TEETH = { xs: [10.5, 13.5], top: 18.25 } as const;

/**
 * Skull: a cranium narrowing to the jaw, two round eye sockets, a small nose and, from 24, the teeth. No solid.
 */
export default defineIcon({
  id: 'skull',
  tier: 'rich',
  tags: ['death', 'danger', 'poison', 'halloween', 'pirate', 'bones'],
  category: 'gaming',
  parts: (ctx) => {
    const { p, s } = ctx;
    const r = s(is16(ctx) ? EYE.r16 : EYE.r);
    const teeth = TEETH.xs.map((x) => `M${s(x)} ${s(TEETH.top)}V${s(20.75)}`).join('');
    return {
      skull: part([path(transformPath(SKULL, { scale: s(1) }))]),
      face: part([
        dot(p(12 - EYE.dx, EYE.y), r),
        dot(p(12 + EYE.dx, EYE.y), r),
        polyline([p(12 - NOSE.half, NOSE.foot), p(12, NOSE.top), p(12 + NOSE.half, NOSE.foot)], { min: 20 }),
        path(teeth, { min: 24 }),
      ]),
    };
  },
});
