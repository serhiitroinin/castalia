// Pinned library versions and the metadata files we read from each.
// Only metadata / file listings are downloaded — never whole tarballs of icons.
export const LIBS = {
  lucide: { pkg: 'lucide-static', version: '1.78.0', label: 'Lucide' },
  tabler: { pkg: '@tabler/icons', version: '3.52.0', label: 'Tabler Icons' },
  phosphor: { pkg: '@phosphor-icons/core', version: '2.1.1', label: 'Phosphor' },
  heroicons: { pkg: 'heroicons', version: '2.2.0', label: 'Heroicons' },
  material: { pkg: '@material-symbols/svg-400', version: '0.49.0', label: 'Material Symbols' },
  iconoir: { pkg: 'iconoir', version: '7.12.2', label: 'Iconoir' },
  remix: { pkg: 'remixicon', version: '4.9.1', label: 'Remix Icon' },
  radix: { pkg: '@radix-ui/react-icons', version: '1.3.2', label: 'Radix Icons' },
  bootstrap: { pkg: 'bootstrap-icons', version: '1.13.2', label: 'Bootstrap Icons' },
  fluent: { pkg: '@fluentui/svg-icons', version: '1.1.347', label: 'Fluent UI System Icons' },
  hugeicons: { pkg: '@hugeicons/core-free-icons', version: '4.4.0', label: 'Hugeicons (free)' },
};

// Extra metadata sources (not npm-pinned where noted).
export const EXTRA = {
  lucideReact: { pkg: 'lucide-react', version: '1.78.0', path: 'dist/esm/lucide-react.mjs', note: 'export alias map (old names → current icon file)' },
  lucideCategories: { url: 'https://lucide.dev/api/categories', note: 'lucide.dev live API (not version-pinned); fetched once and cached' },
  materialMeta: { url: 'https://fonts.google.com/metadata/icons?key=material_symbols&incomplete=true', note: 'Google Fonts live metadata (not version-pinned); filtered to Material Symbols Outlined' },
  remixTags: { url: 'https://raw.githubusercontent.com/Remix-Design/RemixIcon/v4.9.1/tags.json', fallback: 'https://raw.githubusercontent.com/Remix-Design/RemixIcon/master/tags.json' },
  bootstrapDocs: { url: 'https://codeload.github.com/twbs/icons/tar.gz/refs/tags/v1.13.2', note: 'only docs/content/icons/*.md front-matter is extracted' },
};
