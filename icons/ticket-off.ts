import { defineIcon, elementGeometry, geometry as G, line, part, path, type Element } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { TICKET, ticketBody, ticketTear } from './ticket.ts';

/**
 * Ticket-off: ticket's card and tear line crossed by the `off` slash (full diagonal, as globe-off). Outline: card
 * and tear line cut back the badge gap (a stroke at 16) clear of the slash (camera's `clearOf`), pieces shorter than two strokes dropped.
 * No solid.
 */
export default defineIcon({
  id: 'ticket-off',
  tier: 'standard',
  tags: ['no ticket', 'invalid ticket', 'pass', 'voucher', 'disabled', 'slash'],
  category: 'commerce',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const cut = (els: readonly Element[]) =>
      clearOf(ctx, els, [slash], Math.max(grid.badge.gap, stroke)).flatMap((el): Element[] => {
        if (el.kind !== 'path') return [el];
        const sps = elementGeometry(el, grid).filter((sp) => G.subpathLength(sp) >= 2 * stroke);
        return sps.length ? [path(G.subpathsToD(sps))] : [];
      });
    const tear = cut(ticketTear(ctx));
    return {
      ticket: part(cut([ticketBody(ctx)]), { origin: p(12, 12) }),
      ...(tear.length ? { tear: part(tear, { origin: p(TICKET.tear, 12) }) } : {}),
      off: part([slash]),
    };
  },
});
