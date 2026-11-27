import { defineIcon, part, polyline, type Ctx, type Element } from '@castalia/dsl';
import { BRACE } from './braces.ts';

/**
 * The square pair (UI units, centrelines): braces' cap height and ends (3 from the centre), the spine 4 further
 * out, so a bracket stands as wide as a brace's body without its nib. Corners at reach 1.5 (braces' shoulders):
 * at braces' 2 the short stubs curl and the pair starts to read as parentheses.
 */
export const BRACKET = { h: BRACE.h, end: BRACE.end, w: 4, corner: BRACE.shoulder } as const;

/** One bracket, `dir` -1 for "[" (left of centre), 1 for "]". */
export function bracket({ p, s }: Ctx, dir: -1 | 1): Element {
  const { h, end, w, corner } = BRACKET;
  const x0 = 12 + dir * end;
  const spine = x0 + dir * w;
  return polyline([p(x0, 12 - h), [...p(spine, 12 - h), s(corner)], [...p(spine, 12 + h), s(corner)], p(x0, 12 + h)]);
}

/** Brackets: the square pair "[ ]" at code's cap height, braces' twin. A glyph: no solid. */
export default defineIcon({
  id: 'brackets',
  tier: 'lean',
  glyph: true,
  tags: ['square', 'array', 'list', 'index', 'code', 'syntax'],
  category: 'dev',
  parts: (ctx) => ({ open: part([bracket(ctx, -1)]), close: part([bracket(ctx, 1)]) }),
});
