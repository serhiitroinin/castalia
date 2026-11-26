import { arc, defineIcon, line, part, type Ctx, type Element } from '@castalia/dsl';
import { receiptSlip, slipCentre, strokeK } from './receipt.ts';

/**
 * A euro sign drawn, not set: an open C (opening right) and two bars that start left of the C and stop at
 * its centre. Centred on the slip's free area, shifted right so the bars' overhang balances the open side.
 * 16: four horizontal strokes can't keep a stroke of gap in the slip, so the bars spread to ±2.25 under a
 * slightly smaller C (r 4.25), barely overhang it and stop just inside its left side.
 */
export function euroSign(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const k = strokeK(ctx);
  const [r, open, over, gap, into] = k > 2 ? [4.25, 50, 1, 2.25, 1.25] : k > 1.6 ? [4.5, 50, 1.25, 1.8, 4.5] : [4.5, 50, 1.25, 1.75, 4.5];
  const w = over + r + r * Math.cos((open * Math.PI) / 180);
  const cx = slipCentre[0] - w / 2 + over + r;
  const cy = slipCentre[1];
  const x0 = cx - r - over;
  return [
    arc(p(cx, cy), s(r), open, 360 - open),
    line(p(x0, cy - gap), p(cx - r + into, cy - gap)),
    line(p(x0, cy + gap), p(cx - r + into, cy + gap)),
  ];
}

/** Receipt-euro: the receipt slip with a euro sign in place of the printed lines. No solid. */
export default defineIcon({
  id: 'receipt-euro',
  tier: 'standard',
  tags: ['euro', 'invoice', 'bill', 'payment', 'eur', 'money'],
  category: 'files',
  parts: (ctx) => ({
    slip: part([receiptSlip(ctx)]),
    euro: part(euroSign(ctx)),
  }),
});
