import { defineIcon, line, part, path, polyline } from '@castalia/dsl';
import { cloudPath } from './cloud.ts';

/**
 * Cloud upload: the round-lobed `cloud` with its base opened (±3) around an arrow rising through
 * it (stem on 11.25, rule 3) from below the cloud to a compact head (apex 11.25, arms 2.25) that
 * keeps a clear band of space under the dome at 16px. The cloud is a smooth curve and carries no
 * signature. Loops while syncing.
 */
export default defineIcon({
  id: 'cloud-up',
  tier: 'standard',
  tags: ['upload', 'sync', 'backup', 'cloud'],
  category: 'system',
  parts: ({ p, s, display }) => {
    // Rule 3: a lone stem sits on the 11.25 pixel column at UI sizes; Display keeps the true axis.
    const ax = display ? 12 : 11.25;
    const V = { open: 3, bot: 20.25, tip: 11.25, arm: 2.25 } as const;
    return {
      cloud: path(cloudPath(s, ax - V.open, ax + V.open), { signature: 'none' }),
      arrow: part([
        line(p(ax, V.bot), p(ax, V.tip), { direction: 'as-authored' }),
        polyline([p(ax - V.arm, V.tip + V.arm), p(ax, V.tip), p(ax + V.arm, V.tip + V.arm)]),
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
