import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './harness.mjs';

const {
  BH_THEMES,
  BH_DISPLAY_FONTS,
  BH_BODY_FONTS,
  BH_MOTIFS,
  BH_UI_STYLES,
  BH_VIBE_PRESETS,
  BH_DASHBOARD_BLOCKS,
  BH_PAGE_LAYOUT_DEFAULT,
  BH_APPEARANCE_DEFAULT,
  bhSanitizeSvgIcon,
  bhPageLayoutNormalize,
  bhDashboardZones,
  bhMoveBlock,
  bhSetBlockZone,
  bhAppearanceNormalize,
  bhResolveTheme,
  bhGoogleFontsHref,
  bhMergeNavItems,
} = load(['appearance']);

test('normalize falls back cleanly on missing or invalid values', () => {
  assert.deepEqual(bhAppearanceNormalize(null), BH_APPEARANCE_DEFAULT);
  assert.deepEqual(
    bhAppearanceNormalize({
      themeMode: 'nope',
      lightTheme: 'notturno',
      darkTheme: 'mattinata',
      displayFont: 'comic-sans',
      bodyFont: 'papyrus',
      accent: 'red',
      fontScale: 'huge',
      iconStroke: 99,
      motif: 'invalid',
      uiStyle: 'invalid',
      customIcons: [{ id: 'bad id!', src: 'javascript:alert(1)' }],
      navCustom: { projects: { label: '  ', icon: 'bad icon!' } },
    }),
    BH_APPEARANCE_DEFAULT,
  );
});

test('normalize preserves valid themes, motif, uiStyle, customIcons, and custom: nav icons', () => {
  const svgUrl = bhSanitizeSvgIcon('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 2L14 10L22 12L14 14L12 22L10 14L2 12L10 10Z"/></svg>');
  assert.ok(svgUrl.startsWith('data:image/svg+xml;charset=utf-8,'));
  const out = bhAppearanceNormalize({
    themeMode: 'grafite',
    lightTheme: 'atelier',
    darkTheme: 'abismo',
    displayFont: 'fraunces',
    bodyFont: 'inter',
    accent: '#2B4C7E',
    fontScale: 'lg',
    iconStroke: 1.65,
    motif: 'estrelas',
    uiStyle: 'celestial',
    customIcons: [{ id: 'star_1', name: 'Brilho', src: svgUrl, mono: true }],
    navCustom: {
      sync: { label: '  Ajustes  ', icon: 'custom:star_1' },
      projects: { label: 'Trabalhos' },
    },
  });
  assert.equal(out.themeMode, 'grafite');
  assert.equal(out.motif, 'estrelas');
  assert.equal(out.uiStyle, 'celestial');
  assert.equal(out.showStave, true);
  assert.equal(out.customIcons.length, 1);
  assert.equal(out.customIcons[0].id, 'star_1');
  assert.deepEqual(out.navCustom, {
    sync: { label: 'Ajustes', icon: 'custom:star_1' },
    projects: { label: 'Trabalhos' },
  });
});

test('legacy showStave: false migrates cleanly to motif: nenhum', () => {
  const out = bhAppearanceNormalize({ showStave: false });
  assert.equal(out.motif, 'nenhum');
  assert.equal(out.showStave, false);
});

test('sanitizeSvgIcon strips scripts, event handlers, and javascript URIs', () => {
  const dirty = '<svg viewBox="0 0 10 10" onclick="alert(1)"><script>evil()</script><a href="javascript:alert(2)"><circle cx="5" cy="5" r="4"/></a></svg>';
  const cleaned = decodeURIComponent(bhSanitizeSvgIcon(dirty).replace('data:image/svg+xml;charset=utf-8,', ''));
  assert.ok(!cleaned.includes('<script'));
  assert.ok(!cleaned.includes('onclick'));
  assert.ok(!cleaned.includes('javascript:'));
  assert.ok(cleaned.includes('<circle'));
  assert.equal(bhSanitizeSvgIcon('not an svg'), '');
});

test('vibe presets all normalize cleanly with valid themes, motifs, and styles', () => {
  assert.ok(BH_VIBE_PRESETS.length >= 4);
  assert.ok(BH_MOTIFS.some(m => m.id === 'estrelas'));
  assert.ok(BH_UI_STYLES.some(u => u.id === 'celestial'));
  for (const p of BH_VIBE_PRESETS) {
    const n = bhAppearanceNormalize(p.patch);
    assert.equal(n.motif, p.patch.motif);
    assert.equal(n.uiStyle, p.patch.uiStyle);
  }
});

test('resolveTheme handles manual themes and automatico day/night boundaries', () => {
  assert.deepEqual(bhResolveTheme({ themeMode: 'grafite' }, 12), { id: 'grafite', scheme: 'dark' });
  assert.deepEqual(bhResolveTheme({ themeMode: 'botanica' }, 22), { id: 'botanica', scheme: 'light' });
  const auto = { themeMode: 'automatico', lightTheme: 'atelier', darkTheme: 'abismo' };
  assert.deepEqual(bhResolveTheme(auto, 7), { id: 'abismo', scheme: 'dark' });
  assert.deepEqual(bhResolveTheme(auto, 8), { id: 'atelier', scheme: 'light' });
  assert.deepEqual(bhResolveTheme(auto, 17), { id: 'atelier', scheme: 'light' });
  assert.deepEqual(bhResolveTheme(auto, 18), { id: 'abismo', scheme: 'dark' });
  assert.equal(BH_THEMES.length, 8);
});

test('googleFontsHref returns empty for defaults and deduplicates shared fonts', () => {
  assert.equal(bhGoogleFontsHref(BH_APPEARANCE_DEFAULT), '');
  const single = bhGoogleFontsHref({ displayFont: 'inter', bodyFont: 'inter' });
  assert.equal((single.match(/family=Inter/g) || []).length, 1);
  const both = bhGoogleFontsHref({ displayFont: 'playfair', bodyFont: 'dmsans' });
  assert.ok(both.includes('family=Playfair+Display'));
  assert.ok(both.includes('family=DM+Sans'));
  assert.ok(BH_DISPLAY_FONTS.length >= 6);
  assert.ok(BH_BODY_FONTS.length >= 6);
});

test('mergeNavItems applies custom label and icon without mutating defaults', () => {
  const base = [
    { id: 'projects', icon: 'folder-open', label: 'Projetos' },
    { id: 'sync', icon: 'settings', label: 'Configurações' },
  ];
  const merged = bhMergeNavItems(base, {
    projects: { label: 'Jobs', icon: 'custom:star_1' },
    sync: { label: 'Ajustes' },
  });
  assert.deepEqual(merged, [
    { id: 'projects', icon: 'custom:star_1', label: 'Jobs' },
    { id: 'sync', icon: 'settings', label: 'Ajustes' },
  ]);
  assert.equal(base[0].label, 'Projetos');
});

test('pageLayoutNormalize preserves valid settings and protects locked sidebar pages', () => {
  const out = bhPageLayoutNormalize({
    sidebar: { hidden: ['dashboard', 'sync', 'social', 'social'], showSearch: false },
    dashboard: {
      maxWidth: '1200',
      split: '60-40',
      greetingName: '  Lucca  ',
      blocks: [
        { id: 'pomodoro', zone: 'left', visible: true },
        { id: 'unknown', zone: 'left', visible: true },
      ],
    },
    projects: { columns: '4', showReceivable: false, timelinePosition: 'bottom' },
  });
  assert.deepEqual(out.sidebar.hidden, ['social']);
  assert.equal(out.sidebar.showSearch, false);
  assert.equal(out.dashboard.maxWidth, '1200');
  assert.equal(out.dashboard.split, '60-40');
  assert.equal(out.dashboard.greetingName, 'Lucca');
  assert.equal(out.dashboard.blocks.length, BH_DASHBOARD_BLOCKS.length);
  assert.equal(out.dashboard.blocks[0].id, 'pomodoro');
  assert.equal(out.dashboard.blocks[0].zone, 'left');
  assert.equal(out.projects.columns, '4');
  assert.equal(out.projects.showReceivable, false);
  assert.equal(out.projects.timelinePosition, 'bottom');
});

test('dashboardZones collapses to single full-width column when one side is empty', () => {
  const both = bhDashboardZones(BH_PAGE_LAYOUT_DEFAULT.dashboard.blocks, '60-40');
  assert.equal(both.gridColumns, '1.35fr 1fr');
  const onlyLeft = BH_PAGE_LAYOUT_DEFAULT.dashboard.blocks.map(b =>
    b.zone === 'right' ? { ...b, visible: false } : b,
  );
  const z = bhDashboardZones(onlyLeft, '60-40');
  assert.equal(z.hasLeft, true);
  assert.equal(z.hasRight, false);
  assert.equal(z.gridColumns, '1fr');
});

test('moveBlock and setBlockZone reorder within zone and reassign zones without mutating', () => {
  const base = BH_PAGE_LAYOUT_DEFAULT.dashboard.blocks;
  const moved = bhMoveBlock(base, 'notes', -1);
  const leftIds = moved.filter(b => b.zone === 'left').map(b => b.id);
  assert.deepEqual(leftIds, ['notes', 'projects']);
  assert.deepEqual(base.filter(b => b.zone === 'left').map(b => b.id), ['projects', 'notes']);

  const rezoned = bhSetBlockZone(moved, 'pomodoro', 'left');
  assert.equal(rezoned.find(b => b.id === 'pomodoro').zone, 'left');
  assert.equal(moved.find(b => b.id === 'pomodoro').zone, 'right');
});
