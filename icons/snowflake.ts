import { defineIcon, part, path, polygon, transformPath } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { n, strokeK } from './cloud.ts';

/**
 * Snowflake: a broad hexagonal crystal and six short forked arms on the 60° grid (one vertical pair). Each arm
 * runs out from a corner of the hexagon and splits into two prongs at ±40°; the prong tips stay inside the 20
 * keyline. 16 shrinks the hexagon and moves the fork in so the prongs keep a readable length. Solid: the
 * hexagon fills. Motion: a wiggle on hover.
 */
export default defineIcon({
  id: 'snowflake',
  tier: 'standard',
  tags: ['snow', 'winter', 'cold', 'frost', 'freeze', 'ice'],
  category: 'weather',
  solid: true,
  parts: (ctx) => {
    const { p, s } = ctx;
    const is16 = strokeK(ctx) > 2;
    const hub = is16 ? 3.5 : 4.75;
    const fork = is16 ? 6.5 : 7.5; // where the arm splits
    const prong = is16 ? 2.5 : 2.25;
    const spread = 40;
    const rad = (d: number) => (d * Math.PI) / 180;
    const pt = (a: number, d: number, from: readonly [number, number] = [12, 12]) =>
      [from[0] + d * Math.cos(rad(a)), from[1] + d * Math.sin(rad(a))] as const;
    const xy = (q: readonly [number, number]) => `${n(q[0])} ${n(q[1])}`;
    const angles = [-90, -30, 30, 90, 150, 210];
    const arms = angles
      .map((a) => {
        const f = pt(a, fork);
        return `M${xy(pt(a, hub))}L${xy(f)}M${xy(pt(a - spread, prong, f))}L${xy(f)}L${xy(pt(a + spread, prong, f))}`;
      })
      .join('');
    const hex = angles.map((a) => {
      const q = pt(a, hub);
      return [...p(q[0], q[1]), s(1.2)] as [number, number, number];
    });
    return {
      // Hexagon and arms: two elements, the arms one path (inside the detail budget).
      flake: part([polygon(hex, { fill: true }), path(transformPath(arms, { scale: s(1) }))], { origin: p(12, 12) }),
    };
  },
  motion: { recipes: [wiggle('flake')] },
});
