import { defineIcon, part } from '@castalia/dsl';
import { cornerBrackets } from './maximize.ts';

/** Minimize (exit full screen): maximize's brackets turned inside out, elbows pointing in to the centre. No solid. */
export default defineIcon({
  id: 'minimize',
  tier: 'lean',
  glyph: true,
  tags: ['exit fullscreen', 'collapse', 'shrink', 'reduce', 'corners', 'window'],
  category: 'navigation',
  parts: (ctx) => ({ corners: part(cornerBrackets(ctx, 'in'), { origin: ctx.p(12, 12) }) }),
});
