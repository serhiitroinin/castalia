import { defineIcon, line, part, path, transformPath, type Ctx, type Element } from '@castalia/dsl';

/**
 * The pilcrow (UI units, centrelines), from top `t` to foot `b`: a hollow bowl (half round of radius `r`, centre
 * x `bowl`) hanging left off the top bar, and two stems at `s1` and `s2` (4.75 apart, a stroke of air at 16) that
 * the top bar runs between. The bar meets the right stem in a corner (round join), not past it.
 */
export interface PilcrowShape {
  readonly t: number;
  readonly b: number;
  readonly r: number;
  readonly bowl: number;
  readonly s1: number;
  readonly s2: number;
}

export const PILCROW: PilcrowShape = { t: 4, b: 20, r: 3.75, bowl: 9.5, s1: 13.5, s2: 18.25 };

export function pilcrow({ p, s }: Ctx, { t, b, r, bowl, s1, s2 }: PilcrowShape): Element[] {
  const d = `M${s1} ${t + 2 * r}H${bowl}A${r} ${r} 0 0 1 ${bowl} ${t}H${s2}V${b}`;
  return [path(transformPath(d, { scale: s(1) })), line(p(s1, t), p(s1, b))];
}

/** Pilcrow: the paragraph mark ¶, 16 tall. A glyph: no solid. */
export default defineIcon({
  id: 'pilcrow',
  tier: 'lean',
  glyph: true,
  tags: ['paragraph mark', 'paragraph sign', 'show invisibles', 'formatting marks', 'typography', 'text'],
  category: 'text-editing',
  parts: (ctx) => ({ mark: part(pilcrow(ctx, PILCROW)) }),
});
