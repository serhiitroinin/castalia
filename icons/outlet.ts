import { defineIcon, dot, line, part, roundedRect, type Ctx } from '@castalia/dsl';

/** True at 16px (stroke 2.25 in 24-unit space). */
const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * The outlet (UI units, centrelines): an upright wall plate on the portrait keyline (4.75–19.25 ×
 * 2.75–21.25, ink 16 × 20), full container reach 5. Two upright slots 5 apart sit above the centre and a
 * round ground hole below it. At 16 the slots shorten so slot, hole and plate keep a stroke of air.
 */
export const OUTLET = { l: 4.75, r: 19.25, t: 2.75, b: 21.25, reach: 5, slotX: [9.5, 14.5] } as const;

function outletGeom(ctx: Ctx) {
  return is16(ctx) ? { ...OUTLET, slot: [7.5, 11], ground: 15.5 } : { ...OUTLET, slot: [7.25, 11.75], ground: 16 };
}

/** Outlet: a wall socket plate with two slots and a ground hole. No solid. */
export default defineIcon({
  id: 'outlet',
  tier: 'standard',
  tags: ['socket', 'power', 'electricity', 'wall socket', 'plug', 'electrical'],
  category: 'devices',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { l, r, t, b, reach, slotX, slot, ground } = outletGeom(ctx);
    return {
      plate: part([roundedRect(...p(l, t), s(r - l), s(b - t), s(reach))]),
      slots: part(slotX.map((x) => line(p(x, slot[0] ?? 0), p(x, slot[1] ?? 0)))),
      ground: part([dot(p(12, ground))]),
    };
  },
});
