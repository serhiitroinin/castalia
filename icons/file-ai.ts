import { defineIcon } from '@castalia/dsl';
import { sparkle } from './camera-ai.ts';
import { markedFile, placeOnSheet } from './file-check.ts';

/** The sparkle's tip radius at full size (UI units): camera-ai's large star. */
const R = 4.5;

/**
 * File-ai: the sheet with camera-ai's four-point sparkle, one star (the pair's small star would be a speck
 * on the sheet), as large as the room under the fold allows. Generated or AI-assisted document. No solid.
 */
export default defineIcon({
  id: 'file-ai',
  tier: 'standard',
  tags: ['document', 'generated', 'sparkle', 'smart', 'assistant', 'magic'],
  category: 'files',
  parts: (ctx) => {
    const { c, f } = placeOnSheet(ctx, (q, g) => [sparkle(ctx, q, R * g)], { enough: 0.8, top: 9, left: 10 });
    return markedFile(ctx, [sparkle(ctx, c, R * f)], c);
  },
});
