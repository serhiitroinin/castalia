import { defineIcon, line, part, polygon, type Ctx } from '@castalia/dsl';

/**
 * The backspace key per drawing (UI units, centrelines): a low body out to x 21.25 whose left side runs to a long
 * soft nose at (2.75, 12) from shoulders at x 10.5, and the x's centre and half run. The body is as low as the x
 * allows: two strokes of centreline from the x to every edge (4.5 at 16, 3.6 at 20, 3 at 24).
 */
function key({ stroke, s }: Ctx): { top: number; bottom: number; cx: number; d: number } {
  const k = stroke / s(1);
  if (k > 2) return { top: 5.5, bottom: 18.5, cx: 14.25, d: 2 };
  if (k > 1.6) return { top: 6, bottom: 18, cx: 15, d: 2.4 };
  return { top: 6.25, bottom: 17.75, cx: 15, d: 2.75 };
}

/**
 * Backspace: a long-nosed key, the nose a soft point (reach 3.5) and its shoulders joints (reach 2), the right
 * corners the nested container reach (3.5), with an x in its square part. No solid.
 */
export default defineIcon({
  id: 'backspace',
  tier: 'standard',
  tags: ['delete', 'erase', 'keyboard', 'key', 'clear', 'remove'],
  category: 'actions',
  parts: (ctx) => {
    const { p, s } = ctx;
    const { top, bottom, cx, d } = key(ctx);
    const [tip, shoulder, right, cy] = [2.75, 10.5, 21.25, 12];
    return {
      key: part([
        polygon([
          [...p(tip, cy), s(3.5)],
          [...p(shoulder, top), s(2)],
          [...p(right, top), s(3.5)],
          [...p(right, bottom), s(3.5)],
          [...p(shoulder, bottom), s(2)],
        ]),
      ]),
      x: part([line(p(cx - d, cy - d), p(cx + d, cy + d)), line(p(cx + d, cy - d), p(cx - d, cy + d))], {
        origin: p(cx, cy),
      }),
    };
  },
});
