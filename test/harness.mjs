// Loads the pure-logic regions of index.html for unit tests.
//
// index.html stays a single file with no build step. Pure blocks are wrapped in
//   // @bh-test-begin <name>   ...   // @bh-test-end <name>
// comments. Every line outside those regions is blanked (line numbers are kept,
// so stack traces point at the real index.html lines) and the rest is compiled
// with vm.compileFunction in THIS realm, which mirrors how the app runs the
// Babel output inside `new Function`. A region must stay free of JSX.
// Forced: with TZ=UTC the local-date tests could not tell localDateISO from toISOString.
process.env.TZ = 'America/Sao_Paulo';

import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');

const BEGIN = /^\s*\/\/ @bh-test-begin (\S+)\s*$/;
const END = /^\s*\/\/ @bh-test-end (\S+)\s*$/;

export const EXPECTED = {
  date: ['localDateISO', 'bhNewId', 'bhIdTime'],
  stable: ['bhCanonicalState', 'bhStableStringify'],
  sync: ['bhSyncAck', '_bhSyncBases', 'bhEqual', 'bhMergeSync', 'bhSyncRankPoints', 'bhSyncPlan', 'bhSplitState', 'bhUtf8Bytes'],
  entity: ['bhEntityPack', 'bhEntityUnpack', 'bhNestDepth'],
  automigrate: ['BH_AUTO_MIGRATE', 'bhAutoMigrateDecision'],
  agenda: ['bhAgendaAutoCode', 'bhAgendaSnapshot', 'bhAgendaRecent', 'bhAgendaSig', 'bhAgendaPost', 'BH_AGENDA_URL'],
  safehref: ['safeHref'],
  rank: ['RANK_MAX', 'rankDefault', 'rankReconcileDecay', 'rankVoidFutureDecay', 'pomoRankMaintain', 'pomoMoveTaskSessions', 'pomoMergeProgress', 'pomoNormalize', 'rankSeasonOrdinal', 'rankPosition', 'rankDecayForSeconds', 'rankSeasonForDate', 'rankNormalize', 'bhMergeFocusDays', 'pomoRetargetSession', 'pomoSessionParts', 'pomoRetargetPlan', 'pomoApplyRetargets', 'pomoSeedCycle', 'pomoCreditParts', 'pomoRefilePosts', 'pomoBlankRows', 'pomoUnallocatedSeconds', 'pomoRedistributePlan', 'pomoRedistributeApply', 'pomoRepairAvailable', 'pomoRepairApply', 'pomoRepairWorkAvailable', 'pomoRepairMsRows', 'pomoRepairBRows'],
  dup: ['bhDuplicateProject'],
  notessec: ['bhNotesSectionOptions', 'bhNotesSectionItems'],
  notecreate: ['bhNoteCreateAt'],
  sesstitle: ['bhSessionPostTitle', 'bhPlaceInSection'],
  gallinks: ['DEFAULT_GALLERY_FOLDERS', 'normalizeGallerySections', 'galleryManualLayout', 'bhProjectGalleryScope', 'bhLinkedPostCount', 'bhProjectScopePostIds', 'bhProjectPostPaid', 'bhProjectUnpaidShare', 'bhProjectPostValue', 'bhProjectSetPostValues', 'bhProjectTogglePaid', 'bhProjectSetAllPaid', 'pomoLinkedExtra', 'pomoSectionSeconds', 'pomoSectionProjectSeconds'],
  postmerge: ['bhStripPostDate', 'bhMergePosts'],
  projtotal: ['bhProjectTotal', 'bhProjectAnimatics', 'bhProjectBudget'],
  imgclip: ['bhImgClipSrcOk', 'bhImgClipGet', 'bhImgClipSubscribe', 'bhImgClipHas', 'bhImgClipToggle', 'bhImgClipClear'],
  tasklinks: ['bhTaskMoveBundle', 'bhTaskMoveAdd', 'bhTaskMoveRemove', 'bhHtmlMediaSrcs', 'bhUniqStrings', 'bhNoteMedia', 'bhTextToHTML', 'bhTaskPostLinks', 'bhLinkedPostView', 'bhIsChildTask', 'bhGroupByParent', 'bhNormalizeTaskTree', 'bhTaskBlock', 'bhMoveTaskGroup', 'bhNudgeTask', 'bhInsertChild', 'bhNestedLabel', 'bhPromoteSubTasks', 'bhLegacyPostImages', 'bhHtmlToText', 'bhPublishSessionNote', 'bhAppendImages', 'bhNoteImages', 'bhNotePostLinks', 'bhMaterializeNotes', 'bhRelinkNotes'],
  notepins: ['BH_PIN_MAX', 'bhPinCount', 'bhIsPinned', 'bhTogglePin', 'bhMovePin'],
  notesections: ['bhSectionGroups', 'bhSectionBlockOrder', 'bhMoveIntoSection', 'bhPlaceLoose'],
  notetask: ['bhNoteContainers', 'bhNoteProjects', 'bhNoteTaskMatches', 'bhNoteTasks', 'bhNewNoteTask'],
  preload: ['bhPreloadWindow', 'bhPreloadBudget', 'bhPreloadFit'],
  fbimg: ['bhIsFirebaseImage'],
  dispmach: ['_bhDispLookup', '_bhDispRun', '_makeDisplayBlob', 'bhDispMaybeEnqueue', '_bhDisp', '_bhDispUrls'],
  holds: ['bhHoldMask', 'bhFrameDiff', 'BH_HOLD_PRESETS', 'bhGroupHolds', 'bhHoldPick', 'bhNaturalCompare'],
  upfb: ['uploadToFirebaseStorage'],
  upsingle: ['_uploadSingle'],
  upmany: ['uploadImages', 'BH_UPLOAD_PARALLEL'],
  imgur: ['BH_IMGUR_RE', 'bhCollectImgur'],
  preloadall: ['bhPreloadAllPosts', 'bhPreloadList', 'bhImageIsLocal', 'bhImageHdSettled'],
  disp: ['bhDispName', 'bhDispPlan', 'bhDispAccept', 'bhIsAnimated', 'bhDispCacheState'],
  narrative: ['BH_NARRATIVE_STAGES', 'BH_NARRATIVE_TEMPLATES', 'bhNarrativeTemplate', 'bhNarrativeNormalize', 'bhNarrativeSetField', 'bhNarrativeSetTemplate', 'bhNarrativeSetBeat', 'bhNarrativeSetPlot', 'BH_NARRATIVE_VIZ', 'BH_NARRATIVE_ABOUT', 'bhNarrativeLayout', 'BH_STORY_PLOTS', 'bhStoryPlot', 'bhNarrativeCopyOutline', 'bhNarrativeBoardAdd', 'bhNarrativeBoardEdit', 'bhNarrativeBoardMove', 'bhNarrativeBoardRemove', 'bhNarrativeFilled', 'bhNarrativeProgress'],
  navlayout: ['BH_NAV_DEFAULT', 'bhNavLayout', 'bhNavMove'],
  appearance: ['BH_THEMES', 'BH_THEME_MAP', 'BH_DISPLAY_FONTS', 'BH_BODY_FONTS', 'BH_ICON_CHOICES', 'BH_MOTIFS', 'BH_UI_STYLES', 'BH_CUSTOM_MOTIF_SLOTS', 'BH_CUSTOM_MOTIF_DEFAULT', 'BH_DASHBOARD_BLOCKS', 'BH_PAGE_LAYOUT_DEFAULT', 'BH_APPEARANCE_DEFAULT', 'bhHexToRgb', 'bhMixHex', 'bhCustomThemeVars', 'bhSanitizeSvgIcon', 'bhPageLayoutNormalize', 'bhDashboardZones', 'bhMoveBlock', 'bhSetBlockZone', 'bhAppearanceNormalize', 'bhResolveTheme', 'bhGoogleFontsHref', 'bhMergeNavItems'],
  studies: ['BH_STUDY_KINDS', 'bhNewStudy', 'bhStudyMatches', 'bhStudyList', 'bhStudyTeam', 'bhStudyTeamSummary'],
  brdate: ['bhIsoToBR', 'bhBRToIso'],
  lsstate: ['BH_LS_PACKED', 'bhLsPack', 'bhLsIsPacked', 'bhLsUnpack'],
  sessgallery: ['BH_SESSIONS_TAB', 'BH_SESSION_PRESETS', 'BH_SESSIONS_PER_PAGE', 'BH_SESSION_MODES', 'bhIsSessionPost', 'bhSessionIdsOf', 'bhSessionDay', 'bhIsoShift', 'bhSessionRange', 'bhSessionRowMap', 'bhLocalDay', 'bhSessionTaskMap', 'bhSessionImageMap', 'bhFindSessionNote', 'bhSessionEntries', 'bhSessionFilter', 'bhMondayOf', 'bhDailyLabel', 'bhDailyGroups', 'bhDailyPage'],
  embed: ['bhEmbedCheck', 'bhEmbedParse', 'sanitizeHTML'],
};

export function parseRegions(source = html) {
  const open = new Map();
  const regions = new Map();
  source.split('\n').forEach((line, i) => {
    let m = BEGIN.exec(line);
    if (m) {
      if (open.has(m[1]) || regions.has(m[1])) throw new Error(`duplicate region ${m[1]} at line ${i + 1}`);
      open.set(m[1], i);
      return;
    }
    m = END.exec(line);
    if (m) {
      if (!open.has(m[1])) throw new Error(`end without begin: ${m[1]} at line ${i + 1}`);
      regions.set(m[1], [open.get(m[1]), i]);
      open.delete(m[1]);
    }
  });
  if (open.size) throw new Error('unterminated region(s): ' + [...open.keys()].join(', '));
  return regions;
}

// stubs: values for the globals the regions read from the browser.
export function load(names, { stubs = {}, document = undefined } = {}) {
  const regions = parseRegions();
  const keep = new Set();
  for (const n of names) {
    const r = regions.get(n);
    if (!r) throw new Error('unknown region ' + n);
    for (let i = r[0]; i <= r[1]; i++) keep.add(i);
  }
  const code = html.split('\n').map((l, i) => (keep.has(i) ? l : '')).join('\n');
  const exported = names.flatMap(n => EXPECTED[n] || []);
  const globals = {
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    navigator: { onLine: true },
    document,
    bhLog() {},
    SYNCED_UID_KEY: 'boardhub_synced_uid',
    ...stubs,
  };
  const keys = Object.keys(globals);
  const fn = vm.compileFunction(`${code}\nreturn {${exported.join(',')}};`, keys, { filename: join(root, 'index.html') });
  return fn(...keys.map(k => globals[k]));
}
