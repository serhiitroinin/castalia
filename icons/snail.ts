import { arc, defineIcon, dot, line, part, path, transformPath, type Ctx } from '@castalia/dsl';

/** The ground line the foot runs along, and the shell's centre and radius (UI units). */
const FOOT = 19.5;
const SHELL = [[15.5, 14], [16.25, 14.25]] as const;
const SHELL_R = [6.25, 5.5] as const;
/**
 * The head: its front and back edges (x) and the centre of its round top (y). 16px widens it and shrinks the
 * shell so the eye keeps clear of both sides.
 */
const HEAD = [[2.75, 7.75, 12.5], [2.25, 8, 12.5]] as const;

const rad = (deg: number) => (deg * Math.PI) / 180;

/**
 * The foot and head (UI units): the foot runs along the ground from the tail end to a rounded snout, the head
 * rises at the front with a round top, and the back of the neck curves into the shell at `neck`.
 */
function bodyD(neck: readonly [number, number], [x0, x1, top]: readonly [number, number, number]): string {
  const r = (x1 - x0) / 2;
  return `M21.25 ${FOOT}H${x0 + 2.25}C${x0 + 1} ${FOOT} ${x0} ${FOOT - 1} ${x0} ${FOOT - 2.25}V${top}A${r} ${r} 0 0 1 ${x1} ${top}C${x1} ${top + 1.75} ${neck[0] - 1} ${neck[1] + 0.5} ${neck[0]} ${neck[1]}`;
}

/** The spiral inside the shell: three half-turns of shrinking radius (20px and up). */
const SPIRAL = (c: readonly [number, number]) =>
  `M${c[0]} ${c[1] + 3.5}A3.5 3.5 0 1 1 ${c[0] + 3.5} ${c[1]}A2.25 2.25 0 0 1 ${c[0] - 1} ${c[1]}A1.25 1.25 0 0 1 ${c[0] + 1.5} ${c[1]}`;

/**
 * Snail: a snail creeping left, a round spiral shell resting on its long foot, the head raised at the front with
 * two feelers; a dot eye from 20px (at 16px the head is too narrow to hold it apart). 16px keeps one turn
 * of the spiral and gives the head more room. No solid.
 */
export default defineIcon({
  id: 'snail',
  tier: 'rich',
  tags: ['slow', 'shell', 'animal', 'garden', 'slug', 'mollusc'],
  category: 'nature',
  parts: ({ p, s, stroke }: Ctx) => {
    const T = (d: string) => transformPath(d, { scale: s(1) });
    const i = stroke / s(1) > 2 ? 1 : 0;
    const shell: readonly [number, number] = SHELL[i];
    const [shellR, head] = [SHELL_R[i], HEAD[i]];
    // Where the shell meets the foot, as an angle either side of straight down (0 = east, clockwise).
    const meet = (Math.acos((FOOT - shell[1]) / shellR) * 180) / Math.PI;
    const neckDeg = 160;
    const neck = [shell[0] + shellR * Math.cos(rad(neckDeg)), shell[1] + shellR * Math.sin(rad(neckDeg))] as const;
    const spiral = i ? arc(p(...shell), s(2), 90, 360) : path(T(SPIRAL(shell)));
    const [x0, x1, top] = head;
    return {
      shell: part([arc(p(...shell), s(shellR), 90 + meet, 450 - meet), spiral], { origin: p(shell[0], FOOT) }),
      body: part([
        path(T(bodyD(neck, head))),
        line(p(x0 + 1.25, top - 1.75), p(x0, 5.5)),
        line(p(x1 - 1.25, top - 1.75), p(x1 + 0.5, 5.5)),
        dot(p((x0 + x1) / 2, top + 1.5), undefined, { min: 20 }),
      ]),
    };
  },
});
