import { defineIcon, line, part, roundedRect, type Ctx, type Element } from '@castalia/dsl';

/**
 * The notebook (UI units, centrelines). Cover 6–20.5 × 2.75–21.25 (ink 16 × 20, the portrait guide), its
 * bound left corners tight (reach 2) and the free right ones the container's 4.5. Three binding rings
 * cross the left edge as calendar's rings cross its page: 2.75 out, 1.5 in, spaced a stroke of ink apart
 * at 16.
 */
export const NOTEBOOK = { l: 6, r: 20.5, t: 2.75, b: 21.25, ringOut: 3.25, ringIn: 7.5, rings: [7.25, 12, 16.75] } as const;

/** Stroke in 24-unit space (2.25 at 16, 1.8 at 20, 1.5 at 24). */
export const strokeK = ({ stroke, s }: Ctx): number => stroke / s(1);

/** The cover: a portrait squircle rect, filled in the solid. */
export function notebookCover({ p, s }: Ctx, options: { fill?: boolean } = {}): Element {
  const { l, r, t, b } = NOTEBOOK;
  return roundedRect(...p(l, t), s(r - l), s(b - t), [s(2), s(4.5), s(4.5), s(2)], options);
}

/** The binding rings: short bars across the cover's left edge. They stay drawn as lines in the solid. */
export function notebookRings({ p }: Ctx): Element[] {
  const { ringOut, ringIn, rings } = NOTEBOOK;
  return rings.map((y) => line(p(ringOut, y), p(ringIn, y)));
}

/**
 * Left edge of the free cover area for marks (text lines), a stroke of ink right of the rings' inner ends:
 * 10.5 at 24 and 20, 12 at 16.
 */
export const writeLeft = (ctx: Ctx): number => (strokeK(ctx) > 2 ? 12 : 10.5);

/** Notebook: a cover with three binding rings along its left edge. Solid: the cover fills, the rings stay lines. */
export default defineIcon({
  id: 'notebook',
  tier: 'standard',
  tags: ['journal', 'notes', 'diary', 'notepad', 'planner', 'sketchbook'],
  category: 'files',
  solid: true,
  parts: (ctx) => ({
    cover: part([notebookCover(ctx, { fill: true })]),
    rings: part(notebookRings(ctx)),
  }),
});
