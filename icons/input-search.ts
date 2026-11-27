import { defineIcon, line, part, roundedRect, type Ctx, type Vec } from '@castalia/dsl';
import { magnifier } from './book-search.ts';
import { clearOf } from './camera.ts';

/**
 * Field (UI units, centrelines): a wide squircle 2.75–21.25 × 5–15.5 (reach 3), a placeholder text line inside
 * at its middle from 6.5 to 12, and book-search's magnifier as the corner badge at (17.75, 17.25) with its
 * handle out to 21.5, the field cut back around it (the badge gap, a stroke at 16 where that is wider).
 */
const FIELD = { x: 2.75, y: 5, w: 18.5, h: 10.5, reach: 3 } as const;
const TEXT = { x0: 6.5, x1: 12 } as const;
const BADGE: Vec = [17.75, 17.25];

/** Input-search: a text field with a magnifier badge at its right. No solid. */
export default defineIcon({
  id: 'input-search',
  tier: 'standard',
  tags: ['search field', 'search box', 'find', 'lookup', 'query', 'form'],
  category: 'text-editing',
  parts: (ctx: Ctx) => {
    const { p, s, grid, stroke } = ctx;
    const glyph = magnifier(ctx, BADGE, 21.5);
    const y = FIELD.y + FIELD.h / 2;
    const field = [
      roundedRect(...p(FIELD.x, FIELD.y), s(FIELD.w), s(FIELD.h), s(FIELD.reach)),
      line(p(TEXT.x0, y), p(TEXT.x1, y)),
    ];
    return {
      field: part(clearOf(ctx, field, glyph, Math.max(grid.badge.gap, stroke)), { origin: p(12, 12) }),
      badge: part(glyph, { origin: p(...BADGE) }),
    };
  },
});
