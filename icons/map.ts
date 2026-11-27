import { defineIcon, line, part, polygon, type Ctx, type Element } from '@castalia/dsl';

/**
 * The folded map (UI units, centrelines): three panels on the 20 × 16 landscape keyline, folds at `folds`.
 * The edges zigzag a `step` up and down at each fold (left end high, first fold low, second high, right end
 * low), so the sheet reads as folded paper seen from the front. The sheet's four corners take a small joint
 * (2), the fold peaks and valleys a tight 1.2 so the zigzag stays visible at 16.
 */
export const MAP: MapSheet = { l: 2.75, r: 21.25, t: 3.75, b: 20.25, folds: [9, 15], step: 2.5 };

/** A folded sheet's box, folds and zigzag step (UI units), so map-pinned can lay a shallower one down. */
export interface MapSheet {
  readonly l: number;
  readonly r: number;
  readonly t: number;
  readonly b: number;
  readonly folds: readonly [number, number];
  readonly step: number;
}

/** The map's outline: one closed squircle polygon; `fill` in solid. */
export function mapOutline({ p, s }: Ctx, options: { fill?: boolean } = {}, sheet: MapSheet = MAP): Element {
  const { l, r, t, b, folds, step } = sheet;
  const [f1, f2] = folds;
  return polygon(
    [
      [...p(l, t), s(2)],
      [...p(f1, t + step), s(1.2)],
      [...p(f2, t), s(1.2)],
      [...p(r, t + step), s(2)],
      [...p(r, b), s(2)],
      [...p(f2, b - step), s(1.2)],
      [...p(f1, b), s(1.2)],
      [...p(l, b - step), s(2)],
    ],
    options,
  );
}

/** The two folds, top to bottom; knocked out of the filled sheet in solid. */
export function mapFolds({ p }: Ctx, options: { knock?: boolean } = {}, sheet: MapSheet = MAP): Element[] {
  const { t, b, folds, step } = sheet;
  const [f1, f2] = folds;
  return [line(p(f1, t + step), p(f1, b), options), line(p(f2, t), p(f2, b - step), options)];
}

/** Outline plus folds, as map.ts draws them in outline: the base for map-plus and map-minus. */
export const mapElements = (ctx: Ctx, sheet: MapSheet = MAP): Element[] => [mapOutline(ctx, {}, sheet), ...mapFolds(ctx, {}, sheet)];

/**
 * Map: a folded paper map, three panels with zigzag top and bottom edges and the two folds drawn through.
 * The anchor for map-plus and map-minus. Solid: the sheet fills, the folds are cut out.
 */
export default defineIcon({
  id: 'map',
  tier: 'rich',
  tags: ['atlas', 'folded map', 'travel', 'directions', 'geography', 'route'],
  category: 'maps',
  solid: true,
  parts: (ctx) => ({
    sheet: part([mapOutline(ctx, { fill: true })]),
    folds: part(mapFolds(ctx, ctx.solid ? { knock: true } : {})),
  }),
});
