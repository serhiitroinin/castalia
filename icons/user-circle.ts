import { circle, defineIcon, part, path, type Ctx } from '@castalia/dsl';
import { is16 } from './user-plus.ts';

/**
 * The person inside circle-plus's ring (UI units): head r 3.5 at (12, 8.75) (r 2.75 at (12, 9.5) at 16, so it clears
 * the heavier ring), shoulders crown 15.25 (15.5 at 16; user.ts's gap of 3 under the head), their feet on the ring's centre
 * line 50° below the horizontal. Solid: the same person as holes in the disc at its ink size, the shoulders
 * stopping a stroke inside the edge so the rim runs on round the foot.
 */
function person(ctx: Ctx) {
  const { p, s, hw, stroke, solid } = ctx;
  const small = is16(ctx);
  const [cx, cy] = p(12, 12);
  const fmt = (v: readonly number[]) => v.map((n) => +n.toFixed(4)).join(' ');
  const at = (r: number, deg: number) => [cx + r * Math.cos((deg * Math.PI) / 180), cy + r * Math.sin((deg * Math.PI) / 180)];
  const head = { c: p(12, small ? 9.5 : 8.75), r: s(small ? 2.75 : 3.5) };
  const crown = small ? 15.5 : 15.25;
  const shoulders = (r: number, lift: number) => {
    const y = (v: number) => p(0, v)[1] - lift;
    const a = at(r, 130);
    const b = at(r, 50);
    return `M${fmt(a)}C${fmt([p(7.4, 0)[0], y(16.5)])} ${fmt([p(9.3, 0)[0], y(crown)])} ${fmt([cx, y(crown)])}S${fmt([p(16.6, 0)[0], y(16.5)])} ${fmt(b)}`;
  };
  if (!solid) return [circle(head.c, head.r), path(shoulders(s(10) - hw, 0))];
  const Ri = s(10) - stroke;
  const end = at(Ri, 130);
  return [
    circle(head.c, head.r + hw, { hole: true }),
    path(`${shoulders(Ri, hw)}A${fmt([Ri, Ri])} 0 0 1 ${fmt(end)}Z`, { hole: true }),
  ];
}

/**
 * User-circle: the account avatar. circle-plus's ring holding a person whose shoulders run out to the ring, as a
 * profile picture crops a bust. Solid: filled disc, the person cut out of it, the shoulders opening the foot.
 */
export default defineIcon({
  id: 'user-circle',
  tier: 'standard',
  tags: ['avatar', 'account', 'profile', 'person', 'login', 'member'],
  category: 'people',
  solid: true,
  parts: (ctx) => ({
    ring: part([circle(ctx.p(12, 12), ctx.s(10) - ctx.hw, { fill: true }), ...(ctx.solid ? person(ctx) : [])]),
    ...(ctx.solid ? {} : { person: part(person(ctx), { origin: ctx.p(12, 12) }) }),
  }),
});
