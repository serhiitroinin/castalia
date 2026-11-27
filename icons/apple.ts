import { defineIcon, part, path, transformPath } from '@castalia/dsl';
import { leafShape } from './leaf.ts';

/**
 * Apple body (UI units, centrelines): two round shoulders dipping to the stem socket at (12, 8.75), full sides,
 * and a shallow dimple at the base.
 */
const BODY =
  'M12 8.75C13.5 7.75 15.25 7.25 17 7.75C19.75 8.5 21 11 20.75 14C20.5 17.75 18 21.25 15 21.25' +
  'C13.75 21.25 13 20.75 12 20.75C11 20.75 10.25 21.25 9 21.25C6 21.25 3.5 17.75 3.25 14' +
  'C3 11 4.25 8.5 7 7.75C8.75 7.25 10.5 7.75 12 8.75Z';

/**
 * Apple: the round two-shouldered body with a short stem leaning left out of the socket and a leaf off to the
 * right (from 20px; at 16px it would crowd the shoulder). Solid: body and leaf fill, the stem stays a line.
 */
export default defineIcon({
  id: 'apple',
  tier: 'standard',
  tags: ['fruit', 'food', 'healthy', 'nutrition', 'diet', 'snack'],
  category: 'health',
  solid: true,
  parts: (ctx) => {
    const { s } = ctx;
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    return {
      body: part([path(T(BODY), { fill: true })]),
      stem: part([path(T('M12 8.75C12 6.75 11.5 5 10.5 3.5'))]),
      leaf: part([{ ...leafShape(ctx, [13.25, 4.75], [18.75, 2.5], 1.75), options: { fill: true, min: 20 } }]),
    };
  },
});
