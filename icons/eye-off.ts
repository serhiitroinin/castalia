import { badge, circle, defineIcon, part, path } from '@castalia/dsl';
import { pop } from './_motion.ts';

/**
 * Hidden: the `eye` with the rulebook `off` slash; the compiler knocks the eye out around it. The iris
 * is wider than the eye's pupil so its two halves survive the knockout. Outline only.
 */
export default defineIcon({
  id: 'eye-off',
  tier: 'lean',
  tags: ['hide', 'hidden', 'invisible', 'private', 'password'],
  category: 'actions',
  parts: ({ p, s }) => {
    const n = (v: number): number => s(v);
    const almond = `M${n(2.875)} ${n(12)}C${n(6)} ${n(3)} ${n(18)} ${n(3)} ${n(21.125)} ${n(12)}C${n(18)} ${n(21)} ${n(6)} ${n(21)} ${n(2.875)} ${n(12)}Z`;
    return {
      eye: part([path(almond), circle(p(12, 12), s(3.75))], { origin: p(12, 12) }),
      slash: part(badge('off')),
    };
  },
  motion: { recipes: [pop(['eye'])] },
});
