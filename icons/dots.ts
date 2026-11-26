import { defineIcon, dot, part, type Ctx, type Element } from '@castalia/dsl';
import { pulse } from './_motion.ts';

/**
 * Menu dots (UI units): three filled discs of ink radius 2, centres 7.5 apart, so the row spans the live
 * area (ink 2.5–21.5) and keeps 3.5 of air between discs (a whole 5px pitch at 16, so the gaps stay even). The grip
 * family uses smaller discs (1.5) on a tighter pitch, so "more" and "drag handle" don't collide.
 */
export const MENU_DOT = { r: 2, pitch: 7.5 } as const;

/** Three menu dots along the axis through the centre: `vertical` stands the row up (dots-vertical). */
export function menuDots({ p, s }: Ctx, vertical = false): Element[] {
  return [-1, 0, 1].map((i) => {
    const t = 12 + i * MENU_DOT.pitch;
    return dot(vertical ? p(12, t) : p(t, 12), s(MENU_DOT.r));
  });
}

/** The three dots as parts in reading order (`start`, `middle`, `end`), for the pulse loop. */
export function menuDotParts(ctx: Ctx, vertical = false) {
  const [a, b, c] = menuDots(ctx, vertical);
  return { start: part([a!]), middle: part([b!]), end: part([c!]) };
}

/**
 * Dots (more / ellipsis): three filled discs in a row across the centre. An abstract mark: glyph, no
 * solid. Motion: the dots fade in turn on loop, like typing dots.
 */
export default defineIcon({
  id: 'dots',
  tier: 'lean',
  glyph: true,
  tags: ['more', 'ellipsis', 'menu', 'options', 'overflow', 'actions'],
  category: 'navigation',
  parts: (ctx) => menuDotParts(ctx),
  motion: { recipes: [pulse(['start', 'middle', 'end'], 'opacity', 'typing')] },
});
