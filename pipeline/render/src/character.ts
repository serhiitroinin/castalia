import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { compileTarget, signaturePasses } from '@castalia/compiler';
import type { IconDefinition } from '@castalia/dsl';
import { characterSignatures, characterVariants, type CharacterVariant } from '@castalia/rulebook';
import { comparisonConcepts, fetchReferences, referenceLibraries, toSymbol, type ReferenceSvgs } from './bakeoff.js';
import type { LoadedIcon } from './load.js';
import { renderSheetPng } from './raster.js';
import { sheetSvg, type SheetColumn } from './sheet.js';

/**
 * Character bake-off: library-wide traits layered on the locked corner-tr, side by side with the
 * reference libraries. One self-contained HTML page (inline SVG and CSS, no network at view time) plus a PNG sheet per
 * candidate.
 */

/** The 8 comparison concepts first (they have reference rows), then 8 more everyday icons. */
export const characterIds = [...comparisonConcepts, 'file', 'mail', 'user', 'download', 'trash', 'lock', 'check', 'arrow-right'] as const;

/** One line per candidate, shown on the page. */
export const characterNotes: Readonly<Record<CharacterVariant, string>> = {
  control: 'corner-tr (the pre-character baseline): sharp mitred top-right on containers; open forms square the top-right terminal or mitre that joint.',
  gaps: 'corner-tr + one breathing gap where strokes meet or cross (hybrid-tr), never on a container.',
  chamfer: 'Locked house style (tuned after golden round 6): container radii × 0.5 and a pixel-snapped 45° top-right chamfer (legs 4.5 / 3 / 1.5 UI, the longest that fits); open forms keep the squared top-right terminal.',
  tight: 'Container radii halved (outer 3 → 1.5, inner 2 → 1 UI; 4.8 → 2.4, 3.2 → 1.6 Display); top-right stays sharp.',
  leaf: 'corner-tr + the container’s bottom-left corner on r.outer × 1.5 (4.5 UI, 7.2 Display); a diagonal axis.',
  'chamfer-leaf': 'Golden round 6 style: the chamfered top-right signature corner plus the leaf bottom-left corner; open forms cut the top-right terminal at 45°.',
};

/** Sizes per cell: UI outline at 16 and 24, Display outline at 48. */
const CELL: readonly { px: number; target: 'ui' | 'display' }[] = [
  { px: 16, target: 'ui' },
  { px: 24, target: 'ui' },
  { px: 48, target: 'display' },
];

const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sym = (ch: CharacterVariant, id: string, t: 'ui' | 'display'): string => `ch-${ch}--${id}--${t}`;
const refSym = (lib: string, concept: string): string => `ref--${lib}--${concept}`;
const use = (href: string, px: number, label?: string): string =>
  `<svg class="ic" width="${px}" height="${px}"${label ? ` role="img" aria-label="${esc(label)}"` : ' aria-hidden="true"'}><use href="#${href}"/></svg>`;

function pick(icons: readonly LoadedIcon[], ids: readonly string[]): IconDefinition[] {
  const byId = new Map(icons.map((i) => [i.def.id, i.def]));
  return ids.map((id) => {
    const def = byId.get(id);
    if (!def) throw new Error(`character: no icon "${id}"`);
    return def;
  });
}

const hasRef = (refs: ReferenceSvgs, lib: string, id: string): boolean => Boolean(refs[`${lib}/${id}`]);

/** The page as one string. Pure: no file or network access. */
export function characterHtml(
  icons: readonly LoadedIcon[],
  refs: ReferenceSvgs,
  variants: readonly CharacterVariant[] = characterVariants,
  ids: readonly string[] = characterIds,
): string {
  const defs = pick(icons, ids);
  const symbols = variants
    .flatMap((ch) =>
      defs.flatMap((def) =>
        (['ui', 'display'] as const).map((t) => toSymbol(compileTarget(def, t, characterSignatures[ch]).svg, sym(ch, def.id, t))),
      ),
    )
    .join('\n');
  const refSymbols = Object.entries(refs)
    .filter(([key]) => ids.includes(key.split('/')[1]!))
    .map(([key, svg]) => toSymbol(svg, refSym(key.split('/')[0]!, key.split('/')[1]!)))
    .join('\n');
  const libs = referenceLibraries.filter((l) => defs.some((d) => hasRef(refs, l.id, d.id)));

  const ours = (ch: CharacterVariant, def: IconDefinition): string =>
    `<div class="sizes">${CELL.map((c) => use(sym(ch, def.id, c.target), c.px, c.px === 24 ? `${def.id} · ${ch}` : undefined)).join('')}</div>`;
  const theirs = (lib: string, id: string): string =>
    hasRef(refs, lib, id) ? `<div class="sizes">${CELL.map((c) => use(refSym(lib, id), c.px)).join('')}</div>` : '';

  const head = `<tr><th></th>${variants.map((ch) => `<th class="cand">${esc(ch)}</th>`).join('')}${libs.map((l) => `<th class="ref">${esc(l.label)}</th>`).join('')}</tr>`;
  const rows = defs
    .map((def) =>
      (['light', 'dark'] as const)
        .map(
          (tone, i) =>
            `<tr class="${tone}">${i === 0 ? `<th scope="rowgroup" rowspan="2">${esc(def.id)}</th>` : ''}${variants.map((ch) => `<td>${ours(ch, def)}</td>`).join('')}${libs.map((l) => `<td class="ref">${theirs(l.id, def.id)}</td>`).join('')}</tr>`,
        )
        .join('\n'),
    )
    .join('\n');

  const strip = (label: string, cells: string[], cls = ''): string =>
    `<tr class="${cls}"><th scope="row">${esc(label)}</th><td class="light"><div class="strip">${cells.join('')}</div></td><td class="dark"><div class="strip">${cells.join('')}</div></td></tr>`;
  const family = (px: number): string => {
    const lines = [
      ...variants.map((ch) => strip(ch, defs.map((d) => use(sym(ch, d.id, 'ui'), px)))),
      ...libs.map((l) =>
        strip(
          l.label,
          defs.filter((d) => hasRef(refs, l.id, d.id)).map((d) => use(refSym(l.id, d.id), px)),
          'ref',
        ),
      ),
    ];
    return `<div class="scroll"><table class="family"><tbody>\n${lines.join('\n')}\n</tbody></table></div>`;
  };

  const notes = variants
    .map((ch) => `<li><b>${esc(ch)}</b> <span class="muted">(${esc(characterSignatures[ch])})</span>: ${esc(characterNotes[ch])}</li>`)
    .join('\n');
  const sources = libs.map((l) => `${esc(l.label)} (${esc(l.pkg)} ${l.version}, ${l.licence})`).join(' · ');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Castalia Character Bake-off</title>
<style>${CSS}</style>
</head>
<body>
<svg width="0" height="0" style="position:absolute" aria-hidden="true">${refSymbols}\n${symbols}</svg>
<header><h1>Castalia character bake-off</h1><p class="muted">Library-wide traits on top of the locked <code>corner-tr</code>, applied by the compiler with no per-icon edits.</p></header>
<main>
<ul class="notes">
${notes}
</ul>
<h2>Side by side</h2>
<p class="muted">Each cell: UI outline at 16 and 24 px, then Display outline at 48 px. Light row, then dark row. Reference libraries are shown for the ${comparisonConcepts.length} comparison concepts.</p>
<div class="scroll"><table class="side"><thead>${head}</thead><tbody>
${rows}
</tbody></table></div>
<h2>The family at 16 px</h2>
${family(16)}
<h2>The family at 24 px</h2>
${family(24)}
<footer>${defs.length} icons × ${variants.length} candidates. Reference icons fetched once from jsDelivr at pinned versions and inlined: ${sources}. Generated by castalia-render character.</footer>
</main>
</body>
</html>
`;
}

/** One PNG sheet per candidate (`character-<v>.png`: UI, Display, references) plus `character-all.png` (UI only). */
export function characterSheets(
  icons: readonly LoadedIcon[],
  refs: ReferenceSvgs,
  outDir: string,
  variants: readonly CharacterVariant[] = characterVariants,
  ids: readonly string[] = characterIds,
): string[] {
  const defs = pick(icons, ids);
  const rows = defs.map((d) => d.id);
  const sizes = CELL.map((c) => c.px);
  const refColumns: SheetColumn[] = referenceLibraries
    .map((l) => ({ label: l.label, cells: defs.map((d) => refs[`${l.id}/${d.id}`] ?? null) }))
    .filter((c) => c.cells.some(Boolean));
  const files: string[] = [];
  const write = (name: string, svg: string): void => {
    const file = join(outDir, name);
    writeFileSync(file, renderSheetPng(svg));
    files.push(file);
  };
  for (const ch of variants) {
    const sig = characterSignatures[ch];
    write(
      `character-${ch}.png`,
      sheetSvg({
        title: `Castalia character bake-off — ${ch}`,
        subtitle: `${signaturePasses[sig].description} Sizes ${sizes.join(' / ')} px, rendered 1:1.`,
        rows,
        sizes,
        columns: [
          { label: `${ch} · UI`, cells: defs.map((d) => compileTarget(d, 'ui', sig).svg) },
          { label: `${ch} · Display`, cells: defs.map((d) => compileTarget(d, 'display', sig).svg) },
          ...refColumns,
        ],
      }),
    );
  }
  write(
    'character-all.png',
    sheetSvg({
      title: 'Castalia character bake-off — all candidates, UI outline',
      subtitle: `${variants.join(' · ')} at ${sizes.join(' / ')} px, rendered 1:1`,
      rows,
      sizes,
      columns: variants.map((ch) => ({ label: ch, cells: defs.map((d) => compileTarget(d, 'ui', characterSignatures[ch]).svg) })),
    }),
  );
  return files;
}

/**
 * Write `index.html` and the PNG sheets into `outDir`. Reference SVGs come from `refsDir` (the
 * signature bake-off's cache by default), fetched once if missing.
 */
export async function characterBakeoff(
  icons: readonly LoadedIcon[],
  outDir: string,
  refsDir: string = join(outDir, 'refs'),
): Promise<{ html: string; pngs: string[] }> {
  mkdirSync(outDir, { recursive: true });
  const refs = await fetchReferences(refsDir);
  const html = join(outDir, 'index.html');
  writeFileSync(html, characterHtml(icons, refs));
  return { html, pngs: characterSheets(icons, refs, outDir) };
}

const CSS = `
:root{color-scheme:light;--bg:#fafafa;--fg:#161616;--muted:#6e6e6e;--line:#e2e2e2;--card:#fff;--tile-l:#fff;--tile-d:#141414;--ink-l:#141414;--ink-d:#f0f0f0;--ref:#f3f3f3}
@media (prefers-color-scheme:dark){:root{color-scheme:dark;--bg:#111;--fg:#ececec;--muted:#9a9a9a;--line:#2a2a2a;--card:#181818;--ref:#1c1c1c}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--fg);font:14px/1.45 system-ui,-apple-system,"Segoe UI",sans-serif}
header{padding:16px 16px 0;max-width:1480px;margin:0 auto}
header h1{font-size:18px;margin:0}header p{margin:4px 0 0}
main{max-width:1480px;margin:0 auto;padding:8px 16px 48px}
h2{font-size:16px;margin:28px 0 6px}
.muted{color:var(--muted)}
code{font-size:13px}
.notes{margin:12px 0 0;padding-left:18px}.notes li{margin:2px 0}
.scroll{overflow-x:auto}
table{border-collapse:collapse}
th,td{padding:8px 10px;text-align:left;vertical-align:middle;white-space:nowrap}
thead th{font-weight:600;font-size:12px;position:sticky;top:0;background:var(--bg)}
thead th.ref{color:var(--muted);font-weight:500}
tbody th{font-weight:500;font-size:13px;border-bottom:1px solid var(--line)}
.ic{display:block;flex:none}
.sizes{display:flex;align-items:flex-end;gap:10px}
.strip{display:flex;align-items:center;gap:14px}
.side tr.light td{background:var(--tile-l);color:var(--ink-l)}
.side tr.dark td{background:var(--tile-d);color:var(--ink-d);border-bottom:6px solid var(--bg)}
.side tr.light td.ref{background:color-mix(in srgb,var(--tile-l) 94%,#888)}
.side tr.dark td.ref{background:color-mix(in srgb,var(--tile-d) 92%,#888)}
.side td.ref:first-of-type,.side th.ref:first-of-type{border-left:3px solid var(--bg)}
td.light{background:var(--tile-l);color:var(--ink-l)}td.dark{background:var(--tile-d);color:var(--ink-d)}
.family tr th{border-bottom:1px solid var(--line)}
.family tr.ref th{color:var(--muted);font-weight:400}
footer{margin-top:40px;font-size:12px;color:var(--muted)}
`;
