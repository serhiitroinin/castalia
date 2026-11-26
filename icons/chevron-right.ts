import { defineIcon, part, polyline } from '@castalia/dsl';
import { nudge } from './_motion.ts';

/** Arm of the chevron, per axis (UI units): arrow-right's head, 4.5 across and 4.5 along, at 45°. */
export const chevronArm = 4.5;

export type ChevronDir = 'right' | 'left' | 'up' | 'down';

/**
 * Optical shift (UI units, scaled with `k`) of the box away from the tip: the open ends carry the
 * mass, a box-centred V reads a little forward.
 */
export const chevronShift = 0.25;

/**
 * The chevron in UI units: arrow-right's head without the shaft, tip pointing `dir`, scaled by `k`,
 * its box centred on `c` and shifted `chevronShift` back from the tip. Every chevron icon in the
 * set draws from this. Pass `shift = 0` to place the box exactly (grouped marks like chevron-last).
 */
export function chevronPoints(
  dir: ChevronDir,
  k = 1,
  c: readonly [number, number] = [12, 12],
  shift = chevronShift,
): [number, number][] {
  const a = chevronArm * k;
  const d = shift * k;
  // Right-pointing in local (along, across) coordinates: ends at -a/2, tip at +a/2.
  const local: [number, number][] = [
    [-a / 2 - d, -a],
    [a / 2 - d, 0],
    [-a / 2 - d, a],
  ];
  const [cx, cy] = c;
  return local.map(([u, v]) => {
    switch (dir) {
      case 'right':
        return [cx + u, cy + v];
      case 'left':
        return [cx - u, cy + v];
      case 'down':
        return [cx + v, cy + u];
      case 'up':
        return [cx + v, cy - u];
    }
  });
}

/** Bare chevron: arrow-right's open head alone, centred. A direction glyph: no solid. */
export default defineIcon({
  id: 'chevron-right',
  tier: 'lean',
  glyph: true,
  tags: ['next', 'forward', 'caret', 'expand', 'navigation', 'direction'],
  category: 'arrows',
  parts: ({ p }) => ({
    chevron: part([polyline(chevronPoints('right').map(([x, y]) => p(x, y)))]),
  }),
  motion: { recipes: [nudge('chevron', [1, 0])] },
});
