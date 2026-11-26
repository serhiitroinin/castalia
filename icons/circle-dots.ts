import { defineIcon, dot, type Ctx, type Element } from '@castalia/dsl';
import { ringMedia } from './circle-play.ts';

/**
 * dots.ts's row scaled into the ring: disc radius and pitch per size so the outer discs keep at least a
 * stroke of ink gap to the ring and the discs keep a clear gap between them (r 1.5 / pitch 4.75 at 24,
 * 1.4 / 4.6 at 20, 1.4 / 4.5 at 16: a whole 3px pitch, so each disc and each gap gets its own pixel column).
 */
export function ringDots({ p, s, stroke }: Ctx): Element[] {
  const k = stroke / s(1);
  const [r, pitch] = k > 2 ? [1.4, 4.5] : k > 1.6 ? [1.4, 4.6] : [1.5, 4.75];
  return [-1, 0, 1].map((i) => dot(p(12 + i * pitch, 12), s(r)));
}

/** Circle-dots (more, in a ring): circle-play's ring holding three menu dots across the centre. No solid. */
export default defineIcon({
  id: 'circle-dots',
  tier: 'lean',
  tags: ['more', 'ellipsis', 'menu', 'options', 'overflow', 'circle'],
  category: 'navigation',
  parts: (ctx) => ringMedia(ctx, ringDots(ctx)),
});
