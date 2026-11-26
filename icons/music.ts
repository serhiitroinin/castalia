import { defineIcon, line, part, polygon, smoothClosed, type Ctx, type Vec } from '@castalia/dsl';
import { HEAD, stemFoot } from './eighth-note.ts';

/** Head centres: eighth-notes' pair, the right note 2 higher so the beam climbs with the heads. */
const LEFT = [5.75, 18.25] as const;
const RIGHT = [16.75, 16.25] as const;
/** Top of the beam over each stem: as high as the live area allows, rising 2 over the pair. */
const TOP = [4.75, 2.75] as const;

/** eighth-note's tipped oval head (HEAD) centred on (cx, cy); filled in the solid. */
function head({ p }: Ctx, cx: number, cy: number) {
  const t = (HEAD.tilt * Math.PI) / 180;
  const pts = Array.from({ length: 16 }, (_, i): Vec => {
    const a = (2 * Math.PI * i) / 16;
    const x = HEAD.rx * Math.cos(a);
    const y = HEAD.ry * Math.sin(a);
    return p(cx + x * Math.cos(t) - y * Math.sin(t), cy + x * Math.sin(t) + y * Math.cos(t));
  });
  return smoothClosed(pts, { fill: true });
}

/**
 * Music: two notes joined by a double beam (sixteenths), the set's general music mark. Heads and stems are
 * eighth-notes'; the beam is a closed band between the stems, two strokes plus a quarter deep (a stroke of
 * ink inside it at every size), with soft top corners (reach 1.5) and the stems running on from its foot.
 * The band is what sets it apart from eighth-notes' single beam. Solid: heads and band fill.
 */
export default defineIcon({
  id: 'music',
  tier: 'standard',
  tags: ['song', 'audio', 'melody', 'notes', 'track', 'sound'],
  category: 'media',
  solid: true,
  parts: (ctx) => {
    const { p, s, stroke } = ctx;
    const h = 2 * (stroke / s(1)) + 0.25;
    const [lx, ly] = stemFoot(...LEFT);
    const [rx, ry] = stemFoot(...RIGHT);
    return {
      heads: part([head(ctx, ...LEFT), head(ctx, ...RIGHT)]),
      stems: part([line(p(lx, ly), p(lx, TOP[0] + h)), line(p(rx, ry), p(rx, TOP[1] + h))]),
      beam: part([
        polygon(
          [
            [...p(lx, TOP[0]), s(1.5)],
            [...p(rx, TOP[1]), s(1.5)],
            p(rx, TOP[1] + h),
            p(lx, TOP[0] + h),
          ],
          { fill: true },
        ),
      ]),
    };
  },
});
