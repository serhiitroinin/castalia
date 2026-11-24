import { amplitudes, container, defineIcon, line, part, polyline } from '@castalia/dsl';

/**
 * Download: an arrow coming down onto a low tray. The tray is a container on the full 3.75..20.25
 * width with short inward lips (1.5) and shallow walls (4.5), so it reads as a tray, not a bucket or
 * an inbox; its top-right stays a sharp mitred corner (the lip is too short for a chamfer). The
 * arrow's tip stops a stroke above the lip row, well inside the opening, so head and tray never
 * merge at 16px. Arrow and tray sit 0.75 above centre to offset the tray's heavy base. The stem
 * sits on the 11.25 pixel column (rule 3). Hover nudges the arrow down.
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
            p(5.25, 14.25),
            [...p(3.75, 14.25), r.inner],
            [...p(3.75, 18.75), r.inner],
            [...p(20.25, 18.75), r.inner],
            [...p(20.25, 14.25), r.inner],
            p(18.75, 14.25),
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
