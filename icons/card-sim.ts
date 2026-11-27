import { defineIcon, line, part, polygon, roundedRect, type Ctx } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24 (1.25 at Display). */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The card (UI units, centrelines): a portrait squircle on the keyline, x 4.75–19.25, y 2.75–21.25, whose
 * top-right corner is clipped on a long 45° cut from x 12.75 down to y 9.25 (small joints, reach 2); the other
 * corners reach 4.5.
 */
export const SIM = { l: 4.75, r: 19.25, t: 2.75, b: 21.25, reach: 4.5, clip: 6.5 } as const;

/**
 * The chip: a square in the card's lower half, inset two strokes (at least 3.5) from the sides and floor so
 * its counter to the card is a stroke or more; reach 2. From 20 a cross divides it into four contacts.
 */
function chipGeom(ctx: Ctx) {
  const g = Math.max(3.5, 2 * strokeK(ctx));
  const x0 = SIM.l + g;
  const x1 = SIM.r - g;
  const y1 = SIM.b - g;
  return { x0, x1, y0: y1 - (x1 - x0), y1 };
}

/** The clipped card outline. */
export function simCard(ctx: Ctx, options: { fill?: boolean } = {}) {
  const { p, s } = ctx;
  const { l, r, t, b, reach, clip } = SIM;
  return polygon(
    [
      [...p(l, t), s(reach)],
      [...p(r - clip, t), s(2)],
      [...p(r, t + clip), s(2)],
      [...p(r, b), s(reach)],
      [...p(l, b), s(reach)],
    ],
    options,
  );
}

/** Chip outline and, from 20, its contact cross. */
export function simChip(ctx: Ctx) {
  const { p, s } = ctx;
  const { x0, x1, y0, y1 } = chipGeom(ctx);
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  return [
    roundedRect(...p(x0, y0), s(x1 - x0), s(y1 - y0), s(2)),
    line(p(cx, y0), p(cx, y1), { min: 20 }),
    line(p(x0, cy), p(x1, cy), { min: 20 }),
  ];
}

/** SIM card: a portrait card with its top-right corner clipped and a contact chip low in it. No solid. */
export default defineIcon({
  id: 'card-sim',
  tier: 'standard',
  tags: ['sim', 'cellular', 'mobile', 'carrier', 'chip', 'subscriber'],
  category: 'devices',
  parts: (ctx) => ({
    card: part([simCard(ctx)]),
    chip: part(simChip(ctx)),
  }),
});
