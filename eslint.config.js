// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");

const quickPanel = "./src/features/quick-panel";
const persistence = `${quickPanel}/store/persistence`;
const domainStoragePaths = [
  `${quickPanel}/store/startup-storage.ts`,
  `${quickPanel}/store/calibration-storage.ts`,
  `${quickPanel}/store/preferences-storage.ts`,
  `${quickPanel}/store/launch-storage.ts`,
];
const lifecycle = `${quickPanel}/customize/hooks/useSequentialExportLifecycle.ts`;
const appearanceDraft = `${quickPanel}/customize/appearance-draft.ts`;
const sharedUi = "./src/components/ui";

const zones = [
  {
    target: `${quickPanel}/customize`,
    from: [`${quickPanel}/result`, `${quickPanel}/calibration`],
    message: "Customize must stay independent of Result and Calibration.",
  },
  {
    target: `${quickPanel}/result`,
    from: `${quickPanel}/customize`,
    message: "Result must stay independent of Customize.",
  },
  {
    target: ["./src/features", sharedUi, "./src/theme"],
    from: "./src/dev",
    message: "Production modules must stay independent of development inspectors.",
  },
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
    target: sharedUi,
    from: [quickPanel, "./src/app"],
    message: "Shared 2.0 UI primitives must stay independent of workflows and app routes.",
  },
  {
    target: "./src/theme",
    from: [quickPanel, sharedUi, "./src/app"],
    message: "Theme foundations must stay independent of features, UI libraries and app routes.",
  },
  {
    target: lifecycle,
    from: [`${quickPanel}/store`, `${quickPanel}/customize/hooks/useSequentialExport.ts`],
    message: "Export lifecycle dependencies must be supplied through its interface.",
  },
  {
    target: appearanceDraft,
    from: [`${quickPanel}/model/i18n.ts`, "./i18next"],
    message: "Appearance draft transitions must stay free of i18n runtime imports.",
  },
  {
    target: `${quickPanel}/store`,
    from: [
      `${quickPanel}/calibration`,
      `${quickPanel}/customize`,
      `${quickPanel}/result`,
      `${quickPanel}/select-mode`,
      `${quickPanel}/home`,
      `${quickPanel}/settings`,
      `${quickPanel}/startup`,
      `${quickPanel}/cache`,
      `${quickPanel}/shared`,
    ],
    message: "Store must stay independent of feature workflows.",
  },
  {
    target: [persistence, ...domainStoragePaths],
    from: [
      `${quickPanel}/release`,
      `${quickPanel}/home`,
      `${quickPanel}/settings`,
      `${quickPanel}/startup`,
      `${quickPanel}/select-mode`,
      `${quickPanel}/calibration`,
      `${quickPanel}/customize`,
      `${quickPanel}/result`,
      `${quickPanel}/cache`,
    ],
    message: "Storage modules must stay independent of release metadata and feature workflows.",
  },
];

const persistenceZone = {
  target: ".",
  from: persistence,
  message: "Use a domain storage module instead of persistence internals.",
};

const restrictedPaths = (restrictedZones) => [
  "error",
  { basePath: __dirname, zones: restrictedZones },
];

const persistenceFiles = [
  `${persistence.slice(2)}/**`,
  ...domainStoragePaths.map((filePath) => filePath.slice(2)),
];

const retiredImports = {
  group: ["**/ani-ui", "**/ani-ui/**", "@gorhom/bottom-sheet", "@gorhom/bottom-sheet/**"],
  message: "Use shared QPBC controls.",
};

const restrictedImportPaths = [
  {
    name: "react",
    importNames: ["memo", "useMemo", "useCallback"],
    message:
      "React Compiler handles memoization. Do not add useMemo, useCallback, or React.memo.",
  },
  {
    name: "react-native",
    importNames: ["Image"],
    message: "Use Image from expo-image for raster images.",
  },
];

const restrictedImports = (extraPatterns = []) => [
  "error",
  {
    paths: restrictedImportPaths,
    patterns: [retiredImports, ...extraPatterns],
  },
];

const restrictedMemoSyntax = [
  "error",
  {
    selector:
      "MemberExpression[object.name='React'][property.name=/^(memo|useMemo|useCallback)$/]",
    message:
      "React Compiler handles memoization. Do not add useMemo, useCallback, or React.memo.",
  },
];

const restrictedStoreSetStateSyntax = {
  selector:
    "MemberExpression[object.name='useQuickPanelStore'][property.name='setState']",
  message:
    "Mutate Quick Panel store state through store actions instead of calling useQuickPanelStore.setState directly.",
};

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
    rules: {
      "import/no-cycle": ["error", { ignoreExternal: true }],
      "import/no-restricted-paths": restrictedPaths(zones),
      "no-restricted-imports": restrictedImports(),
      "no-restricted-modules": ["error", { patterns: retiredImports.group }],
      "no-restricted-syntax": restrictedMemoSyntax,
    },
  },
  {
    files: ["**/*.{ts,tsx}"],
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/**/__tests__/**"],
    rules: {
      "no-restricted-syntax": [
        "error",
        restrictedMemoSyntax[1],
        restrictedStoreSetStateSyntax,
      ],
    },
  },
  {
    files: ["jest.setup.ts"],
    rules: {
      "no-restricted-syntax": "off",
    },
  },
  {
    files: ["**/*.{js,jsx,mjs,cjs,ts,tsx}"],
    ignores: persistenceFiles,
    rules: { "import/no-restricted-paths": restrictedPaths([...zones, persistenceZone]) },
  },
  {
    files: ["src/components/ui/**/*.{js,jsx,ts,tsx}"],
    rules: {
      "no-restricted-imports": restrictedImports([
        {
          group: [
            "expo-router",
            "expo-router/**",
            "zustand",
            "zustand/**",
            "react-native-mmkv",
            "react-native-mmkv/**",
          ],
          message:
            "Shared 2.0 UI primitives must not depend on routing, state stores, or storage.",
        },
      ]),
    },
  },
  {
    files: [lifecycle.slice(2)],
    rules: {
      "no-restricted-imports": restrictedImports([
        {
          group: ["expo-router", "expo-router/**", "zustand", "zustand/**"],
          message: "Keep navigation and state integration in the export wrapper.",
        },
      ]),
    },
  },
  {
    files: [appearanceDraft.slice(2)],
    rules: {
      "no-restricted-imports": restrictedImports([
        {
          group: [
            "react",
            "react/**",
            "react-native",
            "react-native/**",
            "react-native-reanimated",
            "react-native-reanimated/**",
            "reanimated-color-picker",
            "reanimated-color-picker/**",
            "react-i18next",
            "react-i18next/**",
            "i18next",
            "i18next/**",
          ],
          message:
            "Keep appearance draft transitions pure (no React, Reanimated, picker, or i18n runtime imports).",
        },
      ]),
    },
  },
]);
