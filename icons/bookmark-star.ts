import { defineIcon, part, polygon } from '@castalia/dsl';
import { bookmarkBody, MARK_C, markArmFor } from './bookmark-check.ts';

/**
 * Bookmark-star: the `bookmark` ribbon holding a small soft five-point star (inner radius half the
 * outer, points rounded with the smallest reach), as wide as the bookmark-plus mark and centred in the
 * upper part. No solid.
 */
export default defineIcon({
  id: 'bookmark-star',
  tier: 'standard',
  tags: ['favourite', 'starred', 'featured', 'saved', 'rating', 'bookmark'],
  category: 'status',
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    // 16: the stroke swallows a soft star, so the points go sharp, longer and thinner to stay a star.
    const small = stroke / s(1) > 2;
    const R = (small ? 1.25 : 1.12) * markArmFor(ctx);
    const inner = small ? 0.42 : 0.5;
    // The star's box runs −R … 0.81R about its centre: drop the centre so the box sits on MARK_C.
    const cy = MARK_C[1] + 0.095 * R;
    const pts = Array.from({ length: 10 }, (_, i) => {
      const t = (i * Math.PI) / 5;
      const r = i % 2 ? inner * R : R;
      return [...p(MARK_C[0] + r * Math.sin(t), cy - r * Math.cos(t)), s(i % 2 || small ? 0 : 1.2)] as [number, number, number];
    });
    return {
      bookmark: part([bookmarkBody(ctx)], { origin: p(12, 12) }),
      mark: part([polygon(pts)], { origin: p(MARK_C[0], cy) }),
    };
  },
});
