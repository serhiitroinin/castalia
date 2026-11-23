import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { goldenIds, type GoldenId } from '@castalia/rulebook';
import { referenceLibraries, type ReferenceSvgs } from './bakeoff.js';

export { goldenIds, type GoldenId } from '@castalia/rulebook';

type Candidates = Partial<Record<'lucide' | 'phosphor' | 'tabler' | 'iconoir', readonly string[]>>;

/**
 * Reference file names per library, first match wins (names drift between releases).
 * Unlisted libraries/ids fall back to the Castalia id itself.
 */
const names: Partial<Record<GoldenId, Candidates>> = {
  home: { lucide: ['house'], phosphor: ['house'] },
  search: { phosphor: ['magnifying-glass'] },
  chat: { lucide: ['message-circle'], phosphor: ['chat-circle'], tabler: ['message-circle'], iconoir: ['chat-bubble'] },
  mail: { phosphor: ['envelope-simple', 'envelope'] },
  calendar: { phosphor: ['calendar-blank', 'calendar'] },
  file: { phosphor: ['file'], iconoir: ['page'] },
  image: { tabler: ['photo'], iconoir: ['media-image'] },
  gear: { lucide: ['settings'], phosphor: ['gear'], tabler: ['settings'], iconoir: ['settings'] },
  globe: { lucide: ['globe'], iconoir: ['globe'] },
  'chart-bar': { lucide: ['chart-column', 'bar-chart-3'], tabler: ['chart-bar'], phosphor: ['chart-bar'], iconoir: ['stats-up-square', 'graph-up'] },
  'lock-open': { lucide: ['lock-open'], tabler: ['lock-open'], phosphor: ['lock-open'], iconoir: ['lock-slash'] },
  'eye-off': { phosphor: ['eye-slash'], iconoir: ['eye-closed'] },
  'cloud-up': { lucide: ['cloud-upload'], tabler: ['cloud-upload'], phosphor: ['cloud-arrow-up'], iconoir: ['cloud-upload'] },
  download: { phosphor: ['download-simple', 'download'] },
  trash: { phosphor: ['trash'], iconoir: ['bin'] },
  pencil: { lucide: ['pencil'], phosphor: ['pencil-simple', 'pen'], tabler: ['pencil'], iconoir: ['edit-pencil'] },
  share: { lucide: ['share'], phosphor: ['export', 'share'], tabler: ['share-3', 'share'], iconoir: ['share-ios'] },
  filter: { lucide: ['filter', 'funnel'], phosphor: ['funnel-simple', 'funnel'], tabler: ['filter'], iconoir: ['filter'] },
  'sliders-horizontal': { lucide: ['sliders-horizontal'], phosphor: ['sliders-horizontal', 'sliders'], tabler: ['adjustments-horizontal', 'adjustments'], iconoir: ['filter-list'] },
  'external-link': { phosphor: ['arrow-square-out'], iconoir: ['open-new-window'] },
  'log-out': { phosphor: ['sign-out'], tabler: ['logout'], iconoir: ['log-out'] },
  refresh: { lucide: ['refresh-cw'], phosphor: ['arrows-clockwise'], tabler: ['refresh'], iconoir: ['refresh-double', 'refresh'] },
  'chevron-right': { phosphor: ['caret-right'], iconoir: ['nav-arrow-right'] },
  menu: { phosphor: ['list'] },
  dots: { lucide: ['ellipsis'], phosphor: ['dots-three'], tabler: ['dots'], iconoir: ['more-horiz'] },
  info: { lucide: ['info'], tabler: ['info-circle'], phosphor: ['info'], iconoir: ['info-circle'] },
  'triangle-alert': { lucide: ['triangle-alert', 'alert-triangle'], tabler: ['alert-triangle'], phosphor: ['warning'], iconoir: ['warning-triangle'] },
  sparkles: { lucide: ['sparkles'], tabler: ['sparkles'], phosphor: ['sparkle'], iconoir: ['sparks'] },
  x: { phosphor: ['x'], iconoir: ['xmark'] },
  'map-pin': { iconoir: ['map-pin', 'pin-alt'] },
  play: { tabler: ['player-play'] },
  pause: { tabler: ['player-pause'] },
};

export function referenceCandidates(lib: string, id: string): readonly string[] {
  return (names as Record<string, Candidates>)[id]?.[lib as keyof Candidates] ?? [id];
}

/**
 * Fetch references for `ids` from jsDelivr at the pinned library versions, trying each candidate
 * name in turn (cached in `refsDir/<lib>/<id>.svg`; misses recorded in `<lib>/<id>.missing`).
 * Data only: references are drawn next to ours, never shipped.
 */
export async function fetchGoldenReferences(refsDir: string, ids: readonly string[] = goldenIds): Promise<ReferenceSvgs> {
  const out: ReferenceSvgs = {};
  const manifest: Record<string, unknown>[] = [];
  for (const lib of referenceLibraries) {
    const files: Record<string, string> = {};
    for (const id of ids) {
      const local = join(refsDir, lib.id, `${id}.svg`);
      const miss = join(refsDir, lib.id, `${id}.missing`);
      if (!existsSync(local) && !existsSync(miss)) {
        let found: string | null = null;
        for (const name of referenceCandidates(lib.id, id)) {
          const src = lib.file(name);
          const res = await fetch(`https://cdn.jsdelivr.net/npm/${lib.pkg}@${lib.version}/${src}`);
          if (res.ok) {
            mkdirSync(dirname(local), { recursive: true });
            writeFileSync(local, await res.text());
            writeFileSync(`${local}.src`, src);
            found = src;
            break;
          }
        }
        if (!found) {
          mkdirSync(dirname(miss), { recursive: true });
          writeFileSync(miss, referenceCandidates(lib.id, id).join(','));
        }
      }
      if (existsSync(local)) {
        out[`${lib.id}/${id}`] = readFileSync(local, 'utf8');
        files[id] = existsSync(`${local}.src`) ? readFileSync(`${local}.src`, 'utf8') : lib.file(referenceCandidates(lib.id, id)[0]!);
      }
    }
    manifest.push({ id: lib.id, label: lib.label, package: lib.pkg, version: lib.version, licence: lib.licence, cdn: 'jsdelivr', files });
  }
  writeFileSync(join(refsDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  return out;
}
