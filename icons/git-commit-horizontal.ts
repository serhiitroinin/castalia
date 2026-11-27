import { defineIcon } from '@castalia/dsl';
import { commit } from './git-commit.ts';

/** git-commit turned on its side: a large ring on a horizontal history line, the line broken clean either side. No solid. */
export default defineIcon({
  id: 'git-commit-horizontal',
  tier: 'standard',
  glyph: true,
  tags: ['commit', 'git', 'version control', 'history', 'timeline', 'revision'],
  category: 'dev',
  parts: (ctx) => commit(ctx, 'h'),
});
