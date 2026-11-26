import { circle, defineIcon, elementGeometry, geometry as G, line, part, polyline, roundedRect, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { strokeK } from './file-check.ts';
import { insideOf, trim } from './image.ts';

/** Portrait sheet (centrelines): 15 × 18, the container reach 4.5. Its bottom-right corner gives way to the key. */
const SHEET = { x: 3.5, y: 2.75, w: 15, h: 18 } as const;
/**
 * The key (UI units), lying level across the sheet's bottom-right corner as folder-key's does (tilted, a
 * ring on a stick reads as a magnifier): a ring (folder-key's r 2.5, 2.25 at 16) at `RING_C`, a shaft
 * running right past the sheet's edge to `TIP`, a tooth bent down at its end (reach 1.2) and a second,
 * shorter one from 24px. Larger than file-key's corner badge: here the key is the subject, not a modifier.
 */
const RING_C: Vec = [12.5, 17];
const TIP = 21.25;

function key(ctx: Ctx): Element[] {
  const { p, s } = ctx;
  const big = strokeK(ctx) > 2;
  const r = big ? 2.75 : 2.5;
  const tooth = big ? 2.25 : 2.5;
  const [cx, cy] = RING_C;
  return [
    circle(p(cx, cy), s(r)),
    polyline([p(cx + r, cy), [...p(TIP, cy), s(1.2)], p(TIP, cy + tooth)]),
    line(p(TIP - 3, cy), p(TIP - 3, cy + tooth - 0.75), { min: 24 }),
  ];
}

/**
 * Terms on the sheet, from x 7.75: a title and body lines, kept clear of the key. 24: three rows, the
 * last short. 20: two rows. 16: two rows 4.5 apart, inset a stroke from the edges.
 */
function terms(ctx: Ctx): Element[] {
  const { p } = ctx;
  const k = strokeK(ctx);
  if (k > 2) return [line(p(8.25, 7.25), p(14.75, 7.25)), line(p(8.25, 11.75), p(10.5, 11.75))];
  if (k > 1.6) return [line(p(7.75, 7), p(15.25, 7)), line(p(7.75, 11), p(11, 11))];
  return [line(p(7.75, 6.75), p(15.25, 6.75)), line(p(7.75, 10), p(15.25, 10)), line(p(7.75, 13.25), p(10.25, 13.25))];
}

/**
 * License: a portrait page of terms with a key lying level across its foot, running out past its right edge, the page cut back a
 * stroke of ink around it. The key, not a rosette, carries it: certificate is a landscape sheet with a
 * ribbon seal, and file-key is file.ts's folded sheet with a small corner key and no text. No solid.
 */
export default defineIcon({
  id: 'license',
  tier: 'standard',
  tags: ['permit', 'authorization', 'credential', 'legal', 'approval', 'key'],
  category: 'files',
  parts: (ctx) => {
    const { p, s, stroke, grid } = ctx;
    const k = key(ctx);
    const sps = k.flatMap((el) => elementGeometry(el, grid));
    const inRing = insideOf(elementGeometry(k[0]!, grid)[0]!);
    const clear = stroke + Math.max(grid.badge.gap, stroke);
    const hidden = (q: Vec): boolean => inRing(q) || sps.some((sp) => G.nearestOnSubpath(sp, q).distance < clear);
    const sheet = roundedRect(...p(SHEET.x, SHEET.y), s(SHEET.w), s(SHEET.h), s(4.5));
    return {
      sheet: part(trim(ctx, sheet, hidden)),
      text: part(terms(ctx)),
      key: part(k, { origin: p(...RING_C) }),
    };
  },
});
