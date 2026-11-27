import { defineIcon, part, polyline, type Ctx, type Element } from '@castalia/dsl';
import { CODE_CAP } from './code.ts';

/**
 * The brace pair (UI units, centrelines): code's cap height (`h` above and below the centre), each brace's
 * ends at `end` from the centre and its nib `w` further out. The ends run straight to the spine (0.55 w
 * out), the spine bends into a `nib`-deep point at mid height; the four outer corners at reach 2, the nib's
 * shoulders at 1.5. The ends sit 6 apart, like code's open ends.
 */
export const BRACE = { h: CODE_CAP / 2, end: 3, w: 5.25, nib: 1.75, corner: 2, shoulder: 1.5 } as const;

/** One brace, `dir` -1 for "{" (left of centre), 1 for "}". */
export function brace({ p, s }: Ctx, dir: -1 | 1): Element {
  const { h, end, w, nib, corner, shoulder } = BRACE;
  const x0 = 12 + dir * end;
  const spine = x0 + dir * w * 0.55;
  const tip = x0 + dir * w;
  return polyline([
    p(x0, 12 - h),
    [...p(spine, 12 - h), s(corner)],
    [...p(spine, 12 - nib), s(shoulder)],
    p(tip, 12),
    [...p(spine, 12 + nib), s(shoulder)],
    [...p(spine, 12 + h), s(corner)],
    p(x0, 12 + h),
  ]);
}

/** Braces: the curly pair "{ }" at code's cap height, built from squircle corners. A glyph: no solid. */
export default defineIcon({
  id: 'braces',
  tier: 'lean',
  glyph: true,
  tags: ['curly', 'json', 'object', 'code', 'block', 'syntax'],
  category: 'dev',
  parts: (ctx) => ({ open: part([brace(ctx, -1)]), close: part([brace(ctx, 1)]) }),
});
