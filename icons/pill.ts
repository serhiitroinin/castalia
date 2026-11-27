import { defineIcon, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';

/**
 * The capsule (UI units, centrelines), drawn level about the centre and turned 45° so it runs bottom left to top
 * right: 20 long end to end, 8.5 across, round ends.
 */
export const CAPSULE = { len: 20, w: 8.5, angle: -45 } as const;

/** Capsule outline, level about (12, 12) before turning: straight sides, semicircle ends. */
export function capsuleD(len = CAPSULE.len, w = CAPSULE.w): string {
  const h = w / 2;
  const a = len / 2 - h;
  return `M${12 - a} ${12 - h}H${12 + a}A${h} ${h} 0 0 1 ${12 + a} ${12 + h}H${12 - a}A${h} ${h} 0 0 1 ${12 - a} ${12 - h}Z`;
}

/** Turn level path data to the capsule's angle and scale it to this size. */
export const turned = ({ s }: Ctx, d: string): string => transformPath(d, { rotate: CAPSULE.angle, scale: s(1) });

/** The capsule's elements: outline (`fill`), the seam across its middle, and a highlight in the upper half from 24px. */
export function pillElements(ctx: Ctx): Element[] {
  const h = CAPSULE.w / 2;
  // Outline: the seam stops a quarter unit short of the outline's centreline, so its caps don't bump out of the
  // sides. Solid: it runs past the edge so the cut goes right through.
  const e = ctx.solid ? h + 1 : h - 0.25;
  return [
    path(turned(ctx, capsuleD()), { fill: true }),
    path(turned(ctx, `M12 ${12 - e}V${12 + e}`), { knock: true }),
    path(turned(ctx, `M${12 + 3} ${12 - h + 3}H${12 + 5}`), { knock: true, min: 24 }),
  ];
}

/**
 * Pill: a capsule at 45° (20 long, 8.5 across) split by a seam across its middle, with a short highlight along
 * the upper half from 24px. Solid: filled, seam and highlight cut out.
 */
export default defineIcon({
  id: 'pill',
  tier: 'standard',
  tags: ['capsule', 'medicine', 'medication', 'drug', 'pharmacy', 'tablet'],
  category: 'health',
  solid: true,
  parts: (ctx) => ({ pill: part(pillElements(ctx), { origin: ctx.p(12, 12) }) }),
});
