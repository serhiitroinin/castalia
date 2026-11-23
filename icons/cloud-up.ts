import { defineIcon, line, part, path, polyline } from '@castalia/dsl';
import { cloudPath } from './cloud.ts';

/** Cloud upload: the base opens wide (±4.5) around an arrow rising through it (stem on 11.25, rule 3), so the head clears the base ends. Loops while syncing. */
export default defineIcon({
  id: 'cloud-up',
  tier: 'standard',
  tags: ['upload', 'sync', 'backup', 'cloud'],
  category: 'system',
  parts: ({ p, s, display }) => {
    // Rule 3: a lone stem sits on the 11.25 pixel column at UI sizes; Display keeps the true axis.
    const ax = display ? 12 : 11.25;
    return {
      cloud: path(cloudPath(s, ax - 4.5, ax + 4.5)),
      arrow: part([
        line(p(ax, 20.25), p(ax, 11.25), { direction: 'as-authored' }),
        polyline([p(ax - 3, 14.25), p(ax, 11.25), p(ax + 3, 14.25)]),
      ]),
    };
  },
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
