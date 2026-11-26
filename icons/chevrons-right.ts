import { defineIcon, part, polyline, type Ctx } from '@castalia/dsl';

/** arrow-right's head without the shaft: 4.5 wings at 45°. */
export const WING = 4.5;
/** Step between the two heads of a double chevron: a clear gap at 16px (3.4 units of air) and a construction of its own. */
export const STEP = 8;

export type Dir = 'right' | 'left' | 'up' | 'down';

/** One chevron with its tip at (x, y), pointing `dir`. */
export function chevron({ p }: Pick<Ctx, 'p'>, x: number, y: number, dir: Dir) {
  const w = WING;
  const pts: [number, number][] =
    dir === 'right' ? [[x - w, y - w], [x, y], [x - w, y + w]]
    : dir === 'left' ? [[x + w, y - w], [x, y], [x + w, y + w]]
    : dir === 'up' ? [[x - w, y + w], [x, y], [x + w, y + w]]
    : [[x - w, y - w], [x, y], [x + w, y - w]];
  return polyline(pts.map(([a, b]) => p(a, b)));
}

/** Two chevrons stacked along `dir`, centred on the canvas (head 4.5 + step 8 = 12.5 deep). */
export function doubleChevron(ctx: Pick<Ctx, 'p'>, dir: Dir) {
  const lead = 12 + (WING + STEP) / 2; // tip of the leading head, measured along `dir`
  const trail = lead - STEP;
  const at = (d: number) => (dir === 'right' || dir === 'down' ? d : 24 - d);
  const horizontal = dir === 'right' || dir === 'left';
  const tip = (d: number) => (horizontal ? chevron(ctx, at(d), 12, dir) : chevron(ctx, 12, at(d), dir));
  return { back: part([tip(trail)]), front: part([tip(lead)]) };
}

/** Two of the chevron-right heads, one step apart. A direction glyph: no solid. */
export default defineIcon({
  id: 'chevrons-right',
  tier: 'lean',
  glyph: true,
  tags: ['last', 'end', 'forward', 'skip', 'fast forward', 'double'],
  category: 'arrows',
  parts: (ctx) => doubleChevron(ctx, 'right'),
});
