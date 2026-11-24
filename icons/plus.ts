import { defineIcon, line, part } from '@castalia/dsl';
import { turn } from './_motion.ts';

/**
 * Plus. Both stems sit on 11.25, the pixel row nearest the centre, so the cross is crisp
 * at 16/20/32px (rulebook rule 3). The squared end sits on the bar's right end, as on `minus`, so
 * the upright stays symmetric. State: the upright lies down into `minus`.
 */
export default defineIcon({
  id: 'plus',
  tier: 'lean',
  glyph: true,
  tags: ['add', 'new', 'create', 'more', 'increase'],
  category: 'actions',
  parts: ({ p }) => ({
    bar: line(p(3.875, 11.25), p(18.625, 11.25), { signature: p(18.625, 11.25) }),
    stem: part(line(p(11.25, 3.875), p(11.25, 18.625)), { origin: p(11.25, 11.25) }),
  }),
  motion: { recipes: [turn('stem', 90)] },
});
