import { circle, defineIcon, part, path, type Ctx, type Element } from '@castalia/dsl';
import { CENTRED, type Place } from './user-plus.ts';

/** user-round's head: centre (12, 7.25), radius 4.25 (user.ts's head, a quarter higher). */
const HEAD = { c: [12, 7.25] as const, r: 4.25 };
/** Its shoulders: a half circle, radius 6.25, on the feet line 21 (crown 14.75, as user.ts's). */
const SHOULDER = { cy: 21, r: 6.25 };

/**
 * The round person at `place` (user-plus's mapping): head and a half-circle of shoulders, closed under the feet
 * with `closed` (for a solid). The scaled head snaps to whole half pixels, as user-plus's `figure`.
 */
export function roundFigure(ctx: Ctx, place: Place = CENTRED, { fill = false, closed = false } = {}): Element[] {
  const { p, s } = ctx;
  const { c, f } = place;
  const map = (x: number, y: number): [number, number] => [c[0] + f * (x - 12), c[1] + f * (y - 12)];
  const at = (x: number, y: number): string =>
    p(...map(x, y))
      .map((n) => +n.toFixed(4))
      .join(' ');
  const R = +s(f * SHOULDER.r).toFixed(4);
  const body = `M${at(12 - SHOULDER.r, SHOULDER.cy)}A${R} ${R} 0 0 1 ${at(12 + SHOULDER.r, SHOULDER.cy)}${closed ? 'Z' : ''}`;
  const opts = fill ? { fill: true } : {};
  const u = ctx.stroke / s(1) / 1.5;
  const r = f === 1 ? HEAD.r : Math.round((f * HEAD.r) / (0.25 * u)) * 0.25 * u;
  return [circle(p(...map(HEAD.c[0], HEAD.c[1])), s(r), opts), path(body, opts)];
}

/**
 * User-round: the softer person, a round head over a half circle of shoulders, where user.ts has squared
 * shoulders. Account, profile.
 */
export default defineIcon({
  id: 'user-round',
  tier: 'standard',
  tags: ['person', 'account', 'profile', 'member', 'contact', 'avatar'],
  category: 'people',
  parts: (ctx) => ({ person: part(roundFigure(ctx)) }),
});
