import { defineIcon, line, part, polyline, roundedRect, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { strokeK } from './home.ts';

/**
 * The small bolt (battery-charging's zig-zag, UI units about its centre): top right, down to the left, a short
 * slanted run back to the right, down to the bottom left; soft joints. Scaled 0.8 at 16, or `small16`. Shared by
 * scooter-electric.
 */
export function smallBolt(ctx: Ctx, c: Vec, options: { knock?: boolean; small16?: number } = {}): Element {
  const { p, s } = ctx;
  const f = strokeK(ctx) > 2 ? (options.small16 ?? 0.8) : 1;
  const pts: [number, number, number][] = [
    [0.25, -3, 0],
    [-2, 0.25, 1.2],
    [2, -0.25, 1.2],
    [-1.75, 3, 0],
  ];
  return polyline(
    pts.map(([x, y, r]) => [...p(c[0] + x * f, c[1] + y * f), s(r)] as [number, number, number]),
    options.knock ? { knock: true } : {},
  );
}

/**
 * The charger (UI units, centrelines): a tall pump body (x `l`–`r`, top `t`) standing on a wider plinth at `b` (x
 * `base`); the screen panel above the divider `screen` carries the bolt at `bolt`. The cable leaves the right wall at
 * `out`, runs out to x `cable` and up to the connector (x `plug`, y `head`), which hangs on the pump by a short hook
 * along `hook`.
 */
export const EV = {
  l: 4,
  r: 13,
  t: 2.75,
  b: 21.25,
  base: [2.5, 14.5],
  screen: 12.75,
  bolt: 7.75,
  out: 16.5,
  plug: [17, 21],
  head: [6.5, 11],
  hook: 7.75,
} as const;

/**
 * Ev-station: an electric fuel pump: a tall pump on a plinth, its screen panel showing the bolt, the cable leaving
 * the side and rising to the connector hung on the pump. The plinth, screen and hung connector set it apart from a
 * phone and its charger. No solid.
 */
export default defineIcon({
  id: 'ev-station',
  tier: 'standard',
  tags: ['charging station', 'electric vehicle', 'charger', 'ev charging', 'electric car', 'charge point'],
  category: 'transport',
  parts: (ctx) => {
    const { p, s } = ctx;
    const k = strokeK(ctx);
    const small = k > 2;
    const { t, b, base, hook } = EV;
    // At 16 the body shifts left, the screen deepens and the connector grows so a clear pixel stays between them.
    const [l, r] = small ? [3.25, 12.25] : [EV.l, EV.r];
    const screen = small ? 13.5 : EV.screen;
    const bolt = small ? 8.25 : EV.bolt;
    const out = small ? 16.75 : EV.out;
    const [x0, x1] = small ? [16.75, 21.25] : EV.plug;
    const head = small ? [6.25, 11.5] : EV.head;
    const cx = (x0 + x1) / 2;
    return {
      pump: part([
        polyline([p(l, b), [...p(l, t), s(3.5)], [...p(r, t), s(3.5)], p(r, b)]),
        line(p(base[0], b), p(base[1], b)),
        line(p(l, screen), p(r, screen)),
        smallBolt(ctx, [(l + r) / 2, bolt], { small16: 0.65 }),
      ]),
      cable: part([
        polyline([p(r, out), [...p(cx, out), s(2)], p(cx, head[1])]),
        roundedRect(...p(x0, head[0]), s(x1 - x0), s(head[1] - head[0]), s(1.5)),
        line(p(r, hook), p(x0, hook)),
      ]),
    };
  },
});
