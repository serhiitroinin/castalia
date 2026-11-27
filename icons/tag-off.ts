import { defineIcon, elementGeometry, geometry as G, line, part, path, type Element } from '@castalia/dsl';
import { clearOf } from './camera.ts';
import { TAG, TAG_HOME, tagAt, tagElements } from './tag.ts';

/**
 * Tag-off: tag's price tag crossed by the `off` slash (full diagonal, as globe-off), which runs square across the
 * tag's axis. Outline: tag and hole cut back the badge gap clear of the slash (camera's `clearOf`), pieces shorter
 * than two strokes dropped. No solid.
 */
export default defineIcon({
  id: 'tag-off',
  tier: 'standard',
  tags: ['no tag', 'untagged', 'label', 'price', 'disabled', 'slash'],
  category: 'commerce',
  parts: (ctx) => {
    const { grid, stroke, p } = ctx;
    const a = grid.padding + stroke / 2;
    const b = grid.viewBox - a;
    const slash = line([a, a], [b, b]);
    const tag = clearOf(ctx, tagElements(ctx), [slash]).flatMap((el): Element[] => {
      if (el.kind !== 'path') return [el];
      const sps = elementGeometry(el, grid).filter((sp) => G.subpathLength(sp) >= 2 * stroke);
      return sps.length ? [path(G.subpathsToD(sps))] : [];
    });
    return {
      tag: part(tag, { origin: p(...tagAt(TAG_HOME, TAG.hole, 0)) }),
      off: part([slash]),
    };
  },
});
