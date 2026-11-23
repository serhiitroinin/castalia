import { circle, defineIcon, path } from '@castalia/dsl';
import { pop } from './_motion.ts';

/** Person: head and shoulders. Solid: both filled. */
export default defineIcon({
  id: 'user',
  tier: 'lean',
  tags: ['person', 'account', 'profile', 'avatar', 'member'],
  category: 'people',
  solid: true,
  parts: ({ p, s, solid }) => {
    const n = (v: number): number => s(v);
    return {
      head: circle(p(12, 7.25), s(3.5), { fill: true }),
      body: path(`M${n(5)} ${n(21)}A${n(7)} ${n(7)} 0 0 1 ${n(19)} ${n(21)}${solid ? 'Z' : ''}`, {
        fill: true,
        gap: { at: p(16.95, 16.05), mode: 'break' },
      }),
    };
  },
  motion: { recipes: [pop(['head', 'body'], 'state', 'select', 40)] },
});
