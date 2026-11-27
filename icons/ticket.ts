import { defineIcon, line, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';

/** Stroke in 24-unit space: 2.25 at 16, 1.8 at 20, 1.5 at 24. */
const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/**
 * The ticket (UI units, centrelines): a landscape card x 2.75–21.25, y `t`–`b` (half a unit taller each way at 20
 * and 16), corners reach 2 so each short side keeps a straight run either side of a round notch of radius `side`
 * (`side16` at 16) bitten out of its middle. The tear line runs down x `tear`, setting off a stub on the right, a
 * stroke of air clear of the right notch. A drawn line, not dashes: dashes need more room than the card has.
 */
export const TICKET = { l: 2.75, r: 21.25, t: 5.25, b: 18.75, t20: 4.75, b20: 19.25, reach: 2, side: 3.5, side16: 2.5, tear: 14 } as const;

/** The squircle corner from `a` round the vertex `v` to `b` (handles 0.8 of the way to the vertex), as SVG `C`. */
const corner = (a: [number, number], v: [number, number], b: [number, number]): string => {
  const h = 0.8;
  const c1 = [a[0] + (v[0] - a[0]) * h, a[1] + (v[1] - a[1]) * h];
  const c2 = [b[0] + (v[0] - b[0]) * h, b[1] + (v[1] - b[1]) * h];
  return `C${c1[0]} ${c1[1]} ${c2[0]} ${c2[1]} ${b[0]} ${b[1]}`;
};

/** The ticket's top and floor at this size. */
export const ticketTB = (ctx: Ctx): [number, number] =>
  strokeK(ctx) > 1.6 ? [TICKET.t20, TICKET.b20] : [TICKET.t, TICKET.b];

/** The ticket's outline: one closed path, squircle corners and the two bites at the tear line; `fill` in solid. */
export function ticketBody(ctx: Ctx, { fill = false } = {}): Element {
  const { l, r, reach: R } = TICKET;
  const n = strokeK(ctx) > 2 ? TICKET.side16 : TICKET.side;
  const [t, b] = ticketTB(ctx);
  const m = (t + b) / 2;
  const d = [
    `M${l + R} ${t}H${r - R}`,
    corner([r - R, t], [r, t], [r, t + R]),
    `V${m - n}A${n} ${n} 0 0 0 ${r} ${m + n}V${b - R}`,
    corner([r, b - R], [r, b], [r - R, b]),
    `H${l + R}`,
    corner([l + R, b], [l, b], [l, b - R]),
    `V${m + n}A${n} ${n} 0 0 0 ${l} ${m - n}V${t + R}`,
    corner([l, t + R], [l, t], [l + R, t]),
    'Z',
  ].join('');
  return path(transformPath(d, { scale: ctx.s(1) }), fill ? { fill: true } : {});
}

/** The tear line, a stroke of air (plus snapping) clear of the top and floor; knocked out of the fill in solid. */
export function ticketTear(ctx: Ctx): Element[] {
  const { p } = ctx;
  const k = strokeK(ctx);
  const [t, b] = ticketTB(ctx);
  const x = TICKET.tear;
  return [line(p(x, t + 2 * k + 0.5), p(x, b - 2 * k - 0.5), ctx.solid ? { knock: true } : {})];
}

/**
 * Ticket: an admission ticket, a landscape card with a round notch bitten out of each short side and a
 * tear line setting off a stub on the right. The shapes (`ticketBody`, `ticketTear`) are shared with
 * ticket-off. Solid: the card filled, the tear line cut out.
 */
export default defineIcon({
  id: 'ticket',
  tier: 'standard',
  solid: true,
  tags: ['admission', 'pass', 'voucher', 'coupon', 'event', 'entry'],
  category: 'commerce',
  parts: (ctx) => ({
    ticket: part([ticketBody(ctx, { fill: ctx.solid })], { origin: ctx.p(12, 12) }),
    tear: part(ticketTear(ctx), { origin: ctx.p(TICKET.tear, 12) }),
  }),
});
