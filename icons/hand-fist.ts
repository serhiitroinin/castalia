import { defineIcon, part, path, transformPath, type Ctx } from '@castalia/dsl';
import { wallsFrom } from './hand.ts';

/**
 * The raised fist, seen from the front (UI units, centrelines): the curled fingers as a row of round knuckles
 * sharing their walls (hand's finger pitch: 3.5 at 24, 3.6 at 20, three fingers of 4.5 at 16), the thumb folded
 * across their lower half as a capsule out of the left edge, and below it the palm narrowing a little into a
 * flat wrist on the live area's floor.
 */
interface FistSpec {
  walls: readonly number[];
  tops: readonly number[];
  thumbY: number;
  thumbR: number;
}

const FIST: Record<'24' | '20' | '16', FistSpec> = {
  '24': { walls: wallsFrom(3.5, 4, 19), tops: [6.5, 5.25, 5.75, 7], thumbY: 12.25, thumbR: 1.75 },
  '20': { walls: wallsFrom(3.6, 4, 19.2), tops: [6.5, 5.25, 5.75, 7], thumbY: 12.25, thumbR: 1.8 },
  '16': { walls: wallsFrom(4.5, 3, 18.75), tops: [6, 4.75, 6.5], thumbY: 12.25, thumbR: 2.25 },
};

const n = (v: number): number => +v.toFixed(3);

/** Hand-fist: a raised fist, knuckles up and the thumb folded across. No solid. */
export default defineIcon({
  id: 'hand-fist',
  tier: 'standard',
  tags: ['fist', 'punch', 'power', 'strength', 'fight', 'solidarity'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { s, stroke, solid } = ctx;
    const k = stroke / s(1);
    const { walls, tops, thumbY, thumbR } = FIST[k > 2 ? '16' : k > 1.6 ? '20' : '24'];
    const r = (walls[1]! - walls[0]!) / 2;
    const left = walls[0]!;
    const right = walls[walls.length - 1]!;
    let d = `M${left} ${n(tops[0]! + r)}`;
    tops.forEach((t, i) => (d += `V${n(t + r)}A${r} ${r} 0 0 1 ${walls[i + 1]} ${n(t + r)}`));
    d +=
      `V15C${right} 16.5 ${n(right - 1.5)} 16.75 ${n(right - 1.5)} 18.5V21.25H${n(left + 2.5)}V18.5` +
      `C${n(left + 2.5)} 16.75 ${left} 16.5 ${left} 15Z`;
    const slits = walls
      .slice(1, -1)
      .map((x, i) => `M${x} ${n(Math.max(tops[i]!, tops[i + 1]!) + r)}V${thumbY}`)
      .join('');
    const end = walls[walls.length - 2]! - 0.25;
    const thumb = `M${left} ${thumbY}H${n(end - thumbR)}A${thumbR} ${thumbR} 0 0 1 ${n(end - thumbR)} ${n(thumbY + 2 * thumbR)}H${left}`;
    const t = { scale: s(1) };
    return {
      fist: part([
        path(transformPath(d, t), { fill: true }),
        path(transformPath(slits, t), { knock: solid }),
        path(transformPath(thumb, t), { knock: solid }),
      ]),
    };
  },
});
