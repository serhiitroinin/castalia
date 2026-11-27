import { defineIcon } from '@castalia/dsl';
import { indentParts } from './indent.ts';

/** Outdent: indent's rows with the chevron pointing left, back out of the gap. A glyph: no solid. */
export default defineIcon({
  id: 'outdent',
  tier: 'lean',
  glyph: true,
  tags: ['decrease indent', 'unindent', 'dedent', 'paragraph', 'format', 'text'],
  category: 'text-editing',
  parts: (ctx) => indentParts(ctx, 'left'),
});
