import { defineIcon } from '@castalia/dsl';
import { compare } from './git-compare.ts';

/**
 * git-compare turned over: a ring at the foot left whose path rises, bends and runs right to a head at the
 * middle, and a ring top right whose path drops, bends and runs left to a head at the middle. Two branches, each
 * sending an arrow across to the other. No solid.
 */
export default defineIcon({
  id: 'git-compare-arrows',
  tier: 'standard',
  tags: ['compare', 'diff', 'git', 'version control', 'branches', 'changes'],
  category: 'dev',
  parts: (ctx) => compare(ctx, { mirror: true }),
});
