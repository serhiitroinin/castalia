import { defineIcon, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';
import { BRACE } from './braces.ts';

/**
 * The round pair (UI units, centrelines): braces' and brackets' cap height (`BRACE.h` above and below the centre),
 * the ends 4.25 from the centre, each curve bowing out to 7 from it at mid height (brackets' spine), one smooth cubic
 * per paren.
 */
const PAREN = { end: 4.25, bow: 7 } as const;

/** One paren, `dir` -1 for "(" (left of centre), 1 for ")". */
export function paren({ s }: Ctx, dir: -1 | 1): Element {
  const h = BRACE.h;
  const x0 = 12 + dir * PAREN.end;
  // A cubic with both handles at xc peaks 3/4 of the way out to them.
  const xc = x0 + (dir * (PAREN.bow - PAREN.end)) / 0.75;
  const k = 0.53 * h;
  const d = `M${x0} ${12 - h}C${xc} ${12 - k} ${xc} ${12 + k} ${x0} ${12 + h}`;
  return path(transformPath(d, { scale: s(1) }));
}

/** Parentheses: the round pair "( )" at code's cap height, braces' and brackets' twin. A glyph: no solid. */
export default defineIcon({
  id: 'parentheses',
  tier: 'lean',
  glyph: true,
  tags: ['parens', 'round brackets', 'arguments', 'group', 'code', 'syntax'],
  category: 'dev',
  parts: (ctx) => ({ open: part([paren(ctx, -1)]), close: part([paren(ctx, 1)]) }),
});
