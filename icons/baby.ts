import { arc, circle, defineIcon, dot, part, path, transformPath, type Ctx } from '@castalia/dsl';

/**
 * Baby: a round head a little lower than smile's face, a single curl of hair springing from its crown, two dot
 * eyes set wide and low, and a small open smile below them: the round, low features read as an infant. No solid.
 */
export default defineIcon({
  id: 'baby',
  tier: 'standard',
  tags: ['infant', 'child', 'toddler', 'newborn', 'kid', 'nursery'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { p, s, stroke } = ctx;
    const small = stroke / s(1) > 2;
    const [cy, r] = small ? [13.125, 8.25] : [13.25, 8];
    const top = cy - r;
    const curl = small
      ? `M12 ${top}C12 ${top - 1.75} 13 ${top - 3} 14.5 ${top - 3}`
      : `M12 ${top}C12 ${top - 1.75} 13.25 ${top - 2.75} 14.75 ${top - 2.75}A1.25 1.25 0 0 1 14.75 ${top - 0.25}`;
    const ex = small ? 3.375 : 3.25;
    return {
      head: part([circle(p(12, cy), s(r))]),
      hair: part([path(transformPath(curl, { scale: s(1) }))]),
      face: part([
        dot(p(12 - ex, cy)),
        dot(p(12 + ex, cy)),
        arc(p(12, cy + 1), s(small ? 3 : 2.75), 40, 140),
      ]),
    };
  },
});
