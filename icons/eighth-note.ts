import { defineIcon, line, part, path, smoothClosed, type Ctx, type Vec } from '@castalia/dsl';

/** Note head: an oval 7.5 × 5.5 tipped 20° up to the right, as engraved heads sit. */
export const HEAD = { rx: 3.75, ry: 2.75, tilt: -20 } as const;

/** Oval centreline points of a head centred on (cx, cy), in UI units. */
function headPoints(cx: number, cy: number): Vec[] {
  const t = (HEAD.tilt * Math.PI) / 180;
  return Array.from({ length: 16 }, (_, i) => {
    const a = (2 * Math.PI * i) / 16;
    const x = HEAD.rx * Math.cos(a);
    const y = HEAD.ry * Math.sin(a);
    return [cx + x * Math.cos(t) - y * Math.sin(t), cy + x * Math.sin(t) + y * Math.cos(t)] as Vec;
  });
}

/** Where a stem leaves the head: on the head's right flank, a little above its centre. */
export const stemFoot = (cx: number, cy: number): Vec => [cx + 3.5, cy - 1];

/** A note head (soft oval) with its stem rising from the right flank to `top`. */
export function noteParts({ p }: Ctx, cx: number, cy: number, top: number) {
  const [fx, fy] = stemFoot(cx, cy);
  return [smoothClosed(headPoints(cx, cy).map(([x, y]) => p(x, y))), line(p(fx, fy), p(fx, top))];
}

/** Head centre x; the note is nudged right of centre so the flag balances the head. */
const X = 8.5;
const Y = 17.75;

/**
 * Eighth note (quaver): a tipped oval head, a stem 14 tall and one flag that swings out and down to the
 * right in a single soft curve, ending in a round cap. No solid.
 */
export default defineIcon({
  id: 'eighth-note',
  tier: 'standard',
  tags: ['music', 'note', 'quaver', 'audio', 'sound', 'song'],
  category: 'media',
  parts: (ctx) => {
    const { p } = ctx;
    const [sx] = stemFoot(X, Y);
    const top = 2.75;
    const [a, b] = p(sx, top);
    const [c1x, c1y] = p(sx + 0.5, top + 3.75);
    const [c2x, c2y] = p(sx + 6.25, top + 3.75);
    const [ex, ey] = p(sx + 5.25, top + 10);
    return {
      note: part(noteParts(ctx, X, Y, top)),
      flag: part([path(`M${a} ${b}C${c1x} ${c1y} ${c2x} ${c2y} ${ex} ${ey}`)]),
    };
  },
});
