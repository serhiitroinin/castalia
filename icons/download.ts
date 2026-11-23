import { container, defineIcon, line, part, polyline } from '@castalia/dsl';

/** Download: arrow dropping into an open tray. Hover nudges the arrow down. */
export default defineIcon({
  id: 'download',
  tier: 'lean',
  tags: ['save', 'export', 'get', 'arrow'],
  category: 'actions',
  parts: ({ p, r }) => ({
    arrow: part([
      line(p(12, 3.75), p(12, 15), {
        gap: { at: p(12, 15), mode: 'meet', priority: 1 },
      }),
      polyline([p(7.5, 10.5), p(12, 15), p(16.5, 10.5)]),
    ]),
    tray: container(
      polyline([p(3.75, 14.25), [...p(3.75, 20.25), r.inner], [...p(20.25, 20.25), r.inner], p(20.25, 14.25)]),
    ),
  }),
});
