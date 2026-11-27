import { defineIcon, part, type Element } from '@castalia/dsl';
import { cutBase, offSlash } from './_cut.ts';
import { drawOn } from './_motion.ts';
import { copyParts } from './copy-check.ts';

/**
 * Copy-off: copy.ts's two sheets (no text lines) crossed by the `off` slash (full TLBR diagonal, the line of
 * `badge('off')`, as every -off icon). Both sheets are cut back around the slash with the badge gap (bell-off),
 * crumbs dropped. No solid.
 */
export default defineIcon({
  id: 'copy-off',
  tier: 'standard',
  tags: ['copy', 'duplicate', 'disabled', 'blocked', 'slash', 'off'],
  category: 'files',
  parts: (ctx) => {
    const { back, front } = copyParts(ctx, []);
    return {
      back: part(cutBase(ctx, back.elements as Element[])),
      front: part(cutBase(ctx, front.elements as Element[])),
      off: part([offSlash(ctx)]),
    };
  },
  motion: { recipes: [drawOn(['off'], 'state', 'off')] },
});
