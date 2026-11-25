import { defineIcon, part, path, polygon, transformPath } from '@castalia/dsl';

/**
 * Page 16×19 with squircle corners (reach 5) and a cut top-right corner holding a rounded fold.
 * Text lines: the middle one from 20px, the short ones from 24px. Solid: filled page, fold and lines cut out.
 */
export default defineIcon({
  id: 'file',
  tier: 'rich',
  tags: ['document', 'page', 'paper'],
  category: 'files',
  solid: true,
  parts: ({ p, s, r }) => {
    const knock = { knock: true } as const;
    return {
      page: part([
        polygon([p(14, 2.5), [...p(4, 2.5), r.outer], [...p(4, 21.5), r.outer], [...p(20, 21.5), r.outer], p(20, 8.5)], { fill: true }),
        path(transformPath('M14 2.5V6.3a2.2 2.2 0 0 0 2.2 2.2H20', { scale: s(1) }), knock),
      ]),
      text: part([
        path(transformPath('M8 12.5h3', { scale: s(1) }), { ...knock, min: 24 }),
        path(transformPath('M8 15.5h8', { scale: s(1) }), { ...knock, min: 20 }),
        path(transformPath('M8 18.5h5', { scale: s(1) }), { ...knock, min: 24 }),
      ]),
    };
  },
});
