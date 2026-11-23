import { defineIcon, line, part, path, polyline } from '@castalia/dsl';
import { cloudPath } from './cloud.ts';

/** Cloud upload: the base opens around an arrow rising through it. Loops while syncing. */
export default defineIcon({
  id: 'cloud-up',
  tier: 'standard',
  tags: ['upload', 'sync', 'backup', 'cloud'],
  category: 'system',
  parts: ({ p, s }) => ({
    cloud: path(cloudPath(s, 9, 15)),
    arrow: part([
      line(p(12, 21), p(12, 12.5), { direction: 'as-authored' }),
      polyline([p(9, 15.5), p(12, 12.5), p(15, 15.5)]),
    ]),
  }),
  motion: {
    recipes: [
      {
        name: 'sync',
        trigger: 'loop',
        tracks: [
          {
            part: 'arrow',
            property: 'translate',
            duration: 'xl',
            easing: 'ease.in-out',
            keyframes: [
              { at: 0, value: [0, 1] },
              { at: 0.5, value: [0, -1] },
              { at: 1, value: [0, 1] },
            ],
          },
        ],
      },
    ],
  },
});
