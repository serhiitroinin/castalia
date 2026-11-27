import { defineIcon, line, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { wiggle } from './_motion.ts';

/** True at 16px (stroke 2.25 in 24-unit space). */
export const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/**
 * An open hand, palm out (UI units, centrelines). `walls` are the x of the finger sides, left to right (the
 * fingers share their inner walls, so the pitch is the finger width); `tops` the top of each round fingertip;
 * `valley` where the slits between fingers end; `thumb` the thumb's length out of the notch at the index
 * finger's foot (`notch`), lying out to the left at 45°, as wide as `thumbW`. The palm's right side runs down
 * the last wall to `heel`, then rounds into the base at 21.25 and back up the thumb's outer edge.
 */
export interface HandSpec {
  walls: readonly number[];
  tops: readonly number[];
  valley: number;
  notch: number;
  thumb: number;
  thumbW: number;
  heel: number;
  /** The base of the palm (21.25 unless lifted). */
  base?: number;
}

/** Finger walls `pitch` apart, the last at `right` (by default the live area's right edge). */
export const wallsFrom = (pitch: number, count: number, right = 21.25): number[] =>
  Array.from({ length: count + 1 }, (_, i) => +(right - (count - i) * pitch).toFixed(3));

/**
 * 24: four fingers 3.5 wide (two strokes of air inside), the middle finger tallest. The pitch is a whole number
 * of pixels at each size so the snapped slits keep a stroke of air.
 */
export const HAND: HandSpec = {
  walls: wallsFrom(3.5, 4),
  tops: [4, 2.75, 3.75, 6],
  valley: 11,
  notch: 14,
  thumb: 2.25,
  thumbW: 3.5,
  heel: 15,
};

/** 20: four fingers 3.6 wide (3px), the thumb a little shorter to stay in the live area. */
export const HAND20: HandSpec = { ...HAND, walls: wallsFrom(3.6, 4), thumb: 1.75, thumbW: 3.75 };

/** 16: three fingers 4.5 wide (3px, a 16px stroke of air inside) and a stubby thumb as wide. */
export const HAND16: HandSpec = {
  walls: wallsFrom(4.5, 3),
  tops: [4, 2.75, 4.75],
  valley: 11.25,
  notch: 14.25,
  thumb: 0.9,
  thumbW: 4.6,
  heel: 15,
};

/** The hand for this size. */
export const handFor = (ctx: Ctx): HandSpec => {
  const k = ctx.stroke / ctx.s(1);
  return k > 2 ? HAND16 : k > 1.6 ? HAND20 : HAND;
};

const n = (v: number): number => +v.toFixed(3);

/** The hand's silhouette as a closed path in 24-unit space (fingertips, palm, heel, thumb). */
export function handSilhouette(h: HandSpec): string {
  const { walls, tops, notch, thumb, thumbW, heel } = h;
  const r = (walls[1]! - walls[0]!) / 2;
  const right = walls[walls.length - 1]!;
  const left = walls[0]!;
  let d = `M${left} ${notch}`;
  tops.forEach((t, i) => {
    d += `V${n(t + r)}A${r} ${r} 0 0 1 ${walls[i + 1]} ${n(t + r)}`;
  });
  // the thumb: its inner edge runs up-left from the notch at 45°, its outer edge parallel `thumbW` further out
  const ti = [left - thumb * Math.SQRT1_2, notch - thumb * Math.SQRT1_2] as const;
  const to = [ti[0] - thumbW * Math.SQRT1_2, ti[1] + thumbW * Math.SQRT1_2] as const;
  // the heel rejoins the thumb's outer edge where it reaches x = left + 0.2
  const hx = left + 0.2;
  const hy = to[1] + (hx - to[0]);
  const base = h.base ?? 21.25;
  const mid = (right + hx) / 2;
  d +=
    `V${heel}C${right} ${n(heel + 3.6)} ${n(right - 2.6)} ${base} ${n(right - 6.2)} ${base}H${n(mid - 1.5)}` +
    `C${n(hx + 2.5)} ${base} ${n(hx + 1.3)} ${n(hy + 1.3)} ${n(hx)} ${n(hy)}` +
    `L${n(to[0])} ${n(to[1])}A${thumbW / 2} ${thumbW / 2} 0 0 1 ${n(ti[0])} ${n(ti[1])}Z`;
  return d;
}

/** The slits between the fingers as one path in 24-unit space: each from the lower fingertip's shoulder down to the valley. */
export function handSlits(h: HandSpec): string {
  const r = (h.walls[1]! - h.walls[0]!) / 2;
  return h.walls
    .slice(1, -1)
    .map((x, i) => `M${x} ${n(Math.max(h.tops[i]!, h.tops[i + 1]!) + r)}V${h.valley}`)
    .join('');
}

/**
 * The open hand at this size: silhouette (filled when solid) and the finger slits (cut out when solid),
 * optionally turned `rotate` degrees about `about` (UI units).
 */
export function openHand(ctx: Ctx, h: HandSpec = handFor(ctx), turn: { rotate?: number; about?: readonly [number, number] } = {}): Element[] {
  const t = { scale: ctx.s(1), ...(turn.rotate ? { rotate: turn.rotate, about: turn.about ?? ([12, 12] as const) } : {}) };
  return [
    path(transformPath(handSilhouette(h), t), { fill: true }),
    path(transformPath(handSlits(h), t), { knock: ctx.solid }),
  ];
}

/**
 * Hand: an open hand raised palm out, four fingers (three at 16) sharing their walls and a short thumb out to
 * the left. Solid: filled, the slits cut out. Motion: a small wave on hover.
 */
export default defineIcon({
  id: 'hand',
  tier: 'standard',
  tags: ['stop', 'palm', 'raise', 'wave', 'halt', 'gesture'],
  category: 'people',
  solid: true,
  parts: (ctx) => ({ hand: part(openHand(ctx), { origin: ctx.p(12, 21.25) }) }),
  motion: { recipes: [wiggle('hand', 'hover', 'hand')] },
});

/**
 * The offering hand, palm up in profile (UI units, centrelines), shared by hand-coins and hand-heart: a cuff
 * line on the left; the thumb lying along the top of the palm as a capsule (radius `r`, top at `top`) ending at
 * x 12.5 + r; and the palm's underside running right from the cuff along `top + 4r` (a stroke of air under the
 * thumb) and curling up into the fingers, which rise at 40° to a round tip and come back down to rest their
 * upper edge on the thumb's tip. Everything above `top` is free for what the hand holds.
 */
export function offerHand(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const k = ctx.stroke / s(1);
  // 16: the thumb and the palm's underside sit where pixel snapping keeps their air (the base drops an extra
  // 0.75); the fingertip is a little wider (`fr`) so the slanted finger keeps a stroke of air after snapping
  const [top, r, fr] = k > 2 ? [11.25, 2.25, 2.5] : k > 1.6 ? [13.25, 1.8, 1.8] : [13.5, 1.75, 1.75];
  const cuff = 3.25;
  const tx = 12.5;
  const base = top + 4 * r + (k > 2 ? 0.75 : 0);
  const a = (40 * Math.PI) / 180;
  const u = [Math.cos(a), -Math.sin(a)] as const;
  const nn = [Math.sin(a), Math.cos(a)] as const;
  const P = [tx + r, top + r] as const;
  // tip: the arc's centre `along` up the finger, its outer edge on the live area's right edge
  const along = (21.25 - fr - P[0] - fr * nn[0]) / u[0];
  const at = (s0: number, off: number): readonly [number, number] => [
    P[0] + off * nn[0] + s0 * u[0],
    P[1] + off * nn[1] + s0 * u[1],
  ];
  const upper = at(along, 0);
  const lower = at(along, 2 * fr);
  // the underside leaves the finger's lower edge `back` below the tip run and bends level into the palm
  const back = at(along - 4.5 - r, 2 * fr);
  const P2 = (q: readonly [number, number]): string => `${n(q[0])} ${n(q[1])}`;
  const bx = back[0] - 3;
  const thumb = `M${cuff} ${top}H${tx}A${r} ${r} 0 0 1 ${tx} ${n(top + 2 * r)}H${n(tx - 3)}`;
  const palm =
    `M${cuff} ${n(base)}H${n(bx)}C${n(bx + 1.6)} ${n(base)} ${n(back[0] - 0.9 * u[0] * 1.6)} ${n(back[1] - 1.6 * u[1] * 0.9)} ${P2(back)}` +
    `L${P2(lower)}A${fr} ${fr} 0 0 0 ${P2(upper)}L${P2(P)}`;
  const t = { scale: s(1) };
  return [
    line(p(cuff, top - 1), p(cuff, base + 1)),
    path(transformPath(thumb, t)),
    path(transformPath(palm, t)),
  ];
}
