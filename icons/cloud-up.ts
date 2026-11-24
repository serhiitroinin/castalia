import { defineIcon, line, part, path, polyline } from '@castalia/dsl';
import { cloudPath } from './cloud.ts';

/**
 * Cloud upload: the round-lobed `cloud` with its base opened wide (±3.75, onto the left lobe's arc)
 * around an arrow rising through it (stem on 11.25, rule 3), so the shaft passes the base with more
 * than a pixel of air either side at 16px and stops 1.5 below it. The compact head (apex 11.25,
 * arms 2.25) leaves a clear band under the dome and clear of the side lobes. The cloud is a smooth curve and never carries the signature; the
 * arrow's apex does, mitred, as on `arrow-right`. Loops while syncing.
 */
export default defineIcon({
  id: 'cloud-up',
  tier: 'standard',
  tags: ['upload', 'sync', 'backup', 'cloud'],
  category: 'system',
  parts: ({ p, s, display }) => {
    // Rule 3: a lone stem sits on the 11.25 pixel column at UI sizes; Display keeps the true axis.
    const ax = display ? 12 : 11.25;
    const V = { open: 3.75, bot: 20.25, tip: 11.25, arm: 2.25 } as const;
    return {
      cloud: path(cloudPath(s, ax - V.open, ax + V.open), { signature: 'none' }),
      arrow: part([
        line(p(ax, V.bot), p(ax, V.tip), { direction: 'as-authored' }),
        polyline([p(ax - V.arm, V.tip + V.arm), p(ax, V.tip), p(ax + V.arm, V.tip + V.arm)], { signature: p(ax, V.tip) }),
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
