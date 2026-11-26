import { defineIcon, line, part, polygon, type Ctx, type Element } from '@castalia/dsl';

/**
 * The slip (UI units, centrelines): 16 wide (4–20), its top corners the container reach 4.5, the sides
 * running down to `tooth` and a torn bottom edge of three teeth pointing down to `b` (sharp turns, reach 1.2
 * at the two outer corners only: soft teeth read as a wave). `t`..`tooth` is the free area for marks.
 */
export const RECEIPT = { l: 4, r: 20, t: 2.75, b: 21, tooth: 18.5, notches: 3 } as const;

/** Stroke in 24-unit space (2.25 at 16, 1.8 at 20, 1.5 at 24). */
export const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/** The slip's outline, one closed squircle polygon (`fill` in the solid). */
export function receiptSlip(ctx: Ctx, options: { fill?: boolean } = {}): Element {
  const { p, s } = ctx;
  const { l, r, t, b, tooth, notches } = RECEIPT;
  const step = (r - l) / (2 * notches);
  const torn: [number, number, number][] = [];
  for (let i = 2 * notches; i >= 0; i--) {
    const edge = i === 0 || i === 2 * notches;
    torn.push([...p(l + i * step, i % 2 ? b : tooth), edge ? s(1.2) : 0] as [number, number, number]);
  }
  return polygon([[...p(l, t), s(4.5)], [...p(r, t), s(4.5)], ...torn], options);
}

/** Middle of the slip's free area (between the top edge and the notch peaks), UI units. */
export const slipCentre: readonly [number, number] = [(RECEIPT.l + RECEIPT.r) / 2, (RECEIPT.t + RECEIPT.tooth) / 2];

/**
 * Printed lines: a full one and a short one under it, a stroke of ink clear of the top edge and the
 * notches at every size. Knocked out in the solid.
 */
function slipLines(ctx: Ctx): Element[] {
  const { p, solid } = ctx;
  const k = strokeK(ctx);
  const [y1, y2] = k > 2 ? [8, 13] : [8.25, 12.75];
  const [l, r] = k > 2 ? [8.5, 15.5] : [8.25, 15.75];
  return [line(p(l, y1), p(r, y1), { knock: solid }), line(p(l, y2), p(12.5, y2), { knock: solid })];
}

/** Receipt: a slip with a torn, notched bottom edge and two printed lines. Solid: filled, lines cut out. */
export default defineIcon({
  id: 'receipt',
  tier: 'standard',
  tags: ['bill', 'invoice', 'purchase', 'payment', 'expense', 'transaction'],
  category: 'files',
  solid: true,
  parts: (ctx) => ({
    slip: part([receiptSlip(ctx, { fill: true }), ...slipLines(ctx)]),
  }),
});
