import { defineIcon, part, path, transformPath, type Ctx } from '@castalia/dsl';
import { n, type P } from './cloud.ts';
import { leafD } from './leaf.ts';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The palm (UI units, centrelines): a slim trunk leaning gently from the floor up to the crown `top`, and four fronds
 * (leaf.ts's leaf, curled) springing from the crown: two drooping out to the sides and two rising.
 */
export const PALM = { top: [12.5, 8.5] as P, foot: [10.5, 21.25] as P } as const;

/** Fronds: tip and half-width and curl, from the crown. */
const FRONDS: readonly { tip: P; bend: number }[] = [
  { tip: [2.75, 12.75], bend: 1 },
  { tip: [21.25, 13.25], bend: -1 },
  { tip: [5.25, 3.5], bend: 0.5 },
  { tip: [19.75, 3.75], bend: -0.5 },
];

/**
 * Tree-palm: a palm tree, a slim leaning trunk with four curled fronds at the crown (leaf.ts's leaf shape). No solid.
 */
export default defineIcon({
  id: 'tree-palm',
  tier: 'rich',
  tags: ['palm', 'tropical', 'beach', 'island', 'vacation', 'holiday'],
  category: 'maps',
  parts: (ctx) => {
    const { s } = ctx;
    const { top, foot } = PALM;
    const w = strokeK(ctx) > 2 ? 1.75 : 1.5;
    const scale = s(1);
    const trunk = `M${n(foot[0])} ${n(foot[1])}Q${n(foot[0] + 0.25)} ${n(13)} ${n(top[0])} ${n(top[1] + 1)}`;
    return {
      trunk: part([path(transformPath(trunk, { scale }))]),
      fronds: part(FRONDS.map(({ tip, bend }) => path(transformPath(leafD(top, tip, w, bend), { scale }))), { origin: ctx.p(...top) }),
    };
  },
});
