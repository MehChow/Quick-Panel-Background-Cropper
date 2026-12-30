import type { ButtonCustomizeSettings } from "@/features/quick-panel/model/button-customize-settings";
import type {
  AdvancedButtonsCalibration,
  AdvancedCalibration,
  AdvancedCombinedCalibration,
  ButtonCalibrationItem,
  ControlPanelId,
  ControlPanelRects,
  PanelRect,
  PickedImage,
} from "@/features/quick-panel/model/types";
import { activeReleaseAnnouncementId } from "@/features/quick-panel/release/ReleaseAnnouncementContent";
import type { SavedCalibrations } from "@/features/quick-panel/store/calibration-storage";

export const baselineScreenshotSize = {
  width: 1080,
  height: 2340,
} as const;

export const highContrastAlignmentPhotoFixture = {
  relativePath: ".scratch/qpbc-2-0-0/baseline/high-contrast-alignment-photo.png",
  width: 2048,
  height: 2048,
  sha256: "6F6301F0B4F8059F75B0EE4A178B04CB8EC93AADCEB93DCA27D9B7E3FBED3319",
  pickedImage: {
    uri: "file:///fixtures/high-contrast-alignment-photo.png",
    width: 2048,
    height: 2048,
    mimeType: "image/png",
    fileName: "high-contrast-alignment-photo.png",
    originalWidth: 2048,
    originalHeight: 2048,
    wasOptimized: false,
  } satisfies PickedImage,
} as const;

export const controlsOuterRect: PanelRect = {
  x: 46,
  y: 572,
  width: 990,
  height: 1138,
  radius: 0,
};

export const fullPanelOuterRect: PanelRect = {
  x: 46,
  y: 340,
  width: 990,
  height: 1833,
  radius: 0,
};

export const standardControlPanels: ControlPanelRects = {
  buttonBox: { x: 48, y: 574, width: 986, height: 438, radius: 0 },
  brightness: { x: 48, y: 1038, width: 986, height: 204, radius: 0 },
  volume: { x: 48, y: 1270, width: 986, height: 205, radius: 0 },
  mediaPlayer: { x: 48, y: 1502, width: 986, height: 205, radius: 0 },
};

export const longAndCustomButtonsFixture: ButtonCalibrationItem[] = [
  {
    id: "button-1",
    label: "Wireless PowerShare",
    customIconId: null,
    rect: { x: 48, y: 342, width: 480, height: 204, radius: 0 },
  },
  {
    id: "button-2",
    label: "Eye Comfort Shield",
    customIconId: null,
    rect: { x: 553, y: 342, width: 480, height: 204, radius: 0 },
  },
  {
    id: "button-3",
    label: "Shazam Music Recognition",
    customIconId: "music",
    rect: { x: 48, y: 1734, width: 480, height: 436, radius: 0 },
  },
  {
    id: "button-4",
    label: "夜間護眼與專注模式切換",
    customIconId: "shield",
    rect: { x: 553, y: 1734, width: 480, height: 204, radius: 0 },
  },
  {
    id: "button-5",
    label: "Modo ahorro batería nocturno",
    customIconId: "moon",
    rect: { x: 553, y: 1966, width: 230, height: 204, radius: 0 },
  },
  {
    id: "button-6",
    label: "Quick Mute",
    customIconId: "volume-x",
    rect: { x: 803, y: 1966, width: 230, height: 204, radius: 0 },
  },
];

export const defaultTargetBaseline = {
  rect: controlsOuterRect,
};

export const controlsOnlyBaseline: AdvancedCalibration = {
  screenshotWidth: baselineScreenshotSize.width,
  screenshotHeight: baselineScreenshotSize.height,
  grid: { columns: 4, rows: 5 },
  outerRect: controlsOuterRect,
  enabledPanels: ["buttonBox", "brightness", "volume", "mediaPlayer"],
  panels: standardControlPanels,
};

export const buttonsOnlyBaseline: AdvancedButtonsCalibration = {
  screenshotWidth: baselineScreenshotSize.width,
  screenshotHeight: baselineScreenshotSize.height,
  grid: { columns: 4, rows: 8 },
  outerRect: fullPanelOuterRect,
  buttons: longAndCustomButtonsFixture,
};

export const combinedTargetBaseline: AdvancedCombinedCalibration = {
  screenshotWidth: baselineScreenshotSize.width,
  screenshotHeight: baselineScreenshotSize.height,
  grid: { columns: 4, rows: 8 },
  outerRect: fullPanelOuterRect,
  enabledControls: ["buttonBox", "brightness", "volume", "mediaPlayer"],
  controlPanels: standardControlPanels,
  buttons: longAndCustomButtonsFixture.slice(0, 5),
};

export const freshUncalibratedTargets: SavedCalibrations = {
  default: null,
  advancedControls: null,
  advancedButtons: null,
  advancedCombined: null,
};

export const reusedThreeTargetCalibrations: SavedCalibrations = {
  default: defaultTargetBaseline,
  advancedControls: controlsOnlyBaseline,
  advancedButtons: buttonsOnlyBaseline,
  advancedCombined: combinedTargetBaseline,
};

export const singleCellButtonsBaseline: AdvancedButtonsCalibration = {
  screenshotWidth: baselineScreenshotSize.width,
  screenshotHeight: baselineScreenshotSize.height,
  grid: { columns: 1, rows: 1 },
  outerRect: { x: 48, y: 342, width: 230, height: 204, radius: 0 },
  buttons: [
    {
      id: "button-1",
      label: "Wi-Fi",
      customIconId: null,
      rect: { x: 48, y: 342, width: 230, height: 204, radius: 0 },
    },
  ],
};

// Dense 8 x 8 profiling fixture: 4 Controls + 12 mixed-span Buttons (16 panels).
// Designed for repeatable calibration profiling on Ticket 01 and Ticket 23.
const denseOuterRect: PanelRect = {
  x: 40,
  y: 260,
  width: 1000,
  height: 1840,
  radius: 0,
};

const denseControlPanels: ControlPanelRects = {
  buttonBox: { x: 40, y: 260, width: 1000, height: 430, radius: 0 },
  brightness: { x: 40, y: 710, width: 1000, height: 200, radius: 0 },
  volume: { x: 40, y: 930, width: 1000, height: 200, radius: 0 },
  mediaPlayer: { x: 40, y: 1150, width: 1000, height: 200, radius: 0 },
};

const denseButtons: ButtonCalibrationItem[] = [
  { id: "button-1", label: "Wi-Fi", customIconId: null, rect: { x: 40, y: 1370, width: 235, height: 170, radius: 0 } },
  { id: "button-2", label: "Bluetooth", customIconId: null, rect: { x: 295, y: 1370, width: 235, height: 170, radius: 0 } },
  { id: "button-3", label: "Mobile Data", customIconId: null, rect: { x: 550, y: 1370, width: 235, height: 170, radius: 0 } },
  { id: "button-4", label: "Flight Mode", customIconId: null, rect: { x: 805, y: 1370, width: 235, height: 170, radius: 0 } },
  { id: "button-5", label: "Wireless PowerShare", customIconId: null, rect: { x: 40, y: 1560, width: 490, height: 170, radius: 0 } },
  { id: "button-6", label: "Eye Comfort Shield", customIconId: null, rect: { x: 550, y: 1560, width: 490, height: 170, radius: 0 } },
  { id: "button-7", label: "Shazam", customIconId: "music", rect: { x: 40, y: 1750, width: 235, height: 350, radius: 0 } },
  { id: "button-8", label: "Quick Share", customIconId: null, rect: { x: 295, y: 1750, width: 235, height: 165, radius: 0 } },
  { id: "button-9", label: "Always On Display", customIconId: null, rect: { x: 550, y: 1750, width: 235, height: 165, radius: 0 } },
  { id: "button-10", label: "Privacy Display", customIconId: null, rect: { x: 805, y: 1750, width: 235, height: 165, radius: 0 } },
  { id: "button-11", label: "夜間專注", customIconId: "moon", rect: { x: 295, y: 1935, width: 355, height: 165, radius: 0 } },
  { id: "button-12", label: "Silencio rápido", customIconId: "volume-x", rect: { x: 670, y: 1935, width: 370, height: 165, radius: 0 } },
];

export const denseCombinedProfilingFixture: AdvancedCombinedCalibration = {
  screenshotWidth: baselineScreenshotSize.width,
  screenshotHeight: baselineScreenshotSize.height,
  grid: { columns: 8, rows: 8 },
  outerRect: denseOuterRect,
  enabledControls: ["buttonBox", "brightness", "volume", "mediaPlayer"],
  controlPanels: denseControlPanels,
  buttons: denseButtons,
};

export interface BaselineFailureFixture {
  id: string;
  category: "import" | "calibration" | "editor" | "export";
  errorKey: string;
  description: string;
}

export const baselineFailureFixtures: readonly BaselineFailureFixture[] = [
  {
    id: "import-picker-unavailable",
    category: "import",
    errorKey: "errors.unableToOpenImagePicker",
    description: "Image picker fails to open while preserving any prior photo or screenshot.",
  },
  {
    id: "import-process-failed",
    category: "import",
    errorKey: "errors.unableToProcessImage",
    description: "Corrupted or unreadable image fails silent working-source preparation.",
  },
  {
    id: "calibration-out-of-bounds",
    category: "calibration",
    errorKey: "errors.invalidCombinedPanels",
    description: "Panel rectangle extends beyond the confirmed outer customization boundary.",
  },
  {
    id: "calibration-overlap",
    category: "calibration",
    errorKey: "errors.combinedPanelOverlap",
    description: "Active panel box overlaps a previously confirmed panel box.",
  },
  {
    id: "calibration-empty-controls",
    category: "calibration",
    errorKey: "errors.selectControl",
    description: "Combined target rejects advancing with zero enabled Controls.",
  },
  {
    id: "calibration-empty-buttons",
    category: "calibration",
    errorKey: "errors.selectCombinedButton",
    description: "Button-containing target rejects advancing with zero selected Buttons.",
  },
  {
    id: "editor-invalid-hex",
    category: "editor",
    errorKey: "customize.appearanceHexInvalid",
    description: "Malformed HEX input (#GG) blocks Appearance confirm.",
  },
  {
    id: "export-capture-missing-surface",
    category: "export",
    errorKey: "errors.exportSurfaceMissing",
    description: "Capture failure aborts before any Gallery write and cleans owned temp files.",
  },
  {
    id: "export-permission-denied",
    category: "export",
    errorKey: "errors.mediaLibraryPermission",
    description: "Media library denial prevents saving while retaining editor state.",
  },
  {
    id: "export-partial-gallery-failure",
    category: "export",
    errorKey: "errors.unableToExport",
    description: "Gallery write fails after an earlier asset succeeded without silent loss.",
  },
] as const;

export const invalidCalibrationRects = {
  outOfBoundsControls: {
    ...standardControlPanels,
    volume: { ...standardControlPanels.volume, x: standardControlPanels.volume.x + 80 },
  } satisfies ControlPanelRects,
  overlappingControls: {
    ...standardControlPanels,
    brightness: { ...standardControlPanels.brightness, y: standardControlPanels.buttonBox.y + 350 },
  } satisfies ControlPanelRects,
  emptyControls: [] as ControlPanelId[],
  emptyButtons: [] as ButtonCalibrationItem[],
};

export const legacy1xCustomizeSettings = {
  buttonIdentifierArrangement: "together",
  buttonIdentifierBackgroundTheme: "light",
  buttonIdentifierColor: "#13767F",
  buttonIdentifierOpacity: 72,
  buttonPanelOpacity: 84,
  horizontalIdentifierPadding: 35,
  horizontalIdentifierPosition: 30,
  buttonIdentifierContentMode: "both",
  verticalIdentifierPosition: 65,
} as const;

// Isolated 1.x MMKV snapshots retained for Ticket 06 consent-gated reset and upgrade tests.
export const legacyFull1xMmkvSnapshot: Readonly<Record<string, boolean | string>> = {
  "quick-panel.calibrations": JSON.stringify(reusedThreeTargetCalibrations),
  "quick-panel.button-customize-settings": JSON.stringify(legacy1xCustomizeSettings),
  "quick-panel.combined-button-image-intensity": "64",
  "quick-panel.snap-sensitivity": "strong",
  "quick-panel.last-exported-mode": "advanced",
  "quick-panel.last-exported-advanced-target": "combined",
  "quick-panel.seen-help": JSON.stringify({
    "select-mode": true,
    "calibration-outer": true,
    "advanced-calibration-panel-alignment": true,
  }),
  "quick-panel.acknowledged-release-announcement": activeReleaseAnnouncementId,
  "quick-panel.declined-play-update": "30000050",
  "quick-panel.pending-play-update": "30000051",
  "quick-panel.last-image-disk-cache-clear-at": "1766640000000",
};

export const legacyPreferencesOnly1xMmkvSnapshot: Readonly<Record<string, boolean | string>> = {
  "quick-panel.snap-sensitivity": "low",
  "quick-panel.seen-help": JSON.stringify({ "select-mode": true }),
};

export const legacyRetiredKeysOnly1xMmkvSnapshot: Readonly<Record<string, boolean | string>> = {
  "quick-panel.is-calibrated": true,
  "quick-panel.calibration-rect": JSON.stringify(controlsOuterRect),
  "quick-panel.calibrations-v2": JSON.stringify({
    version: 2,
    default: defaultTargetBaseline,
    advanced: null,
  }),
  "quick-panel.calibrations-v3": JSON.stringify({
    version: 3,
    ...reusedThreeTargetCalibrations,
  }),
};

export const legacyUnrecognizedKeyMmkvSnapshot: Readonly<Record<string, boolean | string>> = {
  "quick-panel.legacy-unknown-pref": "1",
};
