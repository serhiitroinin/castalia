import { defineIcon, line, part, path, transformPath, type Vec } from '@castalia/dsl';
import { OPTICS, axis, faces, incoming } from './lens-convex.ts';

/**
 * Biconcave lens on lens-convex's axis and height: flat ends 8.5 wide (x 7.75–16.25) at y 2.75 / 21.25
 * with small rounded corners, faces curving in to a 4.5 waist (x 9.75–14.25) so the glass stays open at 16.
 */
const CONCAVE =
  'M8.85 2.75H15.15Q16.25 2.75 15.9 3.85C15 7.2 14.25 9.6 14.25 12C14.25 14.4 15 16.8 15.9 20.15Q16.25 21.25 15.15 21.25H8.85Q7.75 21.25 8.1 20.15C9 16.8 9.75 14.4 9.75 12C9.75 9.6 9 7.2 8.1 3.85Q7.75 2.75 8.85 2.75Z';

/**
 * Lens-concave: lens-convex's diagram with a biconcave lens. The same axis and two parallel rays come in
 * from the left and leave the right face spreading apart toward the corners (diverging). No solid.
 */
export default defineIcon({
  id: 'lens-concave',
  tier: 'standard',
  tags: ['lens', 'optics', 'diverging', 'refraction', 'physics', 'glass'],
  category: 'media',
  parts: (ctx) => {
    const { p, s } = ctx;
    const lens = path(transformPath(CONCAVE, { scale: s(1) }));
    const [t, b] = OPTICS.rays.map((y) => faces(ctx, lens, y)[1]) as [Vec, Vec];
    return {
      lens: part([lens], { origin: p(OPTICS.axis, 12) }),
      axis: part([axis(ctx)]),
      rays: part([...incoming(ctx, lens), line(t, p(OPTICS.sink, 3.5)), line(b, p(OPTICS.sink, 20.5))]),
    };
  },
});
