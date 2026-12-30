/** @jest-environment node */
/// <reference types="node" />
import { execFileSync } from "node:child_process";
import path from "node:path";

interface BoundaryCase {
  file: string;
  dependency: string;
  forbidden: boolean;
}

interface LintMessage {
  ruleId: string | null;
  severity: number;
  message: string;
}

const feature = "src/features/quick-panel";
const model = `${feature}/model/types.ts`;
const appearanceDraft = `${feature}/customize/appearance-draft.ts`;
const lifecycle = `${feature}/customize/hooks/useSequentialExportLifecycle.ts`;
const sharedUiAction = "src/components/ui/ActionButton.tsx";
const themeTokens = "src/theme/tokens.ts";
const customizeScreen = `${feature}/customize/CustomizeScreen.tsx`;
const resultScreen = `${feature}/result/ResultScreen.tsx`;
const buttonSelection = `${feature}/calibration/advanced/components/ButtonPanelSelection.tsx`;
const featureHeader = `${feature}/shared/AppHeader.tsx`;
const preview = "@/dev/play-update-preview/PlayUpdatePreviewScreen";
const reference = "@/dev/theme-reference/ThemeReferenceScreen";

const cases: BoundaryCase[] = [
  { file: customizeScreen, dependency: "../result/components/ExportSuccessPanel", forbidden: true },
  { file: lifecycle, dependency: "@/features/quick-panel/result/useGoodLockLink", forbidden: true },
  { file: customizeScreen, dependency: "../result/services/good-lock-link", forbidden: true },
  { file: customizeScreen, dependency: "../calibration/advanced/components/ButtonPanelSelection", forbidden: true },
  { file: lifecycle, dependency: "@/features/quick-panel/calibration/advanced/hooks/useCalibrationSetup", forbidden: true },
  { file: resultScreen, dependency: "../customize/components/QuickPanelPreview", forbidden: true },
  { file: resultScreen, dependency: "@/features/quick-panel/customize/hooks/useSequentialExport", forbidden: true },
  { file: resultScreen, dependency: "./components/ExportSuccessPanel", forbidden: false },
  { file: resultScreen, dependency: "./useGoodLockLink", forbidden: false },
  { file: resultScreen, dependency: "../shared/export-files", forbidden: false },
  { file: customizeScreen, dependency: "./components/QuickPanelPreview", forbidden: false },
  { file: customizeScreen, dependency: "@/components/ui", forbidden: false },
  { file: buttonSelection, dependency: "@/components/ui", forbidden: false },
  { file: customizeScreen, dependency: preview, forbidden: true },
  { file: lifecycle, dependency: "@/dev/reset-probe/reset-probe-fixtures", forbidden: true },
  { file: sharedUiAction, dependency: "../../dev/component-gallery/ComponentGalleryScreen", forbidden: true },
  { file: themeTokens, dependency: "../dev/theme-reference/ThemeReferenceScreen", forbidden: true },
  { file: themeTokens, dependency: "@/dev/expo-ui-probe/probe-copy", forbidden: true },
  { file: "src/app/theme-reference.tsx", dependency: reference, forbidden: false },
  { file: "src/app/update-dialog-preview.tsx", dependency: preview, forbidden: false },
  { file: "src/dev/theme-reference/ThemeReferenceScreen.tsx", dependency: "@/theme", forbidden: false },
  { file: "src/dev/play-update-preview/PlayUpdatePreviewScreen.tsx", dependency: "@/features/quick-panel/home/play-update/PlayUpdateDialog", forbidden: false },
  ...[sharedUiAction, lifecycle, featureHeader, "src/app/_layout.tsx", "screenshots/runtime/Layout.tsx", "__tests__/locales.test.ts"]
    .flatMap((file) => ["@/components/ani-ui", "@/components/ani-ui/text", "../ani-ui/button", "@gorhom/bottom-sheet", "@gorhom/bottom-sheet/lib"]
      .map((dependency) => ({ file, dependency, forbidden: true }))),
  { file: themeTokens, dependency: "../features/quick-panel/store/quick-panel-store", forbidden: true },
  { file: themeTokens, dependency: "@/features/quick-panel/model/types", forbidden: true },
  { file: themeTokens, dependency: "../components/ui/AppText", forbidden: true },
  { file: `${feature}/shared/AppGradientBackground.tsx`, dependency: "@/theme", forbidden: false },
  { file: sharedUiAction, dependency: "../../features/quick-panel/store/quick-panel-store", forbidden: true },
  { file: sharedUiAction, dependency: "@/features/quick-panel/store/calibration-storage", forbidden: true },
  { file: sharedUiAction, dependency: "@/features/quick-panel/store/preferences-storage", forbidden: true },
  { file: sharedUiAction, dependency: "@/features/quick-panel/model/types", forbidden: true },
  { file: sharedUiAction, dependency: "zustand", forbidden: true },
  { file: sharedUiAction, dependency: "react-native-mmkv", forbidden: true },
  { file: sharedUiAction, dependency: "expo-router", forbidden: true },
  { file: sharedUiAction, dependency: "@/theme", forbidden: false },
  { file: sharedUiAction, dependency: "./AppText", forbidden: false },
  { file: customizeScreen, dependency: "@/features/quick-panel/store/persistence/storage-instance", forbidden: true },
  { file: featureHeader, dependency: "@/components/ui", forbidden: false },
  { file: model, dependency: "../store/quick-panel-store", forbidden: true },
  { file: model, dependency: "@/features/quick-panel/store/calibration-storage", forbidden: true },
  { file: model, dependency: "../customize/components/ExportSurface", forbidden: true },
  { file: model, dependency: "@/features/quick-panel/calibration/advanced/hooks/useCalibrationSetup", forbidden: true },
  { file: model, dependency: "../../../components/ui/ActionButton", forbidden: true },
  { file: lifecycle, dependency: "../../store/quick-panel-store", forbidden: true },
  { file: lifecycle, dependency: "@/features/quick-panel/store/preferences-storage", forbidden: true },
  { file: lifecycle, dependency: "./useSequentialExport", forbidden: true },
  { file: lifecycle, dependency: "@/features/quick-panel/customize/hooks/useSequentialExport", forbidden: true },
  { file: lifecycle, dependency: "expo-router", forbidden: true },
  { file: lifecycle, dependency: "expo-router/build/hooks", forbidden: true },
  { file: lifecycle, dependency: "zustand", forbidden: true },
  { file: lifecycle, dependency: "zustand/vanilla", forbidden: true },
  { file: `${feature}/store/quick-panel-defaults.ts`, dependency: "./persistence/calibration-codecs", forbidden: true },
  { file: `${feature}/customize/hooks/useCustomizeScreen.ts`, dependency: "@/features/quick-panel/store/persistence/storage-instance", forbidden: true },
  { file: appearanceDraft, dependency: "react", forbidden: true },
  { file: appearanceDraft, dependency: "react-native", forbidden: true },
  { file: appearanceDraft, dependency: "react-native-reanimated", forbidden: true },
  { file: appearanceDraft, dependency: "reanimated-color-picker", forbidden: true },
  { file: appearanceDraft, dependency: "react-i18next", forbidden: true },
  { file: appearanceDraft, dependency: "i18next", forbidden: true },
  { file: appearanceDraft, dependency: "../model/i18n", forbidden: true },
  { file: appearanceDraft, dependency: "../../../../i18next/i18next", forbidden: true },
  { file: appearanceDraft, dependency: "../model/button-identifier-color", forbidden: false },
  { file: appearanceDraft, dependency: "../model/button-identifier-content", forbidden: false },
  { file: "__tests__/export-files.test.ts", dependency: "../src/features/quick-panel/store/persistence/customize-settings-codec", forbidden: true },
  { file: model, dependency: "./button-identifier-color", forbidden: false },
  { file: `${feature}/model/i18n.ts`, dependency: "../../../../i18next/i18next", forbidden: false },
  { file: model, dependency: "@/features/quick-panel/model/button-customize-settings", forbidden: false },
  { file: lifecycle, dependency: "../../model/types", forbidden: false },
  { file: lifecycle, dependency: "../../shared/export-files", forbidden: false },
  { file: `${feature}/customize/hooks/useSequentialExport.ts`, dependency: "expo-router", forbidden: false },
  { file: `${feature}/store/quick-panel-defaults.ts`, dependency: "../calibration/shared/calibration-preset", forbidden: true },
  { file: `${feature}/store/quick-panel-store.ts`, dependency: "../calibration/advanced/advanced-steps", forbidden: true },
  { file: `${feature}/store/quick-panel-transitions.ts`, dependency: "@/features/quick-panel/calibration/advanced/panel-validation", forbidden: true },
  { file: `${feature}/store/calibration-draft.ts`, dependency: "../calibration/shared/calibration-rect", forbidden: true },
  { file: `${feature}/store/calibration-draft.ts`, dependency: "../model/calibration-geometry", forbidden: false },
  { file: `${feature}/store/quick-panel-transitions.ts`, dependency: "../model/calibration-presets", forbidden: false },
  { file: `${feature}/calibration/advanced/hooks/useAdvancedCalibrationScreen.ts`, dependency: "../../../store/calibration-draft", forbidden: false },
  { file: `${feature}/calibration/advanced/hooks/useAdvancedCalibrationScreen.ts`, dependency: "../../../store/quick-panel-store", forbidden: false },
  { file: `${feature}/store/quick-panel-store.ts`, dependency: "./calibration-storage", forbidden: false },
  { file: `${feature}/customize/hooks/useCustomizeScreen.ts`, dependency: "@/features/quick-panel/store/preferences-storage", forbidden: false },
  { file: `${feature}/startup/useStartupResetGate.ts`, dependency: "@/features/quick-panel/store/startup-storage", forbidden: false },
  { file: `${feature}/home/play-update/usePlayUpdate.ts`, dependency: "../../store/launch-storage", forbidden: false },
  { file: `${feature}/home/play-update/usePlayUpdate.ts`, dependency: "../../release/ReleaseAnnouncementContent", forbidden: false },
  { file: `${feature}/store/startup-storage.ts`, dependency: "./persistence/startup-reset-boundary", forbidden: false },
  { file: `${feature}/store/startup-storage.ts`, dependency: "@/features/quick-panel/store/persistence/storage-instance", forbidden: false },
  { file: `${feature}/store/calibration-storage.ts`, dependency: "./persistence/calibration-codecs", forbidden: false },
  { file: `${feature}/store/preferences-storage.ts`, dependency: "./persistence/customize-settings-codec", forbidden: false },
  { file: `${feature}/store/launch-storage.ts`, dependency: "./persistence/storage-instance", forbidden: false },
  { file: `${feature}/store/launch-storage.ts`, dependency: "../release/ReleaseAnnouncementContent", forbidden: true },
  { file: `${feature}/store/preferences-storage.ts`, dependency: "../customize/CustomizeScreen", forbidden: true },
  { file: `${feature}/store/persistence/startup-reset-boundary.ts`, dependency: "../../release/ReleaseAnnouncementContent", forbidden: true },
  { file: `${feature}/store/persistence/calibration-codecs.ts`, dependency: "./customize-settings-codec", forbidden: false },
  { file: `${feature}/startup/StartupResetDialog.tsx`, dependency: "@/features/quick-panel/store/persistence/startup-reset-boundary", forbidden: true },
  { file: `${feature}/startup/StartupResetDialog.tsx`, dependency: "@/components/ui", forbidden: false },
];

const forms = [
  ["import", (dependency: string) => `import '${dependency}';`],
  ["named re-export", (dependency: string) => `export { boundaryValue } from '${dependency}';`],
  ["namespace re-export", (dependency: string) => `export * as boundary from '${dependency}';`],
  ["star re-export", (dependency: string) => `export * from '${dependency}';`],
] as const;
const fixtures = cases.flatMap((testCase) => forms.map(([form, source]) => ({
  ...testCase, name: `${testCase.forbidden ? "rejects" : "allows"} ${form}: ${testCase.file} -> ${testCase.dependency}`,
  source: source(testCase.dependency),
})));
for (const file of [customizeScreen, sharedUiAction, themeTokens]) {
  for (const method of ["require", "import"]) {
    fixtures.push({ file, dependency: reference, forbidden: true,
      name: `rejects ${method}() from the dev tree in ${file}`, source: `${method}("${reference}");` });
  }
}
for (const dependency of ["@/components/ani-ui", "@/components/ani-ui/text", "@gorhom/bottom-sheet"]) {
  fixtures.push({ file: "screenshots/transformer.cjs", dependency, forbidden: true,
    name: "rejects retired CommonJS dependency " + dependency, source: `require("${dependency}");` });
}
fixtures.push({ file: model, dependency: "@react-native-vector-icons/lucide", forbidden: false,
  name: "allows the model's type-only Lucide dependency",
  source: "import type { LucideIconName } from '@react-native-vector-icons/lucide'; export type Icon = LucideIconName;" });
fixtures.push({ file: lifecycle, dependency: "../../store/quick-panel-defaults", forbidden: true,
  name: "rejects lifecycle type imports from the store",
  source: "import type { QuickPanelStateData } from '../../store/quick-panel-defaults'; export type State = QuickPanelStateData;" });
fixtures.push({ file: model, dependency: "../store/calibration-storage", forbidden: true,
  name: "rejects model type re-exports from the store",
  source: "export type { SavedCalibrations } from '../store/calibration-storage';" });
fixtures.push({ file: lifecycle, dependency: "zustand", forbidden: true,
  name: "rejects lifecycle type imports from Zustand",
  source: "export type { StoreApi } from 'zustand';" });
fixtures.push({ file: themeTokens, dependency: "../app/_layout", forbidden: true,
  name: "rejects default import from app routes in theme",
  source: "import RootLayout from '../app/_layout'; export const layout = RootLayout;" });
fixtures.push({ file: sharedUiAction, dependency: "zustand", forbidden: true,
  name: "rejects shared UI type imports from Zustand",
  source: "export type { StoreApi } from 'zustand';" });
fixtures.push({ file: sharedUiAction, dependency: "../../app/_layout", forbidden: true,
  name: "rejects default import from app routes in shared UI",
  source: "import RootLayout from '../../app/_layout'; export const layout = RootLayout;" });

interface StyleRuleCase {
  name: string;
  file: string;
  source: string;
  ruleId: string;
  forbidden: boolean;
}

const styleRuleCases: StyleRuleCase[] = [
  {
    name: "rejects useMemo import from react",
    file: sharedUiAction,
    source: "import { useMemo } from 'react'; export const fn = useMemo;",
    ruleId: "no-restricted-imports",
    forbidden: true,
  },
  {
    name: "rejects useCallback import from react",
    file: sharedUiAction,
    source: "import { useCallback } from 'react'; export const fn = useCallback;",
    ruleId: "no-restricted-imports",
    forbidden: true,
  },
  {
    name: "rejects memo import from react",
    file: sharedUiAction,
    source: "import { memo } from 'react'; export const fn = memo;",
    ruleId: "no-restricted-imports",
    forbidden: true,
  },
  {
    name: "rejects React.memo member usage",
    file: featureHeader,
    source: "import React from 'react'; export const C = React.memo(function Demo() { return null; });",
    ruleId: "no-restricted-syntax",
    forbidden: true,
  },
  {
    name: "rejects React.useMemo member usage",
    file: featureHeader,
    source: "import React from 'react'; export const useV = () => React.useMemo(() => 1, []);",
    ruleId: "no-restricted-syntax",
    forbidden: true,
  },
  {
    name: "rejects React.useCallback member usage",
    file: featureHeader,
    source: "import React from 'react'; export const useF = () => React.useCallback(() => 1, []);",
    ruleId: "no-restricted-syntax",
    forbidden: true,
  },
  {
    name: "allows useState import from react",
    file: sharedUiAction,
    source: "import { useState } from 'react'; export const fn = useState;",
    ruleId: "no-restricted-imports",
    forbidden: false,
  },
  {
    name: "rejects Image import from react-native",
    file: featureHeader,
    source: "import { Image } from 'react-native'; export const Img = Image;",
    ruleId: "no-restricted-imports",
    forbidden: true,
  },
  {
    name: "allows Image import from expo-image",
    file: featureHeader,
    source: "import { Image } from 'expo-image'; export const Img = Image;",
    ruleId: "no-restricted-imports",
    forbidden: false,
  },
  {
    name: "rejects explicit any in TypeScript files",
    file: model,
    source: "export const value: any = 1;",
    ruleId: "@typescript-eslint/no-explicit-any",
    forbidden: true,
  },
  {
    name: "rejects direct useQuickPanelStore.setState in production source files",
    file: `${feature}/image-import/useImageImport.ts`,
    source:
      "import { useQuickPanelStore } from '../store/quick-panel-store'; export const reset = () => useQuickPanelStore.setState({ isProcessingImage: false });",
    ruleId: "no-restricted-syntax",
    forbidden: true,
  },
  {
    name: "allows useQuickPanelStore.setState in Jest test files",
    file: "__tests__/quick-panel-transitions.test.ts",
    source:
      "import { useQuickPanelStore } from '@/features/quick-panel/store/quick-panel-store'; export const reset = () => useQuickPanelStore.setState({ isProcessingImage: false });",
    ruleId: "no-restricted-syntax",
    forbidden: false,
  },
  {
    name: "allows unknown in TypeScript files",
    file: model,
    source: "export const value: unknown = 1;",
    ruleId: "@typescript-eslint/no-explicit-any",
    forbidden: false,
  },
];

let results: LintMessage[][];
let styleResults: LintMessage[][];
let cycleResults: LintMessage[][];
beforeAll(() => {
  // Load the actual flat config in Node, outside Jest's module loader/VM.
  const runner = `
    const { ESLint } = require('eslint');
    const fs = require('node:fs');
    const path = require('node:path');
    (async () => {
      const eslint = new ESLint();
      const { boundaryFixtures, styleFixtures } = JSON.parse(fs.readFileSync(0, 'utf8'));
      const runBatch = async (items) => {
        const out = [];
        for (const fixture of items) {
          const [result] = await eslint.lintText(fixture.source, { filePath: path.resolve(fixture.file) });
          out.push(result.messages);
        }
        return out;
      };
      const payload = {
        boundaryResults: await runBatch(boundaryFixtures),
        styleResults: await runBatch(styleFixtures),
      };
      // Cycle detection reads both ends from disk when building the import graph.
      const dir = fs.mkdtempSync(path.resolve('__tests__/eslint-cycle-'));
      try {
        const a = path.join(dir, 'a.tsx');
        const b = path.join(dir, 'b.ts');
        const leaf = path.join(dir, 'leaf.ts');
        fs.writeFileSync(a, 'import { b } from "./b"; export function a() { return b(); }');
        fs.writeFileSync(b, 'import { a } from "./a"; export function b() { return a(); }');
        fs.writeFileSync(leaf, 'import { a } from "./a"; export const useA = a;');
        payload.cycleResults = [];
        for (const file of [a, b, leaf]) {
          const [result] = await eslint.lintFiles([file]);
          payload.cycleResults.push(result.messages);
        }
      } finally {
        fs.rmSync(dir, { recursive: true, force: true });
      }
      process.stdout.write(JSON.stringify(payload));
    })().catch(error => { console.error(error); process.exitCode = 1; });
  `;
  const parsed = JSON.parse(execFileSync(process.execPath, ["-e", runner], {
    cwd: path.resolve(__dirname, ".."),
    input: JSON.stringify({ boundaryFixtures: fixtures, styleFixtures: styleRuleCases }),
    encoding: "utf8",
  })) as { boundaryResults: LintMessage[][]; styleResults: LintMessage[][]; cycleResults: LintMessage[][] };
  results = parsed.boundaryResults;
  styleResults = parsed.styleResults;
  cycleResults = parsed.cycleResults;
}, 30000);

test("rejects both directions of a TS/TSX cycle but allows a one-way consumer", () => {
  const cycle = expect.objectContaining({ ruleId: "import/no-cycle", severity: 2 });
  expect(cycleResults).toEqual([[cycle], [cycle], []]);
});

test.each(fixtures.map((fixture, index) => ({ ...fixture, index })))("$name", ({ dependency, forbidden, index }) => {
  const messages = results[index];
  const boundaryRules = ["import/no-restricted-paths", "no-restricted-imports", "no-restricted-modules"];
  // Deleted modules also produce resolution errors. Require the independent boundary violation below.
  const retired = dependency.includes("ani-ui") || dependency.startsWith("@gorhom/");
  const unexpected = messages.filter(({ ruleId, severity }) => severity === 2
    && !(retired && ruleId === "import/no-unresolved") && !boundaryRules.includes(ruleId ?? ""));
  expect(unexpected).toEqual([]);
  const boundaryMessages = messages.filter(({ ruleId }) => boundaryRules.includes(ruleId ?? ""));
  if (forbidden) {
    expect(boundaryMessages.length).toBeGreaterThanOrEqual(1);
  } else {
    expect(boundaryMessages).toHaveLength(0);
  }
});

test.each(styleRuleCases.map((testCase, index) => ({ ...testCase, index })))(
  "$name",
  ({ ruleId, forbidden, index }) => {
    const messages = styleResults[index];
    const unexpected = messages.filter(
      ({ ruleId: id, severity }) => severity === 2 && id !== ruleId,
    );
    expect(unexpected).toEqual([]);
    const matches = messages.filter(({ ruleId: id }) => id === ruleId);
    if (forbidden) {
      expect(matches.length).toBeGreaterThanOrEqual(1);
    } else {
      expect(matches).toHaveLength(0);
    }
  },
);
