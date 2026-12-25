import { test } from 'node:test';
import assert from 'node:assert/strict';
import { load } from './harness.mjs';

const {
  BH_THEMES,
  BH_DISPLAY_FONTS,
  BH_BODY_FONTS,
  BH_APPEARANCE_DEFAULT,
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
      navCustom: { projects: { label: '  ', icon: 'bad icon!' } },
    }),
    BH_APPEARANCE_DEFAULT,
  );
});

test('normalize preserves valid themes, fonts, accent, stroke, stave, and navCustom', () => {
  const out = bhAppearanceNormalize({
    themeMode: 'grafite',
    lightTheme: 'atelier',
    darkTheme: 'abismo',
    displayFont: 'fraunces',
    bodyFont: 'inter',
    accent: '#2B4C7E',
    fontScale: 'lg',
    iconStroke: 1.65,
    showStave: false,
    navCustom: {
      sync: { label: '  Ajustes  ', icon: 'sliders-horizontal' },
      projects: { label: 'Trabalhos' },
    },
  });
  assert.equal(out.themeMode, 'grafite');
  assert.equal(out.lightTheme, 'atelier');
  assert.equal(out.darkTheme, 'abismo');
  assert.equal(out.displayFont, 'fraunces');
  assert.equal(out.bodyFont, 'inter');
  assert.equal(out.accent, '#2B4C7E');
  assert.equal(out.fontScale, 'lg');
  assert.equal(out.iconStroke, 1.65);
  assert.equal(out.showStave, false);
  assert.deepEqual(out.navCustom, {
    sync: { label: 'Ajustes', icon: 'sliders-horizontal' },
    projects: { label: 'Trabalhos' },
  });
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
    projects: { label: 'Jobs', icon: 'briefcase' },
    sync: { label: 'Ajustes' },
  });
  assert.deepEqual(merged, [
    { id: 'projects', icon: 'briefcase', label: 'Jobs' },
    { id: 'sync', icon: 'settings', label: 'Ajustes' },
  ]);
  assert.equal(base[0].label, 'Projetos');
});
