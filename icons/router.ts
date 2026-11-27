import { defineIcon, dot, line, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';

/** True at 16px (stroke 2.25 in 24-unit space). */
export const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * The router (UI units, centrelines): a flat landscape squircle box across the tv keyline width
 * (2.75–21.25) on the live area's floor, 8.5 tall (reach 3.5), and two upright antennas rising from its lid
 * to the top of the live area, each 4.75 in from the box's sides. Status dots sit in a row on the box's
 * left half, 3 apart (three from 20; two, 4.5 apart, at 16 where the stroke is heavier). At 16 the box
 * grows a quarter up so the dots keep a stroke of air above and below.
 */
export const ROUTER = { l: 2.75, r: 21.25, t: 12.75, b: 21.25, reach: 3.5, antenna: { x: [7.5, 16.5], top: 2.75 } } as const;

/** Per-size geometry: the box's lid and the row of dots (`y`, `xs`). */
export function routerGeom(ctx: Ctx) {
  const small = is16(ctx);
  const t = small ? 12.5 : ROUTER.t;
  const y = (t + ROUTER.b) / 2;
  return { ...ROUTER, t, y, xs: small ? [7, 11.5] : [6.75, 9.75, 12.75] };
}

/** The box. */
export function routerBox(ctx: Ctx): Element {
  const { p, s } = ctx;
  const { l, r, t, b, reach } = routerGeom(ctx);
  return roundedRect(...p(l, t), s(r - l), s(b - t), s(reach));
}

/** The two antennas. */
export function routerAntennas(ctx: Ctx): Element[] {
  const { p } = ctx;
  const { t, antenna } = routerGeom(ctx);
  return antenna.x.map((x) => line(p(x, antenna.top), p(x, t)));
}

/** The status dots. */
export function routerDots(ctx: Ctx): Element[] {
  const { y, xs } = routerGeom(ctx);
  return xs.map((x) => dot(ctx.p(x, y)));
}

/** Router: a flat box with two antennas and a row of status lights. The anchor for router-off. No solid. */
export default defineIcon({
  id: 'router',
  tier: 'rich',
  tags: ['network', 'internet', 'wifi', 'modem', 'access point', 'broadband', 'lan'],
  category: 'devices',
  parts: (ctx) => ({
    box: part([routerBox(ctx)]),
    antennas: part(routerAntennas(ctx)),
    lights: part(routerDots(ctx)),
  }),
});
