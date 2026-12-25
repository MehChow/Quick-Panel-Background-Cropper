// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

const quickPanel = "./src/features/quick-panel";
const persistence = `${quickPanel}/store/persistence`;
const lifecycle = `${quickPanel}/customize/hooks/useSequentialExportLifecycle.ts`;
const aniUi = "./src/components/ani-ui";
const sharedUi = "./src/components/ui";

// Inventoried 1.x callers still referencing AniUI until their 2.0 screen tickets land.
// Remove files from this list as each screen migrates; never add new callers here.
const legacyAniUiCallers = [
  "__tests__/advanced-grid-controls.test.tsx",
  "__tests__/advanced-snap-sensitivity-control.test.tsx",
  "__tests__/button-customize-controls.test.tsx",
  "__tests__/customize-screen-export-surfaces.test.tsx",
  "__tests__/customize-screen.test.tsx",
  "src/features/quick-panel/calibration/advanced/AdvancedCalibrationControls.tsx",
  "src/features/quick-panel/calibration/advanced/AdvancedCalibrationScreen.tsx",
  "src/features/quick-panel/calibration/advanced/AdvancedGridSheet.tsx",
  "src/features/quick-panel/calibration/advanced/combined/CombinedCalibrationScreen.tsx",
  "src/features/quick-panel/calibration/advanced/components/AdvancedCalibrationLeaveDialog.tsx",
  "src/features/quick-panel/calibration/advanced/components/AdvancedGridControls.tsx",
  "src/features/quick-panel/calibration/advanced/components/AdvancedPanelBox.tsx",
  "src/features/quick-panel/calibration/advanced/components/AdvancedPanelSelection.tsx",
  "src/features/quick-panel/calibration/advanced/components/AdvancedSnapSensitivityControl.tsx",
  "src/features/quick-panel/calibration/advanced/components/ButtonPanelSelection.tsx",
  "src/features/quick-panel/calibration/advanced/components/CustomButtonIconDialog.tsx",
  "src/features/quick-panel/calibration/advanced/components/GridHelpButton.tsx",
  "src/features/quick-panel/calibration/advanced/components/SelectedButtonChip.tsx",
  "src/features/quick-panel/calibration/shared/CalibrationImportCard.tsx",
  "src/features/quick-panel/calibration/shared/OuterCalibrationStep.tsx",
  "src/features/quick-panel/customize/CustomizeScreen.tsx",
  "src/features/quick-panel/customize/components/AnimatedButtonIdentifierVisuals.tsx",
  "src/features/quick-panel/customize/components/ButtonAdjustmentSlider.tsx",
  "src/features/quick-panel/customize/components/ButtonAdjustmentTabs.tsx",
  "src/features/quick-panel/customize/components/ButtonCustomizeControls.tsx",
  "src/features/quick-panel/customize/components/ButtonIdentifierVisuals.tsx",
  "src/features/quick-panel/customize/components/ButtonLabelAdjustmentTabs.tsx",
  "src/features/quick-panel/customize/components/ButtonLabelAppearanceDialog.tsx",
  "src/features/quick-panel/customize/components/ButtonLabelAppearanceDialogFrame.tsx",
  "src/features/quick-panel/customize/components/ButtonLabelColorPicker.tsx",
  "src/features/quick-panel/customize/components/CustomizeActions.tsx",
  "src/features/quick-panel/customize/components/CustomizeImagePlacementHelpSheet.tsx",
  "src/features/quick-panel/customize/components/ExportSuccessPanel.tsx",
  "src/features/quick-panel/customize/components/GoodLockUnavailableDialog.tsx",
  "src/features/quick-panel/customize/components/ImagePickerCard.tsx",
  "src/features/quick-panel/home/LandingScreen.tsx",
  "src/features/quick-panel/home/components/LandingExampleCard.tsx",
  "src/features/quick-panel/home/play-update/PlayUpdateDialog.tsx",
  "src/features/quick-panel/home/play-update/PlayUpdatePreviewScreen.tsx",
  "src/features/quick-panel/home/play-update/PlayUpdateSuccessDialog.tsx",
  "src/features/quick-panel/release/ReleaseAnnouncementDialog.tsx",
  "src/features/quick-panel/result/ResultScreen.tsx",
  "src/features/quick-panel/select-mode/AdvancedTargetSelection.tsx",
  "src/features/quick-panel/select-mode/ModeHelpSheet.tsx",
  "src/features/quick-panel/select-mode/ModeOptionCard.tsx",
  "src/features/quick-panel/select-mode/SelectModeScreen.tsx",
  "src/features/quick-panel/shared/AppHeader.tsx",
  "src/features/quick-panel/shared/BuildVersion.tsx",
  "src/features/quick-panel/shared/CalibrationHelpSheet.tsx",
  "src/features/quick-panel/shared/CalibrationOuterExample.tsx",
  "src/features/quick-panel/shared/CalibrationOuterTips.tsx",
  "src/features/quick-panel/shared/PanelAlignmentHelpSheet.tsx",
  "src/features/quick-panel/shared/PanelAlignmentTips.tsx",
  "src/features/quick-panel/shared/PanelReviewHelpSheet.tsx",
  "src/features/quick-panel/shared/SubPageHeader.tsx",
];

const zones = [
  {
    target: `${quickPanel}/model`,
    from: quickPanel,
    except: ["./model"],
    message: "The model must stay independent of feature UI, controllers and state.",
  },
  {
    target: `${quickPanel}/model`,
    from: ["./src/components", "./src/app"],
    message: "The model must stay independent of UI and app entry points.",
  },
  {
    target: aniUi,
    from: quickPanel,
    message: "AniUI primitives must stay independent of Quick Panel.",
  },
  {
    target: sharedUi,
    from: [quickPanel, aniUi, "./src/app"],
    message: "Shared 2.0 UI primitives must stay independent of workflows, AniUI and app routes.",
  },
  {
    target: "./src/theme",
    from: [quickPanel, aniUi, sharedUi, "./src/app"],
    message: "Theme foundations must stay independent of features, UI libraries and app routes.",
  },
  {
    target: lifecycle,
    from: [`${quickPanel}/store`, `${quickPanel}/customize/hooks/useSequentialExport.ts`],
    message: "Export lifecycle dependencies must be supplied through its interface.",
  },
];

const persistenceZone = {
  target: ".",
  from: persistence,
  message: "Use the storage facade instead of persistence internals.",
};

const noNewAniUiZone = {
  target: ".",
  from: aniUi,
  message: "Do not add new AniUI callers. Use @/components/ui; only inventoried legacy callers remain allowed until retired.",
};

const restrictedPaths = (restrictedZones) => [
  "error",
  { basePath: __dirname, zones: restrictedZones },
];

const persistenceFiles = [
  `${persistence.slice(2)}/**`,
  `${quickPanel.slice(2)}/store/storage.ts`,
];
const aniUiAllowedFiles = [`${aniUi.slice(2)}/**`, ...legacyAniUiCallers];

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*"],
  },
  {
    settings: {
      "import/resolver": {
        typescript: { project: require("node:path").join(__dirname, "tsconfig.json") },
      },
    },
    rules: { "import/no-restricted-paths": restrictedPaths(zones) },
  },
  {
    files: ["**/*.{js,jsx,mjs,cjs,ts,tsx}"],
    ignores: [...persistenceFiles, ...aniUiAllowedFiles],
    rules: {
      "import/no-restricted-paths": restrictedPaths([
        ...zones,
        persistenceZone,
        noNewAniUiZone,
      ]),
    },
  },
  {
    files: persistenceFiles,
    rules: {
      "import/no-restricted-paths": restrictedPaths([...zones, noNewAniUiZone]),
    },
  },
  {
    files: aniUiAllowedFiles,
    rules: {
      "import/no-restricted-paths": restrictedPaths([...zones, persistenceZone]),
    },
  },
  {
    files: ["src/components/ui/**/*.{js,jsx,ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "expo-router",
                "expo-router/**",
                "zustand",
                "zustand/**",
                "react-native-mmkv",
                "react-native-mmkv/**",
              ],
              message: "Shared 2.0 UI primitives must not depend on routing, state stores, or storage.",
            },
          ],
        },
      ],
    },
  },
  {
    files: [lifecycle.slice(2)],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["expo-router", "expo-router/**", "zustand", "zustand/**"],
              message: "Keep navigation and state integration in the export wrapper.",
            },
          ],
        },
      ],
    },
  },
]);
