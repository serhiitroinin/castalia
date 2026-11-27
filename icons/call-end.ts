import { defineIcon, part, path, transformPath, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { handsetD } from './phone.ts';

/**
 * phone's handset turned 135° about its centre so the axis it is symmetric about stands upright: the back's
 * sweep becomes the top of an arch and both cups point down, the handset put down on its cradle. Scaled by `k`
 * and moved so its centreline box is centred on x 12 with its top at `top` (UI units).
 */
export function lyingD(k: number, top: number): string {
  const rot = (135 * Math.PI) / 180;
  const [c, s] = [Math.cos(rot), Math.sin(rot)];
  const turn = ([x, y]: Vec): Vec => [12 + (x - 12) * c - (y - 12) * s, 12 + (x - 12) * s + (y - 12) * c];
  const d = handsetD();
  const pairs = [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => turn([+m[1]!, +m[2]!]));
  const xs = pairs.map((q) => q[0]);
  const ys = pairs.map((q) => q[1]);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const y0 = Math.min(...ys);
  const f = (n: number): string => String(Math.round(n * 1000) / 1000);
  return d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, x: string, y: string) => {
    const [X, Y] = turn([+x, +y]);
    return `${f(12 + (X - cx) * k)} ${f(top + (Y - y0) * k)}`;
  });
}

/** The lying handset at this size. */
export function lyingHandset({ s }: Ctx, k: number, top: number): Element {
  return path(transformPath(lyingD(k, top), { scale: s(1) }));
}

/**
 * Call-end: phone's handset lying flat, cups down, the hang-up button. 0.72 of phone's size, so it spans
 * the live width (19 across, 9.75 tall) on the optical centre. Outline only.
 */
export default defineIcon({
  id: 'call-end',
  tier: 'standard',
  tags: ['hang up', 'end call', 'decline', 'disconnect', 'call', 'telephone'],
  category: 'communication',
  parts: (ctx) => ({ handset: part([lyingHandset(ctx, 0.72, 7)], { origin: ctx.p(12, 12) }) }),
});
