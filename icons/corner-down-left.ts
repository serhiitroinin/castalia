import { defineIcon, part, polyline, type Ctx } from '@castalia/dsl';

type Dir = readonly [number, number];

/**
 * A bent arrow in local units: `b` runs along the first leg (`go`), `a` along the second (`turn`).
 * A short stem (9) into a reach-4.5 squircle bend (the stem side clamps to ~4), then a long leg (14.5)
 * to a tip 7.25 past centre: the turn reads at once and the shape stays landscape-ish, not an L.
 * Head: arrow-right's 4.5 wings at 45°, the shaft stopping 0.5 short of the tip. Ink box 16 × 15,
 * centred on (12, 12) across the leg and 0.5 toward the stem along it, so the head's mass doesn't
 * pull the optical centre.
 */
const STEM = -7.25;
const BEND = 1.75;
const SIDE = 7.25;
const WING = 4.5;
const REACH = 4.5;

/**
 * Corner arrow travelling `go`, then turning `turn` (unit screen vectors, e.g. [0, 1] = down).
 * Two strokes: the bent shaft and the open head. Shared by every corner-* icon.
 */
export function cornerArrow({ p, s }: Ctx, go: Dir, turn: Dir) {
  const at = (a: number, b: number) => p(12 + a * turn[0] + b * go[0], 12 + a * turn[1] + b * go[1]);
  return [
    polyline([at(-SIDE, STEM), [...at(-SIDE, BEND), s(REACH)], at(SIDE - 0.5, BEND)]),
    polyline([at(SIDE - WING, BEND - WING), at(SIDE, BEND), at(SIDE - WING, BEND + WING)]),
  ];
}

/** Down, then left: the return / enter key. A bare direction glyph, no solid. */
export default defineIcon({
  id: 'corner-down-left',
  tier: 'lean',
  glyph: true,
  tags: ['enter', 'return', 'keyboard', 'submit', 'newline', 'arrow'],
  category: 'arrows',
  parts: (ctx) => ({ arrow: part(cornerArrow(ctx, [0, 1], [-1, 0])) }),
});
