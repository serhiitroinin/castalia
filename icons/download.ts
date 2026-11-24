import { amplitudes, container, defineIcon, line, part, polyline } from '@castalia/dsl';

/**
 * Download: an arrow dropping into the mouth of a tray: `share` run the other way. The tray is a
 * container with share's inward lips, depth and house corner (sharp top-right, the signature), kept
 * on the full 3.75..20.25 width so the icon stays optically centred. The arrow's tip stops level
 * with the lips, at least 5.25 clear of them, so head and tray never merge at 16px. The stem sits on the
 * 11.25 pixel column (rule 3). Hover nudges the arrow down.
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
        line(p(ax, 3.75), p(ax, 12.75), {
          gap: { at: p(ax, 12.75), mode: 'meet', priority: 1 },
        }),
        polyline([p(ax - 4.5, 8.25), p(ax, 12.75), p(ax + 4.5, 8.25)]),
      ]),
      tray: part(
        container(
          polyline([
            p(6, 12.75),
            [...p(3.75, 12.75), r.inner],
            [...p(3.75, 20.25), r.inner],
            [...p(20.25, 20.25), r.inner],
            [...p(20.25, 12.75), r.inner],
            p(18, 12.75),
          ]),
        ),
      ),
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
