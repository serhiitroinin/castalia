import { amplitudes, defineIcon, line, part, polyline } from '@castalia/dsl';

/**
 * Download: arrow dropping into an open tray. The stem sits on the 11.25 pixel column
 * (rulebook rule 3) so it is one crisp pixel at 16px; the tray stays centred. The signature is the
 * mitred arrow tip (as on `arrow-right`), clear of the deeper tray floor. Hover nudges the arrow down.
 */
export default defineIcon({
  id: 'download',
  tier: 'lean',
  tags: ['save', 'export', 'get', 'arrow'],
  category: 'actions',
  parts: ({ p, r, display }) => {
    const ax = display ? 12 : 11.25;
    return {
      arrow: part([
        line(p(ax, 3.75), p(ax, 14.25), {
          gap: { at: p(ax, 14.25), mode: 'meet', priority: 1 },
        }),
        polyline([p(ax - 4.5, 9.75), p(ax, 14.25), p(ax + 4.5, 9.75)], { signature: p(ax, 14.25) }),
      ]),
      tray: part(polyline([p(3.75, 14.25), [...p(3.75, 20.25), r.inner], [...p(20.25, 20.25), r.inner], p(20.25, 14.25)])),
    };
  },
  motion: {
    recipes: [
      {
        name: 'nudge',
        trigger: 'hover',
        tracks: [
          {
            part: 'arrow',
            property: 'translate',
            duration: 'md',
            easing: 'ease.in-out',
            keyframes: [
              { at: 0, value: [0, 0] },
              { at: 0.45, value: [0, amplitudes.translate.lg] },
              { at: 1, value: [0, 0] },
            ],
          },
        ],
      },
    ],
  },
});
