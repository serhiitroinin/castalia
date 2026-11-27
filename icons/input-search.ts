import { defineIcon, line, part, roundedRect, type Ctx } from '@castalia/dsl';
import { badgeGap, badgePart, cornerGlyph } from './_badge.ts';
import { clearOf } from './camera.ts';

/**
 * Field (UI units, centrelines): a wide squircle 2.75–21.25 × 5–15.5 (reach 3), a placeholder text line inside
 * at its middle from 6.5 to 12, and `_badge`'s corner magnifier (the rulebook badge), the field cut back around
 * it with the badge gap.
 */
const FIELD = { x: 2.75, y: 5, w: 18.5, h: 10.5, reach: 3 } as const;
const TEXT = { x0: 6.5, x1: 12 } as const;

/** Input-search: a text field with a magnifier badge at its right. No solid. */
export default defineIcon({
  id: 'input-search',
  tier: 'standard',
  tags: ['search field', 'search box', 'find', 'lookup', 'query', 'form'],
  category: 'text-editing',
  parts: (ctx: Ctx) => {
    const { p, s } = ctx;
    const glyph = cornerGlyph(ctx, 'search');
    const y = FIELD.y + FIELD.h / 2;
    const field = [
      roundedRect(...p(FIELD.x, FIELD.y), s(FIELD.w), s(FIELD.h), s(FIELD.reach)),
      line(p(TEXT.x0, y), p(TEXT.x1, y)),
    ];
    return {
      field: part(clearOf(ctx, field, glyph, badgeGap(ctx)), { origin: p(12, 12) }),
      badge: badgePart(ctx, 'search', glyph),
    };
  },
});
