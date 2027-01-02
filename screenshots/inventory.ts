import type { AdvancedTarget, ControlPanelId, PanelId } from "../src/features/quick-panel/model/types";
import type { ButtonCustomizeSettings } from "../src/features/quick-panel/model/button-customize-settings";
import type { SnapSensitivity } from "../src/features/quick-panel/model/snap-sensitivity";

export type Flow = AdvancedTarget;
export const locales = ["en", "zh", "es"] as const;
export type Locale = (typeof locales)[number];
export const colorSchemes = ["light", "dark"] as const;
export type ColorScheme = (typeof colorSchemes)[number];
type Phase = "outer" | "panelSelection" | "controlSelection" | "buttonSelection" | "grid" | PanelId | "confirm";
export interface Scenario {
  id: string;
  flow: Flow | "shared";
  route: "/" | "/settings" | "/select-mode" | "/advanced-calibration" | "/customize" | "/update-dialog-preview";
  inventory: string;
  expect: string;
  phase?: Phase;
  interaction?: "match" | "adjust-match" | "restore" | "preview" | "keyboard" | "other" | "export" | "export-scroll" | "carousel" | "recalibrate" | "check-overlap";
  overlay?: "announcement" | "offer" | "disabled" | "updating" | "progress" | "error" | "success" | "storageError";
  saved?: boolean;
  target?: AdvancedTarget;
  seeds?: Record<string, string | boolean | number>;
  error?: string;
  empty?: boolean;
  controls?: ControlPanelId[];
  grid?: [number, number];
  snap?: SnapSensitivity;
  loading?: "import" | "preview" | "export";
  exportPhase?: "capturing" | "saving";
  exportFailureKind?: "capture" | "permissionDenied" | "galleryWrite" | "galleryPartialWrite";
  image?: "fit" | "positioned";
  contrast?: boolean;
  settings?: Partial<ButtonCustomizeSettings>;
  shape?: "single" | "single-only" | "corner-only" | "vertical" | "tall-only" | "long-labels" | "one" | "unavailable";
  journey?: "new" | "saved";
}

export const flows: Flow[] = ["controls", "buttons", "combined"];
export const controls: ControlPanelId[] = ["buttonBox", "brightness", "volume", "mediaPlayer"];
export const buttons = ["wifi", "bluetooth", "shazam", "quick-share", "mobile-data"];
export const inventory: Scenario[] = [];
const add = (scenario: Scenario) => inventory.push(scenario);

function shared(id: string, inventory: string, expect: string, options: Partial<Scenario> = {}) {
  add({id, inventory, expect, route: "/", flow: "shared", ...options});
}
shared("home", "S01", "landing.startCustomizing");
shared("settings", "S05", "settings.title", {route: "/settings"});
for (const [overlay, expect] of [
  ["announcement", "releaseAnnouncement.v2_0.gotIt"], ["offer", "playUpdate.update"],
  ["disabled", "playUpdate.notNow"], ["updating", "playUpdate.downloading"],
  ["progress", "playUpdate.downloadProgressLabel"], ["error", "playUpdate.retry"], ["success", "playUpdate.successTitle"],
] as const) shared("home-" + overlay, overlay === "announcement" ? "O01" : "O15", expect, {overlay});
shared("home-storage-error", "O16", "resetUpgrade.errorTitle", {overlay: "storageError"});
shared("update-preview", "S04", "playUpdate.previewPage", {route: "/update-dialog-preview"});
for (const target of flows) {
  for (const saved of [false, true]) {
    shared("target-" + target + (saved ? "-saved" : ""), saved ? "S03" : "S02", "mode." + target,
      {route: "/select-mode", target, saved});
  }
}
shared("target-loop", "S02", "mode.buttons", {route: "/select-mode", target: "combined", interaction: "carousel"});
shared("mode-help", "O02", "mode.helpTitle", {route: "/select-mode", target: "controls", saved: true, seeds: {isHelpOpen: true}});

for (const flow of flows) {
  const combined = flow === "combined";
  const hasButtons = combined || flow === "buttons";
  const hasControls = flow !== "buttons";
  const route = "/advanced-calibration";
  const scene = (name: string, inventory: string, expect: string, options: Partial<Scenario> = {}) =>
    add({id: flow + "-" + name, flow, route, inventory, expect, ...options});
  const outer = "A02";
  scene("import", "A01", "setup.importTitle");
  scene("import-busy", "loading", "setup.busy", {loading: "import"});
  scene("outer", outer, "calibration.reImport", {phase: "outer"});
  scene("reimport-busy", "loading", "setup.outerTitle", {phase: "outer", loading: "import"});
  scene("outer-help", "O03", "setup.tutorial", {phase: "outer", seeds: {isHelpOpen: true}});
  if (flow === "controls") {
    for (const error of ["unableToOpenImagePicker","imagePickerRestartRequired","unableToProcessImage"]) {
      scene("import-" + error, "error", "setup.failed", {error});
    }
    scene("reimport-error", "error", "errors.unableToProcessImage", {phase: "outer", error: "unableToProcessImage"});
  }
  if (hasControls) {
    const phase = combined ? "controlSelection" : "panelSelection";
    scene("controls", "A03", "setup.controlsSection", {phase});
    scene("controls-some", "A03", "setup.controlsSection", {phase, controls: controls.slice(0,3)});
    scene("controls-empty", "A03", "errors.selectControl", {phase, controls: []});
    scene("controls-preview", "O09", "setup.closePeek", {phase, interaction: "preview", controls: controls.slice(0,3)});
  }
  if (hasButtons) {
    const phase = combined ? "buttonSelection" : "panelSelection";
    const error = combined ? "selectCombinedButton" : "selectAdvancedButton";
    scene("buttons", "A04", "advancedCalibration.buttonSearchPlaceholder", {phase});
    scene("buttons-empty", "A04", "advancedCalibration.noButtonsSelected", {phase, empty: true});
    scene("buttons-error", "A04", "errors." + error, {phase, empty: true, error});
    scene("buttons-preview", "O09", "setup.closePeek", {phase, interaction: "preview"});
    scene("buttons-search", "A04", "@wifi", {phase, seeds: {query: "Wi"}});
    scene("buttons-keyboard", "keyboard", "@query", {phase, seeds: {query: "Wi"}, interaction: "keyboard"});
    scene("buttons-custom", "A04", "@custom", {phase, seeds: {query: "Aurora"}});
    scene("buttons-duplicate", "A04", "@duplicate", {phase, seeds: {query: "Shazam"}});
    for (const other of [false,true]) scene("icon-" + (other ? "other" : "preset"), "O10",
      other ? "advancedCalibration.customIconOtherTab" : "advancedCalibration.customIconPresetTab",
      {phase, seeds: {query: "Aurora", pendingCustomLabel: "Aurora"}, interaction: other ? "other" : undefined});
  }
  scene("grid", "A05", "setup.gridTitle", {phase: "grid", grid: [4, 8]});
  scene("grid-1-1", "A05", "setup.gridTitle", {phase: "grid", grid: [1, 1]});
  scene("grid-1-8", "A05", "setup.gridTitle", {phase: "grid", grid: [1, 8]});
  scene("grid-8-1", "A05", "setup.gridTitle", {phase: "grid", grid: [8, 1]});
  scene("grid-8-8", "A05", "setup.gridTitle", {phase: "grid", grid: [8, 8]});
  scene("grid-help", "O04", "advancedCalibration.gridSheetTitle", {phase: "grid", grid: [4, 8], seeds: {isGridHelpOpen: true}});
  scene("leave", "O11", "advancedCalibration.leaveTitle", {phase: hasControls ? "brightness" : "button-2", seeds: {isLeaveDialogOpen: true}});
  if (hasControls) controls.forEach((phase, i) => scene("adjust-" + phase, "A0" + (6+i), "panels." + phase, {phase}));
  if (hasButtons) buttons.forEach((label, i) => scene("adjust-" + label, "A10", "@button", {phase: `button-${i+1}`}));
  const first = hasControls ? "buttonBox" : "button-1";
  for (const snap of ["low","strong"] as const) scene("snap-" + snap, "panel", "advancedCalibration.snapStrengthTitle", {phase: first, snap});
  scene("gesture-pending", "disabled", "advancedCalibration.snapStrengthTitle", {phase: first, seeds: {isPanelGesturePending: true}});
  for (const phase of [hasControls && "buttonBox", hasButtons && "button-1"] as const) {
    if (phase) scene("align-help-" + phase, "O05", "advancedCalibration.panelHelpTitle", {phase, seeds: {isHelpOpen: true}});
  }
  scene("review", "A11", "common.confirm", {phase: "confirm"});
  scene("review-help", "O06", "advancedCalibration.reviewHelpTitle", {phase: "confirm", seeds: {isHelpOpen: true}});
  const error = combined ? "invalidCombinedPanels" : "invalidAdvancedPanels";
  scene("bounds-error", "error", "@fix", {phase: "confirm", error});
  if (combined) scene("wifi-default", "A10", "@button", {phase: "button-1"});
  scene("overlap", "error", "advancedCalibration.overlapPill",
    {phase: hasButtons ? "button-2" : "brightness", interaction: "check-overlap", error: combined ? "combinedPanelOverlap" : error});
  scene("import-failed", "error", "setup.failed", {error: "unableToProcessImage"});
  scene("outer-unconfirmed", "error", "errors.confirmOuterFirst", {phase: "outer", error: "confirmOuterFirst"});
  const customize = (name: string, inventory: string, expect: string, options: Partial<Scenario> = {}) =>
    scene(name, inventory, expect, {route: "/customize", image: "positioned", ...options});
  customize("background", "C01", "customize.pickerTitle", {image: undefined});
  customize("recalibrate", "C01", "setup.importTitle", {image: undefined, interaction: "recalibrate"});
  customize("preparing", "loading", "customize.preparingPhoto", {image: undefined, loading: "import"});
  customize("preview-busy", "loading", "customize.preparingPreview", {loading: "preview", seeds: {holdPreview: true}});
  customize("fit", "C02", "customize.resetPosition", {image: "fit"});
  customize("positioned", hasButtons ? "C03" : "C02", "customize.exportPngs");
  customize("placement-help", "O07", "customize.imagePlacementHelpTitle", {seeds:{isHelpOpen:true}});
  customize("contrast", "C02", "customize.exportPngs", {contrast: true});
  customize("replacement-failed", "error", "customize.replacementFailed", {error: "unableToProcessImage"});
  customize("replacing", "loading", "customize.replacingPhoto", {loading: "import"});
  customize("exporting", "loading", "export.creatingImages", {loading: "export", exportPhase: "capturing"});
  customize("exporting-saving", "loading", "export.creatingImages", {loading: "export", exportPhase: "saving"});
  customize("export-capture-failed", "error", "export.captureFailedTitle", {error: "exportSurfaceMissing", exportFailureKind: "capture"});
  customize("export-gallery-failed", "error", "export.galleryFailedTitle", {error: "unableToExport", exportFailureKind: "galleryPartialWrite"});
  if (flow === "controls") {
    for (const error of ["unableToOpenImagePicker","imagePickerRestartRequired","unableToProcessImage"]) {
      customize("background-" + error, "error", "errors." + error, {image: undefined, error});
    }
    customize("export-permission-denied", "error", "export.permissionDeniedTitle", {error: "mediaLibraryPermission", exportFailureKind: "permissionDenied"});
    customize("export-gallery-write-failed", "error", "export.galleryFailedTitle", {error: "unableToExport", exportFailureKind: "galleryWrite"});
  }
  if (flow === "combined") {
    customize("export-permission-denied", "error", "export.permissionDeniedTitle", {error: "mediaLibraryPermission", exportFailureKind: "permissionDenied"});
  }
  if (hasButtons) {
    customize("identifiers", "C04", "customize.buttonIdentifierContentTitle", {seeds:{identifiers:true}});
    for (const mode of ["icon","none"] as const) {
      customize("image-" + mode, "C03", "customize.exportPngs",
        {settings: {buttonIdentifierContentMode: mode}});
      customize("identifier-" + mode, "C04", "customize.buttonIdentifierContentTitle",
        {seeds:{identifiers:true}, settings: {buttonIdentifierContentMode: mode}});
    }
    customize("horizontal", "C05", "customize.horizontalIdentifierPosition",
      {seeds:{identifiers:true, isPositionSheetOpen:true},settings:{buttonIdentifierArrangement:"together",horizontalIdentifierPosition:12}});
    customize("position-apart", "C05", "customize.positionSidePadding",
      {seeds:{identifiers:true, isPositionSheetOpen:true},settings:{buttonIdentifierArrangement:"apart",horizontalIdentifierPadding:35}});
    customize("position-apart-min", "C05", "customize.positionSidePadding",
      {seeds:{identifiers:true, isPositionSheetOpen:true},settings:{buttonIdentifierArrangement:"apart",horizontalIdentifierPadding:0}});
    customize("position-apart-max", "C05", "customize.positionSidePadding",
      {seeds:{identifiers:true, isPositionSheetOpen:true},settings:{buttonIdentifierArrangement:"apart",horizontalIdentifierPadding:94}});
    customize("position-apart-long", "C05", "customize.positionSidePadding",
      {shape:"long-labels",seeds:{identifiers:true, isPositionSheetOpen:true},settings:{buttonIdentifierArrangement:"apart",horizontalIdentifierPadding:100}});
    customize("position-apart-long-default", "C05", "customize.positionSidePadding",
      {shape:"long-labels",seeds:{identifiers:true, isPositionSheetOpen:true},settings:{buttonIdentifierArrangement:"apart",horizontalIdentifierPadding:35}});
    customize("position-both-apart", "C05", "customize.positionSidePadding",
      {shape:"vertical",seeds:{identifiers:true, isPositionSheetOpen:true},settings:{buttonIdentifierArrangement:"apart",horizontalIdentifierPadding:35,verticalIdentifierPosition:65}});
    customize("position-both-together", "C05", "customize.horizontalIdentifierPosition",
      {shape:"vertical",seeds:{identifiers:true, isPositionSheetOpen:true},settings:{buttonIdentifierArrangement:"together",horizontalIdentifierPosition:30,verticalIdentifierPosition:25}});
    customize("position-both-icon", "C05", "customize.horizontalIdentifierPosition",
      {shape:"vertical",seeds:{identifiers:true, isPositionSheetOpen:true},settings:{buttonIdentifierContentMode:"icon",buttonIdentifierArrangement:"apart",horizontalIdentifierPosition:28,verticalIdentifierPosition:65}});
    customize("vertical", "C06", "customize.verticalIdentifierPosition",
      {shape:"tall-only",seeds:{identifiers:true, isPositionSheetOpen:true},settings:{verticalIdentifierPosition:30}});
    customize("single", "C04", "customize.buttonIdentifierContentTitle", {seeds:{identifiers:true},shape:"single"});
    customize("single-fixed", "C04", "customize.fixedSingleCellPlacementNote",
      {seeds:{identifiers:true},shape:"single-only",settings:{buttonIdentifierContentMode:"icon"}});
    customize("corner-fixed", "C04", "customize.fixedCornerPlacementNote",
      {seeds:{identifiers:true},shape:"corner-only"});
    for (const value of [0,32,100]) customize("image-" + value, "C03", "customize.buttonPanelOpacity", {settings:{buttonPanelOpacity:value}});
    const appearance = (name: string, options: Partial<Scenario> = {}, expect = "customize.appearanceRowTitle") =>
      customize("appearance-" + name, name === "overall" ? "O13" : "O12", expect,
        {...options, seeds: {...options.seeds, isAppearanceDialogOpen:true, identifiers:true}});
    const customPartsAppearance = {
      circle: { color: "#D5BDF7", opacity: 82 },
      icon: { color: "#2E1C45", opacity: 100 },
      label: { color: "#FFDAA8", opacity: 95 },
    };
    const mixed = { settings: { buttonIdentifierAppearance: customPartsAppearance } };
    appearance("mixed", mixed, "customize.appearanceMatchOpacity");
    appearance("pending", { ...mixed, interaction: "match" }, "customize.appearanceMixed");
    appearance("matched", { ...mixed, interaction: "adjust-match" }, "customize.appearanceUndo");
    appearance("restored", { ...mixed, interaction: "restore" }, "customize.appearanceDefaultsRestored");
    appearance("restored-part", {
      ...mixed, seeds: { activeTab: "parts", selectedPart: "circle" }, interaction: "restore",
    }, "customize.appearanceDefaultsRestored");
    const narrow = { ...mixed, seeds: { appearanceWidth: 320 } };
    appearance("matched-narrow", { ...narrow, interaction: "adjust-match" }, "customize.appearanceUndo");
    appearance("restored-narrow", { ...narrow, interaction: "restore" }, "customize.appearanceDefaultsRestored");
    appearance("dark");
    appearance("light", {settings:{buttonIdentifierAppearance:{
      circle: { color: "#FFFFFF", opacity: 100 },
      icon: { color: "#7E5BA8", opacity: 100 },
      label: { color: "#FFFFFF", opacity: 100 },
    }}});
    appearance("parts-circle", {seeds:{activeTab:"parts",selectedPart:"circle"},settings:{buttonIdentifierAppearance:customPartsAppearance}});
    appearance("parts-icon", {seeds:{activeTab:"parts",selectedPart:"icon"},settings:{buttonIdentifierAppearance:customPartsAppearance}});
    appearance("parts-label", {seeds:{activeTab:"parts",selectedPart:"label"},settings:{buttonIdentifierAppearance:customPartsAppearance}});
    appearance("transparent", {seeds:{activeTab:"parts",selectedPart:"circle"},settings:{buttonIdentifierAppearance:{
      circle: { color: "#D5BDF7", opacity: 0 },
      icon: { color: "#98F0D3", opacity: 100 },
      label: { color: "#FFDAA8", opacity: 95 },
    }}}, "customize.appearanceOpacityHidden");
    appearance("keyboard", {interaction:"keyboard",seeds:{activeTab:"parts",selectedPart:"circle",isHexEditing:true},settings:{buttonIdentifierAppearance:customPartsAppearance}}, "customize.appearanceHexHelper");
    appearance("invalid", {interaction:"keyboard",seeds:{activeTab:"parts",selectedPart:"circle",isHexEditing:true,hexText:"#D5BF",hexError:"invalid"},settings:{buttonIdentifierAppearance:customPartsAppearance}}, "customize.appearanceHexInvalid");
    appearance("icon-only", {seeds:{activeTab:"parts",selectedPart:"icon"},settings:{buttonIdentifierContentMode:"icon",buttonIdentifierAppearance:customPartsAppearance}});
    appearance("multirow", {shape:"corner-only",settings:{buttonIdentifierAppearance:{
      circle: { color: "#FFFFFF", opacity: 100 },
      icon: { color: "#7E5BA8", opacity: 100 },
      label: { color: "#FFFFFF", opacity: 100 },
    }}});
    appearance("overall", {seeds:{isOverallPreviewOpen:true},settings:{buttonIdentifierAppearance:customPartsAppearance}}, "customize.appearanceBackToSheet");
    appearance("saved-color", {settings:{buttonIdentifierAppearance:{
      circle: { color: "#FFFFFF", opacity: 72 },
      icon: { color: "#13767F", opacity: 72 },
      label: { color: "#FFFFFF", opacity: 72 },
    }}});
    appearance("zero-brightness", {seeds:{activeTab:"parts",selectedPart:"icon"},settings:{buttonIdentifierAppearance:{
      circle: { color: "#FFFFFF", opacity: 72 },
      icon: { color: "#000000", opacity: 72 },
      label: { color: "#FFFFFF", opacity: 72 },
    }}});
    appearance("icon-quick", {settings:{buttonIdentifierContentMode:"icon",buttonIdentifierAppearance:{
      circle: { color: "#FFFFFF", opacity: 100 },
      icon: { color: "#7E5BA8", opacity: 100 },
      label: { color: "#FFDAA8", opacity: 95 },
    }}});
    appearance("only", {shape:"one"});
    appearance("unavailable", {shape:"unavailable"}, "customize.buttonAppearanceUnavailable");
    for (const focusedIndex of [1,2,3,4]) appearance("focus-" + buttons[focusedIndex], {seeds:{focusedIndex}});
  }
  customize("result", "R01", "export.successTitle", {interaction:"export"});
  customize("result-bottom", "R01", "export.successTitle", {interaction:"export-scroll"});
  if (flow === "buttons") customize("result-one", "R01", "export.successTitle", {shape:"one", interaction:"export"});
  if (flow === "controls") {
    customize("good-lock-opening", "R02", "export.openingGoodLock", {interaction:"export",seeds:{isOpeningGoodLock:true}});
    customize("good-lock-unavailable", "O14", "export.goodLockUnavailableTitle", {interaction:"export",seeds:{isGoodLockDialogOpen:true}});
    customize("store-opening", "O14", "export.openingSamsungStore", {interaction:"export",seeds:{isGoodLockDialogOpen:true,isOpeningSamsungStore:true}});
  }
}
