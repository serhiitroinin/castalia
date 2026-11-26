import { defineIcon, line, part, polygon, type Ctx, type Element, type Vec } from '@castalia/dsl';
import { clearOf } from './camera.ts';

/**
 * Closed book, front view (UI units). Cover 4.5–19.5 × 2.75–21.25 (ink 16.5 wide, a touch over the
 * portrait guide: a book reads narrow). The page block is the bottom strip, below the cover's lower edge
 * (`pageY`), its fore-edge stepped in to `pageR` so the cover visibly overhangs it. The spine is a line
 * `spine` in from the left, from 20px. Gaps keep a stroke of ink at every size: at 16 the strip is a
 * little taller.
 */
export const BOOK = { l: 4.5, r: 19.5, t: 2.75, b: 21.25, pageR: 17.75 } as const;

/** True at 16px (stroke 2.25 in 24-unit space). */
export const is16 = ({ stroke, s }: Ctx): boolean => stroke / s(1) > 2;

/** Cover's lower edge: 17.5, at 16 16.5 (the strip keeps a stroke of ink inside). */
export const pageY = (ctx: Ctx): number => (is16(ctx) ? 16.5 : 17.5);
/** Spine line x: 8.25. */
export const spineX = (_ctx: Ctx): number => 8.25;
/**
 * The spine ships from 20px. At 16 a spine a stroke clear of the left edge leaves the cover panel too
 * narrow for any mark and the drawing too heavy; the stepped page block carries the book alone.
 */
export const hasSpine = (ctx: Ctx): boolean => !is16(ctx);

/** The book's silhouette: cover and page block as one closed squircle polygon (`fill` in solid). */
export function bookBody(ctx: Ctx, options: { fill?: boolean } = {}): Element {
  const { p, s } = ctx;
  const { l, r, t, b, pageR } = BOOK;
  const y = pageY(ctx);
  return polygon(
    [
      [...p(l, t), s(3.5)],
      [...p(r, t), s(4.5)],
      [...p(r, y), s(1.5)],
      p(pageR, y),
      [...p(pageR, b), s(1.5)],
      [...p(l, b), s(2)],
    ],
    options,
  );
}

/**
 * The closed book outline every book-* icon builds on: silhouette, the cover's lower edge across the
 * page block, and the spine (from 20px; `spine` overrides).
 * Interior lines are knocked out in solid, stopping a stroke short of the silhouette.
 */
export function bookOutline(ctx: Ctx, { spine = hasSpine(ctx), fill = true }: { spine?: boolean; fill?: boolean } = {}): Element[] {
  const { p } = ctx;
  const y = pageY(ctx);
  const x = spineX(ctx);
  const { solid } = ctx;
  // Solid: the cuts stop a stroke inside the silhouette, so the filled outline stays whole.
  const inset = solid ? ctx.stroke / ctx.s(1) : 0;
  const knock = { knock: solid } as const;
  return [
    bookBody(ctx, { fill }),
    line(p(BOOK.l + inset, y), p(BOOK.pageR, y), knock),
    ...(spine ? [line(p(x, BOOK.t + inset), p(x, y), knock)] : []),
  ];
}

/** Centre of the cover panel (right of the spine where drawn, above the page block), UI units. */
export function coverCentre(ctx: Ctx, { spine = hasSpine(ctx) }: { spine?: boolean } = {}): Vec {
  const left = spine ? spineX(ctx) : BOOK.l;
  return [(left + BOOK.r) / 2, (BOOK.t + pageY(ctx)) / 2];
}

/** `ctx` with `p` shifted so a mark authored about (12, 12) lands on `c` (UI units). */
export function centredOn(ctx: Ctx, c: Vec): Ctx {
  const dx = c[0] - 12;
  const dy = c[1] - 12;
  return { ...ctx, p: (x: number, y: number) => ctx.p(x + dx, y + dy) } as Ctx;
}

/**
 * The book with a corner modifier (`glyph`, drawn bottom right), as bell-plus / camera-plus: the outline
 * is cut back around the glyph with the badge gap (a stroke at 16, where that is wider). Outline only.
 */
export function badgedBook(ctx: Ctx, glyph: readonly Element[]) {
  const gap = Math.max(ctx.grid.badge.gap, ctx.stroke);
  const book = clearOf(ctx, bookOutline(ctx, { fill: false }), glyph, gap);
  return {
    book: part(book, { origin: ctx.p(12, 12) }),
    badge: part([...glyph]),
  };
}

/**
 * Book: a closed book from the front, the cover with its spine line on the left (from 20px) and the page
 * block as a stepped strip along the bottom. Solid: filled, spine and cover edge cut out. The anchor for book-*.
 */
export default defineIcon({
  id: 'book',
  tier: 'standard',
  tags: ['reading', 'library', 'education', 'novel', 'study', 'literature'],
  category: 'files',
  solid: true,
  parts: (ctx) => ({ book: part(bookOutline(ctx), { origin: ctx.p(12, 12) }) }),
});
