// Hand-maintained classification config: category, tier, solid, motion.
// Edit freely and re-run `node run.mjs build`.

// Library category -> Castalia category. BRAND marks brand icons (excluded from core).
export const LIB_CATEGORY = {
  lucide: {
    development: 'dev', text: 'text-editing', arrows: 'arrows', devices: 'devices', layout: 'layout', design: 'design',
    files: 'files', multimedia: 'media', social: 'communication', gaming: 'gaming', account: 'users', 'letters-digits': 'text-editing',
    navigation: 'maps', communication: 'communication', 'food-beverage': 'food', travel: 'maps', math: 'math', photography: 'media',
    home: 'home', finance: 'finance', time: 'time', security: 'security', connectivity: 'devices', transportation: 'transport',
    shapes: 'shapes', tools: 'tools', shopping: 'commerce', notifications: 'status', science: 'science', medical: 'health',
    charts: 'data-charts', weather: 'weather', emoji: 'emoji', cursors: 'design', buildings: 'buildings', accessibility: 'misc',
    education: 'education', mail: 'communication', nature: 'nature', logistics: 'commerce', animals: 'nature', sports: 'sports',
    sustainability: 'nature', people: 'users', ai: 'ai',
  },
  tabler: {
    System: 'actions', Devices: 'devices', Brand: 'BRAND', Design: 'design', Arrows: 'arrows', Map: 'maps', Document: 'files',
    'E-commerce': 'commerce', Letters: 'text-editing', Text: 'text-editing', Numbers: 'text-editing', Shapes: 'shapes', Media: 'media',
    Communication: 'communication', Buildings: 'buildings', Food: 'food', Vehicles: 'transport', Math: 'math', Health: 'health',
    Sport: 'sports', Currencies: 'finance', Development: 'dev', Database: 'dev', Weather: 'weather', Photography: 'media',
    Mood: 'emoji', Nature: 'nature', Games: 'gaming', Computers: 'devices', Laundry: 'home', Symbols: 'misc', Badges: 'status',
    'Version control': 'dev', Animals: 'nature', Electrical: 'devices', Gender: 'users', Gestures: 'users', Extensions: 'files',
    Zodiac: 'misc', Logic: 'dev',
  },
  phosphor: {
    system: 'actions', objects: 'misc', editor: 'text-editing', design: 'design', 'maps & travel': 'maps', commerce: 'commerce',
    office: 'files', communications: 'communication', media: 'media', arrows: 'arrows', 'technology & development': 'dev',
    finances: 'finance', 'health & wellness': 'health', people: 'users', brands: 'BRAND', nature: 'nature', games: 'gaming',
    weather: 'weather',
  },
  material: {
    Text: 'text-editing', 'UI actions': 'actions', Social: 'users', Images: 'media', Android: 'devices', Hardware: 'devices',
    Actions: 'actions', 'Audio&Video': 'media', Household: 'home', Business: 'commerce', Maps: 'maps', Communicate: 'communication',
    Transit: 'transport', Activities: 'misc', Home: 'home', Travel: 'maps', Privacy: 'security',
  },
  remix: {
    System: 'actions', Editor: 'text-editing', Logos: 'BRAND', Media: 'media', Document: 'files', Design: 'design', Business: 'commerce',
    Device: 'devices', Arrows: 'arrows', Finance: 'finance', Map: 'maps', 'User & Faces': 'users', Others: 'misc',
    Communication: 'communication', 'Health & Medical': 'health', Weather: 'weather', Development: 'dev', Buildings: 'buildings',
    'Game & Sports': 'gaming', Food: 'food',
  },
  bootstrap: {
    'Real world': 'misc', 'Files & Folders': 'files', Devices: 'devices', Communications: 'communication', Arrows: 'arrows',
    'UI & Keyboard': 'actions', Media: 'media', Shapes: 'shapes', Brand: 'BRAND', Weather: 'weather', Graphics: 'design',
    'Alerts & Status': 'status', Transportation: 'transport', 'Date & Time': 'time', People: 'users', Typography: 'text-editing',
    Commerce: 'commerce', Emoji: 'emoji', Badges: 'status', Layout: 'layout', Entertainment: 'media', Security: 'security',
    Tools: 'tools', Buildings: 'buildings', Geo: 'maps', Travel: 'maps', Apps: 'misc', Medical: 'health', Data: 'data-charts',
  },
};
// Generic buckets vote with less weight than specific ones.
export const WEAK_CATEGORIES = new Set(['actions', 'misc', 'design', 'devices']);
export const LIB_WEIGHT = { lucide: 3, tabler: 2, phosphor: 2, material: 1, remix: 1, bootstrap: 1 };

// First token (the object) -> category. Checked before the vote; first matching rule wins.
export const TOKEN_RULES = [
  ['arrows', /^(arrow|arrows|chevron|chevrons|caret|corner|move|undo|redo|rotate|refresh|repeat|iteration|forward|reply|redo|step|merge|split|switch)$/],
  ['data-charts', /^(chart|charts|trending|presentation|gauge|kanban|pie|activity|graph)$/],
  ['time', /^(clock|calendar|calendars|alarm|timer|hourglass|history|watch|stopwatch|sunrise|sunset)$/],
  ['weather', /^(cloud|clouds|sun|moon|snowflake|wind|tornado|umbrella|thermometer|rainbow|haze|cloudy|droplets|storm|sunrise|sunset|cloudrain|wave|waves)$/],
  ['ai', /^(sparkles|sparkle|bot|brain|wand|magic|ai|robot|cpu-ai|stars)$/],
  ['security', /^(lock|shield|key|keys|fingerprint|scan|password|vault|safe|bug-off)$/],
  ['navigation', /^(menu|home|dots|grip|sidebar|panel|external|log|maximize|minimize|expand|shrink|fullscreen|ellipsis|navigation-menu|tabs|command|compass|layout-dashboard|apps|link|anchor)$/],
  ['status', /^(alert|bell|info|help|ban|badge|loader|circle-dot|check|x|toggle|flag|bookmark|star|heart|thumbs|award|trophy|verified|octagon|siren)$/],
  ['text-editing', /^(bold|italic|underline|strikethrough|heading|type|text|align|indent|outdent|pilcrow|quote|list|baseline|subscript|superscript|letter|case|spell|whole|wrap|remove|highlighter|eraser|pencil|pen|signature|font)$/],
  ['layout', /^(layout|columns|rows|grid|table|panel|panels|layers|frame|square|split|kanban|app|gallery|section|container|dashboard|sidebar)$/],
  ['files', /^(file|files|folder|folders|archive|clipboard|copy|paperclip|save|notebook|book|books|sticky|scroll|receipt|newspaper|paste|inbox|package|sheet|notepad)$/],
  ['communication', /^(mail|message|messages|phone|send|at|megaphone|share|contact|voicemail|rss|podcast|reply|mails|mailbox|headset|languages|speech|messages)$/],
  ['media', /^(play|pause|stop|skip|rewind|fast|volume|mic|music|video|film|camera|image|images|headphones|radio|disc|cassette|speaker|tv|audio|podcast|record|clapperboard|aperture|webcam|youtube|shuffle|repeat|playlist)$/],
  ['users', /^(user|users|contact|person|smile|frown|meh|laugh|baby|hand|accessibility|id|venus|mars|people)$/],
  ['commerce', /^(cart|shopping|store|tag|tags|barcode|qr|truck|package|gift|percent|ticket|receipt|basket|coupon|handshake|warehouse)$/],
  ['finance', /^(dollar|euro|pound|yen|bitcoin|currency|wallet|banknote|coins|coin|credit|piggy|landmark|bank|money|circle-dollar|cash|receipt|chart-candlestick|indian|russian|swiss|japanese|philippine|saudi|turkish)$/],
  ['devices', /^(monitor|smartphone|tablet|laptop|keyboard|mouse|printer|cpu|hard|server|router|battery|plug|power|wifi|bluetooth|usb|cable|tv|watch|gamepad|joystick|headset|nfc|signal|cast|airplay|memory|microchip|monitor|projector|smartwatch|speaker|webcam|sim|hdmi|ethernet|radar)$/],
  ['dev', /^(code|terminal|git|bug|database|braces|brackets|binary|variable|function|regex|webhook|api|container|bot-code|component|blocks|puzzle|server-cog|workflow|square-code|file-code|cloud-cog|network|brackets|hash|cpu)$/],
  ['maps', /^(map|pin|navigation|locate|route|signpost|globe|earth|milestone|compass|plane|land|mountain|tent|flag|location|landmark|tree|caravan|footprints)$/],
  ['health', /^(heart-pulse|pill|stethoscope|syringe|hospital|ambulance|bandage|cross-medical|dna|microscope|thermometer|activity|bone|brain|ear|eye-medical|tooth|virus|test|vial|pills|first|accessibility|dumbbell|weight|scale|salad|apple)$/],
  ['shapes', /^(circle|triangle|hexagon|pentagon|octagon|diamond|star|shapes|cone|cylinder|cube|pyramid|sphere|spline|torus|rectangle|square|squircle|ellipse|dot|cuboid|blob|infinity)$/],
  ['actions', /^(plus|minus|trash|settings|search|filter|download|upload|pencil|edit|copy|scissors|zoom|refresh|sliders|sort|eye|power|log|share|bookmark|undo|redo|send|printer|save|external|backspace|delete|clipboard|link|unlink|crop|replace|import|export|reset)$/],
  ['transport', /^(car|bus|train|truck|bike|bicycle|plane|ship|sailboat|rocket|motorcycle|scooter|tram|cable|fuel|parking|traffic|tractor|forklift|helicopter|caravan|van)$/],
  ['food', /^(coffee|cup|utensils|pizza|apple|cake|cookie|beer|wine|martini|egg|fish|beef|ham|soup|salad|sandwich|croissant|donut|ice|candy|carrot|cherry|citrus|banana|grape|lollipop|milk|popcorn|chef|cooking|cutlery|glass|bottle|bread|burger|hamburger)$/],
  ['nature', /^(leaf|tree|trees|flower|sprout|plant|paw|bird|cat|dog|fish|bug-nature|rabbit|squirrel|snail|turtle|rat|shell|feather|clover|mountain|flame|droplet|seedling|cactus|palmtree|mushroom|shrimp|worm|egg|bone|turtle)$/],
  ['devices', /^(cast|monitor|tablet)$/],
];

// Explicit category overrides by id (wins over everything).
export const CATEGORY_OVERRIDE = {
  check: 'actions', x: 'actions', 'check-check': 'actions', heart: 'status', star: 'status', bookmark: 'actions',
  eye: 'actions', 'eye-off': 'actions', link: 'actions', 'link-off': 'actions', copy: 'actions', clipboard: 'actions',
  'circle-check': 'status', 'circle-x': 'status', 'circle-alert': 'status', 'triangle-alert': 'status', 'octagon-alert': 'status',
  'circle-help': 'status', info: 'status', help: 'status', loader: 'status', 'loader-circle': 'status',
  'circle-plus': 'actions', 'circle-minus': 'actions', 'square-check': 'actions', square: 'shapes', circle: 'shapes',
  'square-edit': 'actions', pencil: 'actions', flame: 'nature', droplet: 'weather', zap: 'weather', globe: 'maps',
  'qr-code': 'commerce', 'scan-qr-code': 'commerce', settings: 'actions', lightbulb: 'misc', rocket: 'misc', 'thumbs-up': 'status',
  'thumbs-down': 'status', send: 'communication', paperclip: 'files', save: 'actions', 'cross-medical': 'health',
  power: 'devices', 'log-in': 'navigation', 'log-out': 'navigation', 'external-link': 'navigation', crosshair: 'design',
  pipette: 'design', palette: 'design', brush: 'design', 'swatch-book': 'design', ban: 'status', 'circle-dot': 'status',
  calculator: 'finance',
  library: 'files', 'shield-settings': 'security', 'solar-panel': 'devices', 'swipe-up': 'users', 'swipe-down': 'users',
  'swipe-left': 'users', 'swipe-right': 'users', garage: 'buildings', factory: 'buildings', door: 'buildings', 'door-closed': 'buildings',
  'door-open': 'buildings', oven: 'home', microwave: 'home', refrigerator: 'home', 'washing-machine': 'home', slideshow: 'media',
  pi: 'math', 'cable-car': 'transport', caravan: 'transport', axe: 'tools', basketball: 'sports', football: 'sports', piano: 'media',
  sunglasses: 'misc', flashlight: 'tools', 'flashlight-off': 'tools', 'lightbulb-off': 'misc', opacity: 'design', shadow: 'design',
  'paint-roller': 'design', outlet: 'devices', wheelchair: 'health', 'wave-square': 'media', 'radio-button': 'status', podium: 'status',
  cursor: 'design', church: 'buildings', mosque: 'buildings', armchair: 'home', atom: 'science', flask: 'science',
  'test-tube': 'science', 'test-tube-diagonal': 'science', 'zap-off': 'weather', 'cloud-upload': 'actions', 'cloud-download': 'actions',
};
// Explicit tier overrides by id (the head-based rule misfires on these).
export const TIER_OVERRIDE = {
  'radio-button': 'lean', 'shield-settings': 'standard', 'circle-dollar': 'standard',
};
// Explicit solid overrides by id (true/false beats the score).
export const SOLID_OVERRIDE = {
  'swipe-up': false, 'swipe-down': false, 'swipe-left': false, 'swipe-right': false,
};

// Tier: lean = simplest strokes (arrows, plus/minus, shapes), rich = detailed real-world objects.
export const LEAN_HEADS = new Set(['arrow', 'arrows', 'chevron', 'chevrons', 'caret', 'plus', 'minus', 'x', 'check', 'menu', 'dots', 'grip',
  'circle', 'square', 'triangle', 'hexagon', 'pentagon', 'octagon', 'diamond', 'dot', 'equal', 'divide', 'slash', 'corner', 'move',
  'minimize', 'maximize', 'expand', 'shrink', 'align', 'bold', 'italic', 'underline', 'strikethrough', 'heading', 'type', 'list',
  'indent', 'outdent', 'hash', 'percent', 'at', 'infinity', 'sigma', 'pilcrow', 'quote', 'columns', 'rows', 'panel', 'layout',
  'separator', 'baseline', 'subscript', 'superscript', 'parentheses', 'braces', 'brackets', 'code', 'terminal', 'link', 'undo', 'redo',
  'rotate', 'refresh', 'repeat', 'ban', 'info', 'help', 'alert', 'loader', 'search', 'filter', 'sliders', 'toggle', 'external', 'log']);
export const RICH_HEADS = new Set(['car', 'bus', 'train', 'truck', 'plane', 'ship', 'sailboat', 'rocket', 'motorcycle', 'tractor', 'helicopter',
  'bicycle', 'camera', 'printer', 'laptop', 'monitor', 'gamepad', 'joystick', 'headphones', 'microscope', 'stethoscope', 'ambulance',
  'hospital', 'building', 'buildings', 'store', 'landmark', 'school', 'church', 'castle', 'factory', 'warehouse', 'tent', 'mountain',
  'tree', 'trees', 'flower', 'bird', 'cat', 'dog', 'fish', 'rabbit', 'squirrel', 'snail', 'turtle', 'paw', 'bug', 'pizza', 'cake',
  'cookie', 'croissant', 'sandwich', 'burger', 'coffee', 'wine', 'beer', 'martini', 'chef', 'cooking', 'piano', 'guitar', 'drum',
  'trophy', 'medal', 'crown', 'gem', 'gift', 'cassette', 'radio', 'tv', 'projector', 'router', 'server', 'satellite', 'telescope',
  'flask', 'atom', 'dna', 'brain', 'bot', 'keyboard', 'piggy', 'wallet', 'briefcase', 'backpack', 'luggage', 'shirt', 'glasses',
  'umbrella', 'anchor', 'compass', 'map', 'hourglass', 'alarm', 'watch', 'lamp', 'sofa', 'bed', 'bath', 'toilet', 'shower',
  'washing', 'refrigerator', 'microwave', 'oven', 'cooking', 'fuel', 'tractor', 'forklift', 'graduation', 'dumbbell', 'bike',
  'volleyball', 'football', 'basketball', 'baseball', 'tennis', 'golf', 'swords', 'sword', 'castle', 'ghost', 'skull']);

// Two-token prefixes that stay out of `rich` even though their head is in RICH_HEADS.
export const NOT_RICH_PREFIXES = new Set(['map-pin', 'radio-button']);

// Solid companions: icons whose filled form reads as "active/selected" (nav, toggles, status, favourites).
export const SOLID_HEADS = new Set(['home', 'user', 'users', 'settings', 'bell', 'heart', 'star', 'bookmark', 'mail', 'message', 'messages',
  'search', 'calendar', 'clock', 'folder', 'file', 'image', 'images', 'camera', 'video', 'mic', 'phone', 'play', 'pause', 'stop',
  'skip', 'rewind', 'fast', 'volume', 'music', 'headphones', 'eye', 'lock', 'unlock', 'shield', 'key', 'flag', 'tag', 'tags', 'cart',
  'shopping', 'store', 'gift', 'credit', 'wallet', 'banknote', 'map', 'pin', 'navigation', 'compass', 'globe', 'sun', 'moon', 'cloud',
  'zap', 'flame', 'droplet', 'lightbulb', 'thumbs', 'trophy', 'award', 'crown', 'gem', 'circle', 'square', 'triangle', 'hexagon',
  'octagon', 'diamond', 'info', 'help', 'alert', 'circle-check', 'trash', 'archive', 'inbox', 'send', 'smile', 'frown', 'sparkles',
  'bot', 'layout', 'grid', 'panel', 'monitor', 'smartphone', 'laptop', 'tablet', 'printer', 'battery', 'wifi', 'power', 'database',
  'server', 'terminal', 'code', 'file-text', 'book', 'notebook', 'clipboard', 'copy', 'pencil', 'filter', 'sliders', 'toggle', 'cube',
  'package', 'box', 'truck', 'car', 'plane', 'rocket', 'building', 'landmark', 'briefcase', 'graduation', 'pill', 'activity', 'paw',
  'leaf', 'umbrella', 'snowflake', 'puzzle', 'palette', 'brush', 'gamepad', 'film', 'tv', 'radio', 'bug', 'bot', 'brain', 'wand',
  'receipt', 'percent', 'ticket', 'badge', 'shield', 'headset', 'megaphone', 'speaker', 'pie', 'chart', 'layers', 'stack', 'cookie',
  'coffee', 'pizza', 'apple', 'hand', 'thermometer', 'ban', 'circle-dot', 'dot', 'bolt']);
export const SOLID_MODIFIERS_OK = new Set(['plus', 'minus', 'x', 'check', 'alert', 'off', 'lock', 'open', 'circle', 'square', 'ring', 'up',
  'down', 'left', 'right', 'forward', 'back', 'horizontal', 'vertical', 'pie', 'bar', 'text']);
// The status shapes are always solid: circle-check, circle-x, ... (shape + modifier)
export const SOLID_SHAPE_HEADS = new Set(['circle', 'square', 'triangle', 'octagon', 'shield', 'badge']);

// Motion.
export const MORPH_PAIRS = [
  ['play', 'pause'], ['eye', 'eye-off'], ['lock', 'lock-open'], ['volume', 'volume-off'], ['mic', 'mic-off'], ['video', 'video-off'],
  ['bell', 'bell-off'], ['menu', 'x'], ['plus', 'minus'], ['chevron-down', 'chevron-up'], ['sun', 'moon'], ['copy', 'copy-check'],
  ['wifi', 'wifi-off'], ['check', 'x'], ['heart', 'heart-off'], ['bookmark', 'bookmark-check'], ['star', 'star-off'], ['toggle-left', 'toggle-right'],
  ['maximize', 'minimize'], ['folder', 'folder-open'], ['mail', 'mail-open'], ['link', 'link-off'], ['cloud', 'cloud-off'],
  ['camera', 'camera-off'], ['bell', 'bell-ring'], ['chevrons-up-down', 'chevrons-down-up'], ['panel-left', 'panel-left-close'],
  ['square', 'square-check'], ['circle', 'circle-check'], ['zap', 'zap-off'], ['phone', 'phone-off'], ['message', 'message-off'],
  ['bluetooth', 'bluetooth-off'], ['monitor', 'monitor-off'], ['power', 'power-off'], ['user', 'user-check'], ['thumbs-up', 'thumbs-down'],
  ['repeat', 'repeat-one'], ['volume', 'volume-low'], ['battery', 'battery-charging'], ['sidebar', 'sidebar-close'],
];
export const MOTION_LOOP = ['loader', 'loader-circle', 'refresh', 'hourglass', 'activity', 'radio', 'radar', 'wifi', 'signal', 'disc',
  'fan', 'settings', 'cloud-sync', 'sync', 'rotate-cw', 'rotate-ccw', 'orbit', 'atom', 'audio-lines', 'audio-waveform', 'heart-pulse',
  'bell-ring', 'siren', 'satellite', 'dna', 'brain', 'sparkles', 'ellipsis', 'dots', 'timer', 'clock', 'alarm-clock'];
export const MOTION_HOVER = ['trash', 'send', 'download', 'upload', 'search', 'share', 'bell', 'heart', 'star', 'bookmark', 'copy',
  'pencil', 'square-edit', 'external-link', 'log-out', 'log-in', 'arrow-right', 'arrow-left', 'arrow-up', 'arrow-down', 'arrow-up-right',
  'chevron-right', 'chevron-left', 'home', 'mail', 'message', 'phone', 'paperclip', 'link', 'filter', 'sliders-horizontal', 'zoom-in',
  'zoom-out', 'rocket', 'plane', 'car', 'truck', 'gift', 'cart', 'shopping-bag', 'thumbs-up', 'smile', 'flame', 'zap', 'wand',
  'bot', 'lightbulb', 'printer', 'save', 'undo', 'redo', 'rotate-cw', 'cloud-upload', 'cloud-download', 'globe', 'compass',
  'map-pin', 'navigation', 'flag', 'trophy', 'award', 'key', 'fingerprint', 'scissors', 'brush', 'palette', 'pipette', 'camera',
  'music', 'headphones', 'gamepad', 'puzzle', 'layers', 'grip-vertical', 'move', 'expand', 'shrink', 'user-plus', 'users',
  'calendar', 'archive', 'inbox', 'package', 'terminal', 'code', 'git-branch', 'database', 'server', 'cpu', 'battery-charging',
  'plug', 'umbrella', 'droplet', 'wind', 'snowflake', 'cloud-rain', 'cloud-lightning', 'megaphone', 'hand', 'hand-wave', 'party-popper',
  'coffee', 'arrow-big-up', 'mouse-pointer-click', 'pointer', 'sparkle', 'qr-code', 'scan', 'paw-print', 'anchor'];
export const MOTION_REVEAL = ['check', 'circle-check', 'square-check', 'check-check', 'chart-line', 'chart-bar', 'chart-pie', 'chart-area',
  'trending-up', 'trending-down', 'signature', 'route', 'activity', 'shield-check', 'badge-check', 'list-checks', 'circle-x',
  'triangle-alert', 'circle-alert', 'info', 'circle-help', 'spline', 'waypoints', 'pen-tool', 'chart-spline', 'chart-column', 'gauge',
  'chart-no-axes-column', 'presentation', 'scan-line', 'file-check', 'mail-check', 'user-check', 'calendar-check', 'clipboard-check',
  'cloud-check', 'folder-check'];
