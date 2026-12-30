import { activeReleaseAnnouncementId } from "@/features/quick-panel/release/ReleaseAnnouncementContent";
import { storageBoundaryKey } from "@/features/quick-panel/store/startup-storage";

const sampleCalibration = JSON.stringify({
  default: { rect: { x: 46, y: 572, width: 990, height: 1138, radius: 0 } },
  advancedControls: {
    screenshotWidth: 1080,
    screenshotHeight: 2340,
    grid: { columns: 4, rows: 5 },
    outerRect: { x: 46, y: 572, width: 990, height: 1138, radius: 0 },
    enabledPanels: ["buttonBox", "brightness", "volume", "mediaPlayer"],
    panels: {
      buttonBox: { x: 48, y: 574, width: 986, height: 438, radius: 0 },
      brightness: { x: 48, y: 1038, width: 986, height: 204, radius: 0 },
      volume: { x: 48, y: 1270, width: 986, height: 205, radius: 0 },
      mediaPlayer: { x: 48, y: 1502, width: 986, height: 205, radius: 0 },
    },
  },
  advancedButtons: null,
  advancedCombined: null,
});

export interface ResetProbeFixturePreset {
  id: string;
  label: string;
  statusLabel: string;
  testID: string;
  build: () => {
    legacyEntries?: Readonly<Record<string, boolean | string>>;
    v2Entries?: Readonly<Record<string, boolean | string>>;
    otherStoreEntries?: Readonly<Record<string, boolean | string>>;
  };
}

export const resetProbeFixturePresets: readonly ResetProbeFixturePreset[] = [
  {
    id: "legacy-full",
    label: "Seed 1.x full + other store",
    statusLabel: "Seeded 1.x full + other store",
    testID: "reset-probe-seed-legacy-full",
    build: () => ({
      legacyEntries: {
        "quick-panel.calibrations": sampleCalibration,
        "quick-panel.button-customize-settings": JSON.stringify({ buttonPanelOpacity: 84 }),
        "quick-panel.combined-button-image-intensity": "64",
        "quick-panel.snap-sensitivity": "strong",
        "quick-panel.last-exported-mode": "advanced",
        "quick-panel.last-exported-advanced-target": "combined",
        "quick-panel.seen-help": JSON.stringify({ "select-mode": true }),
        "quick-panel.acknowledged-release-announcement": activeReleaseAnnouncementId,
        "quick-panel.declined-play-update": "30000050",
        "quick-panel.pending-play-update": "30000051",
        "quick-panel.last-image-disk-cache-clear-at": "1766640000000",
        "quick-panel.calibrations-v2": "{}",
        "quick-panel.legacy-unknown-pref": "1",
      },
      otherStoreEntries: { keep: "preserved" },
    }),
  },
  {
    id: "skipped-2-0",
    label: "Seed skipped 2.0 (1.7.5 prefs + retired)",
    statusLabel: "Seeded skipped 2.0 legacy prefs",
    testID: "reset-probe-seed-skipped",
    build: () => ({
      legacyEntries: {
        "quick-panel.snap-sensitivity": "low",
        "quick-panel.is-calibrated": true,
        "quick-panel.legacy-version": "1.7.5-skipped-2.0",
      },
      otherStoreEntries: { keep: "preserved" },
    }),
  },
  {
    id: "v2-ready",
    label: "Seed 2.x initialized + saved layout",
    statusLabel: "Seeded 2.x initialized store",
    testID: "reset-probe-seed-v2",
    build: () => ({
      v2Entries: {
        [storageBoundaryKey]: JSON.stringify({
          schemaVersion: 2,
          state: "ready",
          legacyResetOrigin: "legacy-reset",
          updatedAt: Date.now(),
        }),
        "quick-panel.calibrations": sampleCalibration,
        "quick-panel.acknowledged-release-announcement": activeReleaseAnnouncementId,
        "quick-panel.snap-sensitivity": "strong",
      },
      otherStoreEntries: { keep: "preserved" },
    }),
  },
  {
    id: "interrupted",
    label: "Seed interrupted reset (authorized)",
    statusLabel: "Seeded interrupted reset",
    testID: "reset-probe-seed-interrupted",
    build: () => ({
      legacyEntries: { "quick-panel.snap-sensitivity": "strong" },
      v2Entries: {
        [storageBoundaryKey]: JSON.stringify({
          schemaVersion: 2,
          state: "reset-authorized",
          legacyResetOrigin: "legacy-reset",
          updatedAt: Date.now(),
        }),
      },
      otherStoreEntries: { keep: "preserved" },
    }),
  },
  {
    id: "unreadable",
    label: "Seed unreadable 2.x boundary",
    statusLabel: "Seeded unreadable boundary",
    testID: "reset-probe-seed-unreadable",
    build: () => ({
      v2Entries: {
        [storageBoundaryKey]: "{corrupted-json",
        "quick-panel.calibrations": sampleCalibration,
      },
    }),
  },
  {
    id: "clean",
    label: "Seed clean empty install",
    statusLabel: "Cleared all QPBC stores (clean install)",
    testID: "reset-probe-seed-clean",
    build: () => ({}),
  },
];
