// Opt-in Metro server only. Keep the app's route graph and production source unchanged.
const path = require("node:path");
const expo = require("@expo/metro-config/babel-transformer");

const substitutes = {
  "node_modules/expo-router/entry.js": "entry",
  "src/app/_layout.tsx": "Layout",
  "src/features/quick-panel/image-import/pick-image-from-library.ts": "picker",
  "src/features/quick-panel/customize/services/good-lock-link.ts": "external",
  "src/features/quick-panel/customize/services/export-files.ts": "exports",
};

const fields = {
  SelectModeScreen: ["isHelpOpen"],
  useAdvancedCalibrationScreen: ["phase", "grid"],
  useCombinedCalibrationScreen: ["phase", "grid"],
  CalibrationFlow: ["isGridHelpOpen", "isHelpOpen"],
  useCalibrationSetup: ["isLeaveDialogOpen"],
  HelpSheetZoomImage: ["isOpen"],
  ButtonPanelSelection: ["query", "pendingCustomLabel"],
  CustomizeScreen: ["isHelpOpen", "identifiers"],
  CustomizePreviewSection: ["isAppearanceDialogOpen", "isPositionSheetOpen"],
  ButtonAppearanceSheet: ["focusedIndex", "isOverallPreviewOpen"],
  useButtonAppearanceDraft: ["activeTab", "selectedPart", "isHexEditing", "hexText", "hexError"],
  useGoodLockLink: ["isOpeningGoodLock", "isGoodLockDialogOpen", "isOpeningSamsungStore"],
  useAdvancedPanelCommitGate: ["isPanelGesturePending"],
};

// Only initial values are supplied. The original hook, effects and event handlers still run.
function seedPlugin({ types: t }, { file }) {
  return {visitor: {
    VariableDeclarator({ node }) {
      const field = node.id.elements?.[0]?.name;
      if (!fields[file]?.includes(field) || node.init?.callee?.name !== "useState") return;
      const args = [t.stringLiteral(field), node.init.arguments[0]];
      if (file === "HelpSheetZoomImage") args.push(t.identifier("source"));
      node.init.arguments[0] = t.callExpression(
        t.memberExpression(t.identifier("globalThis"), t.identifier("__qpbcInitial")), args);
    },
    JSXOpeningElement({ node }) {
      if (file === "HelpSheetZoomImage" && node.name.name === "Pressable" &&
          node.attributes.some(a=>a.value?.expression?.name==="closePreview")) {
        node.attributes.push(t.jsxAttribute(t.jsxIdentifier("accessibilityLabel"),t.stringLiteral("Expanded tutorial")));
      }
      if (!["TextInput","Input"].includes(node.name.name)) return;
      if (file !== "ButtonPanelSelection" && file !== "ButtonAppearanceHexEditor") return;
      node.attributes.push(t.jsxAttribute(t.jsxIdentifier("importantForAutofill"), t.stringLiteral("no")));
      if (!node.attributes.some(a => a.name?.name === "autoCorrect")) {
        node.attributes.push(t.jsxAttribute(t.jsxIdentifier("autoCorrect"), t.jsxExpressionContainer(t.booleanLiteral(false))));
      }
    },
  }};
}

module.exports = {
  getCacheKey: options => expo.getCacheKey(options) + require("node:crypto").createHash("sha256")
    .update(require("node:fs").readFileSync(module.filename)).digest("hex"),
  transform(input) {
    if (!input.options.dev || input.options.platform !== "android") return expo.transform(input);
    const name = path.relative(input.options.projectRoot, path.resolve(input.options.projectRoot, input.filename)).replaceAll("\\", "/");
    const file = path.parse(name).name;
    const redirect = substitutes[name];
    if (redirect) {
      const target = path.relative(path.dirname(name), "screenshots/runtime/" + redirect).replaceAll("\\", "/");
      const src = redirect === "entry" ? 'import "' + target + '";' :
        redirect === "Layout" ? 'export {default} from "' + target + '";' : 'export * from "' + target + '";';
      return expo.transform({...input, src});
    }
    if (!name.startsWith("src/features/quick-panel/")) return expo.transform(input);
    if (file === "storage" || file === "storage-instance") {
      const src = input.src.replace(/["']react-native-mmkv["']/g, '"' +
        path.relative(path.dirname(name), "screenshots/runtime/memory").replaceAll("\\", "/") + '"');
      if (src===input.src) throw new Error("Review capture storage isolation for "+name);
      return expo.transform({...input, src});
    }
    if (input.src.includes("react-native-mmkv")) throw new Error("Unisolated preferences in "+name);
    // Constrain only the dev sheet and its responsive picker, never the phone display.
    if (file === "ButtonAppearanceSheetFrame") {
      const src = input.src.replace("maxWidth: 520", "maxWidth: globalThis.__qpbcInitial('appearanceWidth', 520)");
      return expo.transform({...input, src});
    }
    if (file === "ButtonAppearanceColorControls" || file === "ButtonAppearancePresetCards") {
      const src = input.src.replace("width < 360", "globalThis.__qpbcInitial('appearanceWidth', width) < 360");
      return expo.transform({...input, src});
    }
    if (file === "useCustomizePreviewImage") {
      const src = input.src.replace("if (!image) {", "if (!image || globalThis.__qpbcInitial('holdPreview', false)) {");
      return expo.transform({...input, src});
    }
    return fields[file] || file === "ButtonAppearanceHexEditor"
      ? expo.transform({...input, plugins: [[seedPlugin, {file}], ...input.plugins ?? []]})
      : expo.transform(input);
  },
};
