import { defineIcon, line, part, path, roundedRect, transformPath, type Ctx } from '@castalia/dsl';

/**
 * The plug (UI units, centrelines): a squircle body x 10.75–20.25, y 6.75–12.75 (reach 2), two prongs rising
 * from its top to 2.75, 4.5 apart so the counter between them is a full stroke even at 16.
 * The cord leaves the middle of the body's floor, falls, and sweeps left in one soft S down to the live
 * area's left edge near the floor.
 */
export const PLUG = { l: 10.75, r: 20.25, t: 6.75, b: 12.75, prongs: [13.25, 17.75], top: 2.75 } as const;

/** Cable: a two-prong plug on a curved cord. No solid. */
export default defineIcon({
  id: 'cable',
  tier: 'standard',
  tags: ['cord', 'plug', 'connector', 'wire', 'power', 'charger'],
  category: 'devices',
  parts: ({ p, s }: Ctx) => {
    const { l, r, t, b, prongs, top } = PLUG;
    const cx = (l + r) / 2;
    const cord = `M${cx} ${b}V15.5C${cx} 19 13.5 20 11 18C8 15.5 5 15.75 2.75 19.5`;
    return {
      prongs: part(prongs.map((x) => line(p(x, top), p(x, t)))),
      body: part([roundedRect(...p(l, t), s(r - l), s(b - t), s(2))]),
      cord: part([path(transformPath(cord, { scale: s(1) }))]),
    };
  },
});
