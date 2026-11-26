import { arc, defineIcon, part, type Ctx, type Element } from '@castalia/dsl';
import { wiggle } from './_motion.ts';
import { bellParts, DOME } from './bell.ts';

/**
 * Ring waves: one arc each side of the dome, concentric with it, two strokes out (a stroke of ink gap at
 * every size: r 9 at 24, 9.6 at 20, 10.5 at 16), spanning 17°–42° above the horizontal so the centreline
 * stays in the live area at 16.
 */
export function ringWaves({ p, s, stroke }: Ctx): Element[] {
  const r = s(DOME.r) + 2 * stroke;
  const c = p(...DOME.c);
  return [arc(c, r, -42, -17), arc(c, r, 197, 222)];
}

/**
 * Bell-ring: the bell exactly as drawn with a ring wave at each upper side, concentric with the dome.
 * Solid: the bell fills (highlight cut out); clapper, knob and waves stay drawn.
 */
export default defineIcon({
  id: 'bell-ring',
  tier: 'standard',
  tags: ['ringing', 'notification', 'alert', 'alarm', 'active', 'reminder'],
  category: 'status',
  solid: true,
  parts: (ctx) => ({ ...bellParts(ctx), waves: part(ringWaves(ctx), { origin: ctx.p(...DOME.c) }) }),
  motion: { recipes: [wiggle('body', 'state', 'ring')] },
});
