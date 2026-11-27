import { defineIcon, dot, line, part } from '@castalia/dsl';
import { BASE, collar, pieceOutline } from './chess-pawn.ts';

/** The mitre's tip (UI units); the ball sits on it. */
const TIP = { x: 12, y: 5 } as const;

/**
 * Bishop: the shared chess base under a mitre, a pointed egg swelling out from the neck, with the diagonal slit
 * cut into its upper right and a small ball on its tip. Solid: the outline fills and the slit cuts out; the
 * collar and ball stay ink.
 */
export default defineIcon({
  id: 'chess-bishop',
  tier: 'standard',
  tags: ['chess', 'bishop', 'mitre', 'board game', 'piece', 'strategy'],
  category: 'gaming',
  solid: true,
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    const { neck, collarY: y } = BASE;
    const head = `C17.75 11.25 17.5 7.25 ${TIP.x} ${TIP.y}` + `C6.5 7.25 6.25 11.25 ${neck.l} ${y}`;
    return {
      piece: part([
        pieceOutline(ctx, head, { fill: true }),
        collar(ctx),
        line(p(14.5, 6.75), p(11.75, 9.5), { knock: solid }),
      ]),
      ball: part([dot(p(TIP.x, TIP.y - 1.6), s(1.25))]),
    };
  },
});
