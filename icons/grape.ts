import { circle, defineIcon, part, path, transformPath, type Vec } from '@castalia/dsl';

/**
 * The bunch (UI units, centrelines): six grapes of r 3 packed in rows of three, two and one, centres 5.8 apart
 * (a hair under touching), so neighbours meet in short shared joints instead of leaving slivers of gap.
 */
const R = 3;
const D = 5.8;
const ROW = (D * Math.sqrt(3)) / 2;
const TOP = 7.75;
const GRAPES: readonly Vec[] = [
  [12 - D, TOP], [12, TOP], [12 + D, TOP],
  [12 - D / 2, TOP + ROW], [12 + D / 2, TOP + ROW],
  [12, TOP + 2 * ROW],
];

/** Grape: a bunch of six round grapes, three, two and one, with a short stem curving up out of the top. No solid. */
export default defineIcon({
  id: 'grape',
  tier: 'standard',
  tags: ['grapes', 'fruit', 'wine', 'vine', 'vineyard', 'berry'],
  category: 'food',
  parts: ({ p, s }) => ({
    grapes: part(GRAPES.map((c) => circle(p(...c), s(R)))),
    stem: part([path(transformPath(`M12 ${TOP - R}C12 3.75 12.5 3 14 2.5`, { scale: s(1) }))], { origin: p(12, TOP - R) }),
  }),
});
