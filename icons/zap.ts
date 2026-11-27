import { defineIcon, part, polygon, type Ctx, type Element } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * The family bolt (UI units), auto-flash's zig-zag widened to the full live area: soft corners (reach 1.2), the
 * lower tip a touch softer (2). Top tip right of centre, lower tip left, the two shoulders level.
 */
export const ZAP: readonly (readonly [number, number, number])[] = [
  [15.75, 2.5, 1.2],
  [4.25, 13, 1.2],
  [11.5, 13, 1.2],
  [9.25, 21.5, 2],
  [19.75, 9.75, 1.2],
  [12.5, 9.75, 1.2],
];

/** The bolt as one closed shape (`fill` for the solid). */
export function zapShape({ p, s }: Ctx, options: { fill?: boolean } = {}): Element {
  return polygon(ZAP.map(([x, y, r]) => [...p(x, y), s(r)] as [number, number, number]), options);
}

/**
 * Zap: the lightning bolt, auto-flash's construction on the full canvas. The anchor for zap-off and every
 * bolt. Solid: the bolt fills. Motion: a pop on a state change (power on).
 */
export default defineIcon({
  id: 'zap',
  tier: 'standard',
  tags: ['lightning', 'bolt', 'power', 'electric', 'energy', 'flash'],
  category: 'weather',
  solid: true,
  parts: (ctx) => ({ bolt: part([zapShape(ctx, { fill: true })], { origin: ctx.p(12, 12) }) }),
  motion: { recipes: [pop(['bolt'])] },
});
