import { defineIcon, dot, line, part, polyline, type Ctx, type Element } from '@castalia/dsl';

/**
 * Building-complex: two buildings standing on one ground line: a tall tower on the left and a lower block
 * leaning on its right wall. Windows are dots, four on the tower and one on the block (from 20px), the tower's door a short slot (from 24px).
 * 16px: the plain outlines and ground. No solid.
 */
export default defineIcon({
  id: 'building-complex',
  tier: 'rich',
  tags: ['buildings', 'company', 'office', 'city', 'business', 'enterprise', 'organization'],
  category: 'people',
  parts: (ctx: Ctx) => {
    const { p, s } = ctx;
    const R = s(2);
    const [tl, tr, top] = [4.5, 13, 2.75];
    const [br, btop] = [19.5, 9.5];
    const ground = 21.25;
    const windows: Element[] = [];
    for (const y of [7.25, 11]) for (const x of [7.5, 10]) windows.push(dot(p(x, y), undefined, { min: 20 }));
    for (const y of [14]) windows.push(dot(p(16.25, y), undefined, { min: 20 }));
    return {
      buildings: part([
        polyline([p(tl, ground), [...p(tl, top), R], [...p(tr, top), R], p(tr, ground)]),
        polyline([p(tr, btop), [...p(br, btop), R], p(br, ground)]),
        line(p(2.5, ground), p(21.5, ground)),
      ]),
      windows: part([...windows, line(p(8.75, 18), p(8.75, ground), { min: 24 })]),
    };
  },
});
