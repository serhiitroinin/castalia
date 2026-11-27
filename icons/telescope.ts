import { defineIcon, line, part, polygon, type Ctx, type Vec } from '@castalia/dsl';

/**
 * The telescope (UI units, centrelines): a tube `len` long and `w` across, centred on `c` and tilted `tilt`° so the
 * objective points up to the right; a short eyepiece off the back end; and a tripod hung from the tube's underside,
 * three legs from the middle of its underside, the outer two splayed `splay` either side, to the floor at `floor`.
 */
export const SCOPE = { c: [11.5, 8.25] as Vec, len: 15.5, w: 5, tilt: -25, splay: 5.75, floor: 21.25 } as const;

/** Telescope: a tilted tube with a dew-shield seam (from 20) and an eyepiece, on a three-legged tripod. No solid. */
export default defineIcon({
  id: 'telescope',
  tier: 'rich',
  tags: ['astronomy', 'stargazing', 'observatory', 'space', 'explore', 'observe'],
  category: 'science',
  parts: (ctx: Ctx) => {
    const { p, s } = ctx;
    const { c, len, w, tilt, splay, floor } = SCOPE;
    const a = (tilt * Math.PI) / 180;
    const u: Vec = [Math.cos(a), Math.sin(a)]; // along the tube, toward the objective
    const v: Vec = [-Math.sin(a), Math.cos(a)]; // across, toward the underside
    const at = (t: number, k: number): Vec => [c[0] + u[0] * t + v[0] * k, c[1] + u[1] * t + v[1] * k];
    const h = w / 2;
    const L = len / 2;
    const q = s(1.2);
    const tube = polygon([
      [...p(...at(-L, -h)), q],
      [...p(...at(L, -h)), q],
      [...p(...at(L, h)), q],
      [...p(...at(-L, h)), q],
    ]);
    const seam = line(p(...at(L - 3.5, -h)), p(...at(L - 3.5, h)), { min: 20 });
    const eyepiece = line(p(...at(-L, 0)), p(...at(-L - 1.75, 0)));
    const apex = at(0, h);
    const legs = [-splay, 0, splay].map((dx) => line(p(...apex), p(apex[0] + dx, floor)));
    return {
      tube: part([tube, seam, eyepiece], { origin: p(...apex) }),
      tripod: part(legs),
    };
  },
});
