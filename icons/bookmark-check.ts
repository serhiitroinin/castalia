import { defineIcon, part, polygon, polyline, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { drawOn } from './_motion.ts';
import { scaledCheck } from './check.ts';
import { markArm } from './circle-plus.ts';

/**
 * The `bookmark` ribbon's numbers (bookmark.ts exports none): 14 × 18.5, same corners. One change: the
 * notch is a unit deeper (vertex 15.5, not 16.5). With a mark inside, the plain bookmark's proportions
 * match a reference set's bookmark-* drawings almost exactly (near-copy check); the deeper swallowtail
 * is the cheapest difference that still reads as the same ribbon. `apex` is where the rounded notch's
 * centreline actually tops out at x = 12.
 */
export const BOOKMARK = { l: 5, r: 19, t: 2.75, b: 21.25, notch: 15.5, apex: 16 } as const;

/** The bookmark outline as `bookmark` draws it (reach 4.5 top, 1.5 tails, 2 notch), notch per `BOOKMARK`. */
export function bookmarkBody({ p, s }: Ctx, options: { fill?: boolean } = {}): Element {
  const { l, r, t, b, notch } = BOOKMARK;
  return polygon(
    [
      [...p(l, t), s(4.5)],
      [...p(r, t), s(4.5)],
      [...p(r, b), s(1.5)],
      [...p(12, notch), s(2)],
      [...p(l, b), s(1.5)],
    ],
    options,
  );
}

/** Centre of a mark inside the body: halfway between the top edge and the notch apex (9.375). */
export const MARK_C: Vec = [12, (BOOKMARK.t + BOOKMARK.apex) / 2];

/**
 * Arm of the inner mark: `circle-plus`'s 4, shrunk until the mark keeps a stroke of gap to the sides,
 * the top and the notch (room − mark ink − gap): 3.6 at 24, 3 at 20, 2.1 at 16.
 */
export const markArmFor = ({ stroke, s }: Ctx): number => {
  const k = stroke / s(1);
  const { l, r, t, apex } = BOOKMARK;
  return Math.min(markArm, (r - l) / 2 - 2 * k, (apex - t) / 2 - 2 * k);
};

/** The `check` glyph, as wide as the plus (2 × arm), centred on `MARK_C`. */
export function bookmarkCheck(ctx: Ctx, options: { knock?: boolean } = {}): Element {
  const { p, s } = ctx;
  const k = (2 * markArmFor(ctx)) / 15;
  const [a, b, c] = scaledCheck(k).map(([x, y]) => [x, y + MARK_C[1] - 12] as const);
  return polyline([p(...a!), [...p(...b!), s(1.2)], p(...c!)], options);
}

/**
 * Bookmark-check: the `bookmark` ribbon with the `check` inside, centred in the upper part, as wide as
 * the bookmark-plus mark. No highlight: the mark takes its place. Solid: filled, check cut out.
 * Shares the body and mark sizing with every bookmark-* icon.
 */
export default defineIcon({
  id: 'bookmark-check',
  tier: 'standard',
  tags: ['saved', 'bookmarked', 'done', 'read', 'verified', 'marked'],
  category: 'status',
  solid: true,
  parts: (ctx) => ({
    bookmark: part([bookmarkBody(ctx, { fill: true })], { origin: ctx.p(12, 12) }),
    mark: part([bookmarkCheck(ctx, { knock: true })], { origin: ctx.p(...MARK_C) }),
  }),
  motion: { recipes: [drawOn(['mark'], 'state', 'check')] },
});
