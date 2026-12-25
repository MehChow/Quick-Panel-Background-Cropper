import type { AdvancedTarget, ControlPanelId, PanelId } from "../src/features/quick-panel/model/types";
import type { ButtonCustomizeSettings } from "../src/features/quick-panel/model/button-customize-settings";
import type { SnapSensitivity } from "../src/features/quick-panel/model/snap-sensitivity";

export type Flow = "default" | AdvancedTarget;
export const locales = ["en", "zh", "es"] as const;
export type Locale = (typeof locales)[number];
export const colorSchemes = ["light", "dark"] as const;
export type ColorScheme = (typeof colorSchemes)[number];
type Phase = "outer" | "panelSelection" | "controlSelection" | "buttonSelection" | "grid" | PanelId | "confirm";
export interface Scenario {
  id: string;
  flow: Flow | "shared";
  route: "/" | "/select-mode" | "/calibration" | "/advanced-calibration" | "/customize" | "/update-dialog-preview";
  inventory: string;
  expect: string;
  phase?: Phase;
  interaction?: "preview" | "horizontal" | "vertical" | "keyboard" | "other" | "intensity" | "scroll" | "export" | "export-scroll" | "carousel" | "recalibrate";
  overlay?: "announcement" | "offer" | "disabled" | "updating" | "progress" | "error" | "success" | "resetWarning";
  selected?: "advanced" | "default";
  target?: AdvancedTarget;
  seeds?: Record<string, string | boolean | number>;
  error?: string;
  empty?: boolean;
  controls?: ControlPanelId[];
  grid?: [number, number];
  snap?: SnapSensitivity;
  zoom?: string;
  loading?: "import" | "preview" | "export";
  image?: "fit" | "positioned";
  settings?: Partial<ButtonCustomizeSettings>;
  shape?: "single" | "vertical" | "one" | "unavailable";
  page?: number;
  journey?: "new" | "saved";
}

export const flows: Flow[] = ["default", "controls", "buttons", "combined"];
export const controls: ControlPanelId[] = ["buttonBox", "brightness", "volume", "mediaPlayer"];
export const buttons = ["wifi", "bluetooth", "shazam", "quick-share", "mobile-data"];
export const inventory: Scenario[] = [];
const add = (scenario: Scenario) => inventory.push(scenario);

function shared(id: string, inventory: string, expect: string, options: Partial<Scenario> = {}) {
  add({id, inventory, expect, route: "/", flow: "shared", ...options});
}
shared("home", "S01", "landing.startCustomizing");
for (const [overlay, expect] of [
  ["announcement", "releaseAnnouncement.v2_0.gotIt"], ["offer", "playUpdate.update"],
  ["disabled", "playUpdate.notNow"], ["updating", "playUpdate.downloading"],
  ["progress", "playUpdate.downloadProgressLabel"], ["error", "playUpdate.retry"], ["success", "playUpdate.successTitle"],
] as const) shared("home-" + overlay, overlay === "announcement" ? "O01" : "O15", expect, {overlay});
shared("home-reset-warning", "O16", "resetUpgrade.title", {overlay: "resetWarning"});
shared("update-preview", "S04", "playUpdate.previewPage", {route: "/update-dialog-preview"});
for (const selected of [undefined, "default", "advanced"] as const) {
  shared("mode-" + (selected ?? "empty"), "S02", "mode.title", {route: "/select-mode", selected});
}
for (const page of [2,3,4]) shared("mode-carousel-" + page, "S02", "mode.title", {
  route: "/select-mode", selected: "advanced", interaction: "carousel", page,
});
shared("mode-help", "O02", "mode.helpTitle", {route: "/select-mode", seeds: {isHelpOpen: true}});
for (const target of [undefined, "controls", "buttons", "combined"] as const) {
  shared("target-" + (target ?? "empty"), "S03", "mode.advancedTargetTitle", {
    route: "/select-mode", selected: "advanced", target, seeds: {isChoosingTarget: true},
  });
}

for (const flow of flows) {
  const basic = flow === "default";
  const combined = flow === "combined";
  const hasButtons = combined || flow === "buttons";
  const hasControls = !basic && flow !== "buttons";
  const route = basic ? "/calibration" : "/advanced-calibration";
  const scene = (name: string, inventory: string, expect: string, options: Partial<Scenario> = {}) =>
    add({id: flow + "-" + name, flow, route, inventory, expect, ...options});
  const outer = basic ? "D02" : "A02";
  scene("import", basic ? "D01" : "A01", "calibration.importTitle");
  scene("import-busy", "loading", "calibration.importTitle", {loading: "import"});
  scene("outer", outer, "calibration.reImport", {phase: "outer"});
  scene("reimport-busy", "loading", "calibration.helpButton", {phase: "outer", loading: "import"});
  scene("outer-help", "O03", "calibration.helpTitle", {phase: "outer", seeds: {isHelpOpen: true}});
  if (basic) {
    scene("outer-help-examples", "O03", "landing.example", {phase: "outer", seeds: {isHelpOpen: true}, interaction: "scroll"});
    for (const zoom of ["calibrateGood","calibrateBad","calibrateOuterExample1","calibrateOuterExample2"]) {
      scene("zoom-" + zoom, "O08", "@zoom", {phase: "outer", seeds: {isHelpOpen: true}, zoom});
    }
    for (const error of ["unableToOpenImagePicker","imagePickerRestartRequired","unableToProcessImage","importScreenshotFirst"]) {
      scene("import-" + error, "error", "errors." + error, {error});
    }
    scene("reimport-error", "error", "errors.unableToProcessImage", {phase: "outer", error: "unableToProcessImage"});
  }
  if (hasControls) {
    const phase = combined ? "controlSelection" : "panelSelection";
    const error = combined ? "selectCombinedControl" : "selectAdvancedPanel";
    scene("controls", "A03", "advancedCalibration.panelSelectionTitle", {phase});
    scene("controls-some", "A03", "advancedCalibration.panelDisabled", {phase, controls: controls.slice(0,3)});
    scene("controls-empty", "A03", "errors." + error, {phase, controls: [], error});
    scene("controls-preview", "O09", "@area", {phase, interaction: "preview"});
  }
  if (hasButtons) {
    const phase = combined ? "buttonSelection" : "panelSelection";
    const error = combined ? "selectCombinedButton" : "selectAdvancedButton";
    scene("buttons", "A04", "advancedCalibration.buttonSearchPlaceholder", {phase});
    scene("buttons-empty", "A04", "advancedCalibration.noButtonsSelected", {phase, empty: true});
    scene("buttons-error", "A04", "errors." + error, {phase, empty: true, error});
    scene("buttons-preview", "O09", "@area", {phase, interaction: "preview"});
    scene("buttons-search", "A04", "@wifi", {phase, seeds: {query: "Wi"}});
    scene("buttons-keyboard", "keyboard", "@query", {phase, seeds: {query: "Wi"}, interaction: "keyboard"});
    scene("buttons-custom", "A04", "@custom", {phase, seeds: {query: "Aurora"}});
    scene("buttons-duplicate", "A04", "@duplicate", {phase, seeds: {query: "Shazam"}});
    for (const other of [false,true]) scene("icon-" + (other ? "other" : "preset"), "O10",
      other ? "advancedCalibration.customIconOtherTab" : "advancedCalibration.customIconPresetTab",
      {phase, seeds: {query: "Aurora", pendingCustomLabel: "Aurora"}, interaction: other ? "other" : undefined});
  }
  if (!basic) {
    scene("grid", "A05", "advancedCalibration.gridControlsTitle", {phase: "grid"});
    scene("grid-rows", "A05", "advancedCalibration.gridControlsTitle", {phase: "grid", seeds: {activeAxis: "rows"}});
    for (const bound of [1,8]) scene("grid-" + bound, "A05", "advancedCalibration.gridControlsTitle", {phase: "grid", grid: [bound,bound]});
    scene("grid-help", "O04", "advancedCalibration.gridSheetTitle", {phase: "grid", seeds: {isGridHelpOpen: true}});
    scene("leave", "O11", "advancedCalibration.leaveTitle", {phase: "grid", seeds: {isLeaveDialogOpen: true}});
    if (hasControls) controls.forEach((phase, i) => scene("adjust-" + phase, "A0" + (6+i), "panels." + phase, {phase}));
    if (hasButtons) buttons.forEach((label, i) => scene("adjust-" + label, "A10", "@button", {phase: `button-${i+1}`}));
    const first = hasControls ? "buttonBox" : "button-1";
    for (const snap of ["low","strong"] as const) scene("snap-" + snap, "panel", "advancedCalibration.snapStrengthTitle", {phase: first, snap});
    scene("gesture-pending", "disabled", "advancedCalibration.snapStrengthTitle", {phase: first, seeds: {isPanelGesturePending: true}});
    const help = combined ? "isAlignmentHelpOpen" : "isHelpOpen";
    for (const phase of [hasControls && "buttonBox", hasButtons && "button-1"] as const) {
      if (phase) scene("align-help-" + phase, "O05", "advancedCalibration.panelHelpTitle", {phase, seeds: {[help]: true}});
    }
    scene("review", "A11", "common.confirm", {phase: "confirm"});
    scene("review-help", "O06", "advancedCalibration.reviewHelpTitle", {phase: "confirm", seeds: {[combined ? "isReviewHelpOpen" : "isHelpOpen"]: true}});
    const error = combined ? "invalidCombinedPanels" : "invalidAdvancedPanels";
    scene("bounds-error", "error", "errors." + error, {phase: "confirm", error});
    scene("overlap", "error", combined ? "errors.combinedPanelOverlap" : "errors.invalidAdvancedPanels",
      {phase: combined ? "brightness" : "confirm", error: combined ? "combinedPanelOverlap" : error});
    if (flow === "controls") {
      for (const zoom of ["calibrateGridCountExample1","calibrateGridCountExample2"]) {
        scene("zoom-" + zoom, "O08", "@zoom", {phase: "grid", seeds: {isGridHelpOpen: true}, zoom});
      }
      for (const zoom of ["calibratePanelBoxGood","calibratePanelBoxBad","calibratePanelBoxReview"]) {
        scene("zoom-" + zoom, "O08", "@zoom", {phase: zoom.endsWith("Review") ? "confirm" : "buttonBox", seeds: {isHelpOpen: true}, zoom});
      }
    }
    scene("import-failed", "error", "errors.unableToProcessImage", {error: "unableToProcessImage"});
    scene("outer-unconfirmed", "error", "errors.confirmOuterFirst", {phase: "outer", error: "confirmOuterFirst"});
  }
  const customize = (name: string, inventory: string, expect: string, options: Partial<Scenario> = {}) =>
    scene(name, inventory, expect, {route: "/customize", image: "positioned", ...options});
  customize("background", "C01", "customize.pickerTitle", {image: undefined});
  customize("recalibrate", "C01", "calibration.importTitle", {image: undefined, interaction: "recalibrate"});
  customize("preparing", "loading", "customize.pickerTitle", {image: undefined, loading: "import"});
  customize("preview-busy", "loading", "common.preparingImage", {loading: "preview", seeds: {holdPreview: true}});
  customize("fit", "C02", "customize.resetPosition", {image: "fit"});
  customize("positioned", hasButtons ? "C03" : "C02", "customize.exportPngs");
  customize("placement-help", "O07", "customize.imagePlacementHelpTitle", {seeds:{isHelpOpen:true}});
  customize("replacing", "loading", "common.preparingImage", {loading: "import"});
  customize("exporting", "loading", "customize.resetPosition", {loading: "export"});
  if (basic) {
    for (const error of ["unableToOpenImagePicker","imagePickerRestartRequired","unableToProcessImage","mustCalibrate"]) {
      customize("background-" + error, "error", "errors." + error, {image: undefined, error});
    }
    for (const error of ["mediaLibraryPermission","exportSurfaceMissing","unableToExport","unableToProcessImage"]) {
      customize("adjust-" + error, "error", "errors." + error, {error});
    }
  }
  if (hasButtons) {
    for (const mode of ["icon","none"] as const) customize("identifier-" + mode, "C04", "customize.buttonIdentifierContentTitle",
      {settings: {buttonIdentifierContentMode: mode}});
    customize("horizontal", "C05", "customize.horizontalIdentifierPosition",
      {interaction:"horizontal",settings:{horizontalIdentifierPosition:5}});
    customize("vertical", "C06", "customize.verticalIdentifierPosition",
      {shape:"vertical",interaction:"vertical",settings:{verticalIdentifierPosition:95}});
    customize("single", "C04", "customize.buttonIdentifierContentTitle", {shape:"single"});
    for (const value of [0,100]) customize("image-" + value, "C03", "customize.buttonPanelOpacity", {settings:{buttonPanelOpacity:value}});
    const appearance = (name: string, options: Partial<Scenario> = {}, expect = "customize.buttonIdentifierAppearance") =>
      customize("appearance-" + name, name === "overall" ? "O13" : "O12", expect,
        {...options, seeds: {...options.seeds, isAppearanceDialogOpen:true}});
    appearance("dark");
    appearance("light", {settings:{buttonIdentifierBackgroundTheme:"light",buttonIdentifierColor:"#3D2466"}});
    appearance("intensity", {interaction:"intensity",settings:{buttonIdentifierOpacity:45}});
    appearance("keyboard", {interaction:"keyboard"});
    appearance("invalid", {seeds:{hexText:"#GG",error:"invalid"}}, "customize.invalidButtonIdentifierHex");
    appearance("overall", {seeds:{isOverallPreviewOpen:true}}, "customize.buttonAppearanceOverallPreviewClose");
    appearance("only", {shape:"one"});
    appearance("unavailable", {shape:"unavailable"}, "customize.buttonAppearanceUnavailable");
    for (const focusedIndex of [1,2,3,4]) appearance("focus-" + buttons[focusedIndex], {seeds:{focusedIndex}});
  }
  customize("result", "R01", "export.successTitle", {interaction:"export"});
  if (!basic) customize("result-bottom", "R01", "export.successTitle", {interaction:"export-scroll"});
  if (flow === "buttons") customize("result-one", "R01", "export.successTitle", {shape:"one", interaction:"export"});
  if (basic) {
    customize("good-lock-opening", "R02", "export.openingGoodLock", {interaction:"export",seeds:{isOpeningGoodLock:true}});
    customize("good-lock-unavailable", "O14", "export.goodLockUnavailableTitle", {interaction:"export",seeds:{isGoodLockDialogOpen:true}});
    customize("store-opening", "O14", "export.openingSamsungStore", {interaction:"export",seeds:{isGoodLockDialogOpen:true,isOpeningSamsungStore:true}});
  }
}
