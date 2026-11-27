import { defineIcon, part, path, transformPath } from '@castalia/dsl';

/** The egg (UI units, centrelines): an upright oval, round at both ends but narrower at the top, widest low down. */
export const EGG = 'M12 2.75C16 2.75 19 9.25 19 14C19 18.25 16 21.25 12 21.25C8 21.25 5 18.25 5 14C5 9.25 8 2.75 12 2.75Z';

/**
 * Egg: a plain upright oval, narrower at the top, with the house highlight on the upper left from 24px.
 * Solid: filled, the highlight cut out.
 */
export default defineIcon({
  id: 'egg',
  tier: 'standard',
  tags: ['breakfast', 'food', 'easter', 'chicken', 'shell', 'cooking'],
  category: 'food',
  solid: true,
  parts: ({ p, s }) => {
    const T = (d: string): string => transformPath(d, { scale: s(1) });
    return {
      egg: part([path(T(EGG), { fill: true }), path(T('M8.5 13C8.6 11.25 9.1 9.6 9.9 8.25'), { knock: true, min: 24 })], {
        origin: p(12, 21.25),
      }),
    };
  },
});
