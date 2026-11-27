import { defineIcon, dot, geometry as G, part, path, transformPath } from '@castalia/dsl';
import { is16 } from './heart-plus.ts';

/**
 * The sheet ghost (UI units, centrelines): a round head (radius 6.75 about 12 9) whose sides run straight down to
 * a hem of three soft scallops hanging between sharp upturned points.
 */
const GHOST = { c: [12, 9] as const, r: 6.75, hemY: 18, scallops: 3 } as const;

function ghostD(): string {
  const f = G.fmt;
  const { c, r, hemY, scallops } = GHOST;
  const [l, rr] = [c[0] - r, c[0] + r];
  const w = (rr - l) / scallops;
  let d = `M${f(l)} ${f(c[1])}A${f(r)} ${f(r)} 0 0 1 ${f(rr)} ${f(c[1])}L${f(rr)} ${f(hemY)}`;
  // Each scallop is a shallow arc bowing down, run right to left (sweep 1 bows it below the chord).
  const bow = 2.25;
  const R = (w * w) / 4 / (2 * bow) + bow / 2;
  for (let i = 1; i <= scallops; i++) d += `A${f(R)} ${f(R)} 0 0 1 ${f(rr - i * w)} ${f(hemY)}`;
  return `${d}Z`;
}

/** The eyes: two discs, a little apart and high on the face; smaller at 16 to keep air to the outline. */
const EYES = { dx: 2.5, y: 9.5, r: 1.5, r16: 1.25 } as const;

/**
 * Ghost: a generic sheet ghost with a round head, straight sides, a scalloped hem and two round eyes. Solid:
 * filled sheet, eyes cut out.
 */
export default defineIcon({
  id: 'ghost',
  tier: 'rich',
  tags: ['spooky', 'halloween', 'spirit', 'phantom', 'haunted', 'boo'],
  category: 'gaming',
  solid: true,
  parts: (ctx) => {
    const { p, s, solid } = ctx;
    const r = s(is16(ctx) ? EYES.r16 : EYES.r);
    return {
      sheet: part([path(transformPath(ghostD(), { scale: s(1) }), { fill: true })]),
      eyes: part([
        dot(p(12 - EYES.dx, EYES.y), r, { knock: solid }),
        dot(p(12 + EYES.dx, EYES.y), r, { knock: solid }),
      ]),
    };
  },
});
