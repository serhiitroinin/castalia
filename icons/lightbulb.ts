import { arc, defineIcon, part, path, polyline, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * The bulb (UI units, centrelines): a round glass of radius 6.5 about (12, 9.25) that tapers through two soft
 * shoulders into a neck 5 wide (x 9.5–14.5), closed across at y 16 where the glass meets the cap. The screw cap
 * hangs below as a U (reach 2): its floor at 19.75, 20.5 at 16 so a stroke of space stays inside it.
 * Shared with lightbulb-off.
 */
export const BULB = { c: [12, 9.25] as const, r: 6.5, neck: [9.5, 14.5] as const, joint: 16, cap: 19.75, cap16: 20.5 } as const;

const GLASS_D = (() => {
  const { c, r, neck, joint } = BULB;
  const [l, rr] = [c[0] - r, c[0] + r];
  return (
    `M${neck[0]} ${joint}V14.9C${neck[0]} 13.6 ${l} 12.4 ${l} ${c[1]}` +
    `A${r} ${r} 0 0 1 ${rr} ${c[1]}C${rr} 12.4 ${neck[1]} 13.6 ${neck[1]} 14.9V${joint}Z`
  );
})();

/** The glass (fills in the solid) and, from 24px, the highlight arc in its upper left. */
export function bulbGlass(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  return [
    path(transformPath(GLASS_D, { scale: s(1) }), { fill: true }),
    arc(p(...BULB.c), s(3.75), 200, 255, { knock: true, min: 24 }),
  ];
}

/** The screw cap: a U hanging from the glass's closing edge. Stays a line in the solid. */
export function bulbCap(ctx: Ctx): Element {
  const { p, s, stroke } = ctx;
  const [l, r] = BULB.neck;
  const b = stroke / s(1) > 2 ? BULB.cap16 : BULB.cap;
  return polyline([p(l, BULB.joint), [...p(l, b), s(2)], [...p(r, b), s(2)], p(r, BULB.joint)]);
}

/**
 * Lightbulb: a round glass on a narrow neck with a screw cap below, a highlight from 24px. Solid: the glass fills,
 * highlight cut out, cap stays drawn. Hover: the bulb pops.
 */
export default defineIcon({
  id: 'lightbulb',
  tier: 'standard',
  tags: ['bulb', 'idea', 'tip', 'hint', 'light', 'suggestion'],
  category: 'home',
  solid: true,
  parts: (ctx) => ({
    bulb: part([...bulbGlass(ctx), bulbCap(ctx)], { origin: ctx.p(12, BULB.joint) }),
  }),
  motion: { recipes: [pop(['bulb'], 'hover', 'glow')] },
});
