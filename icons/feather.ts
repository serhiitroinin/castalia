import { defineIcon, line, part, path, transformPath, type Ctx } from '@castalia/dsl';

/** The feather is drawn upright about (12, 12) and turned this far, so the quill runs to the lower left. */
const TURN = 45;

/**
 * The vane (upright, UI units): a long soft blade from the tip down to where the quill leaves it, fuller on the
 * left, with one split notched into the right edge, as a real feather parts.
 */
const VANE =
  'M12 18.5C9.25 17.25 7.25 14 7.25 9.75C7.25 5.5 9.5 2.75 12 1C14.25 2.75 16 5.25 16 8.25L13.5 10.5L15.75 12.25C15.5 15 14 17.25 12 18.5Z';

/**
 * Feather: a quill pen's feather at 45 degrees, tip to the upper right: an asymmetric vane with a split on one
 * side, and the shaft running from the bare quill up through the vane. Solid: the vane fills and the shaft
 * inside it is cut out.
 */
export default defineIcon({
  id: 'feather',
  tier: 'standard',
  tags: ['quill', 'write', 'light', 'bird', 'plume', 'pen'],
  category: 'nature',
  solid: true,
  parts: (ctx: Ctx) => {
    const { p, s } = ctx;
    const turn = (x: number, y: number) => {
      const a = (TURN * Math.PI) / 180;
      const [dx, dy] = [x - 12, y - 12];
      return p(12 + dx * Math.cos(a) - dy * Math.sin(a), 12 + dx * Math.sin(a) + dy * Math.cos(a));
    };
    return {
      feather: part(
        [
          path(transformPath(VANE, { rotate: TURN, scale: s(1) }), { fill: true }),
          line(turn(12, 18.5), turn(12, 5.5), { knock: true }),
          line(turn(12, 23), turn(12, 18.5)),
        ],
        { origin: turn(12, 23) },
      ),
    };
  },
});
