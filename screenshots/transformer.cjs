// Opt-in Metro server only. Keep the app's route graph and production source unchanged.
const path = require("node:path");
const expo = require("@expo/metro-config/babel-transformer");

const substitutes = {
  "node_modules/expo-router/entry.js": "entry",
  "src/app/_layout.tsx": "Layout",
  "src/features/quick-panel/image-import/pick-image-from-library.ts": "picker",
  "src/features/quick-panel/result/services/good-lock-link.ts": "external",
  "src/features/quick-panel/shared/export-files.ts": "exports",
};

const mmkvModules = new Set([
  "src/features/quick-panel/store/launch-storage.ts",
  "src/features/quick-panel/store/persistence/storage-instance.ts",
  "src/features/quick-panel/store/preferences-storage.ts",
]);

const fields = {
  SelectModeScreen: ["isHelpOpen"],
  useAdvancedCalibrationScreen: ["phase", "grid"],
  useCombinedCalibrationScreen: ["phase", "grid"],
  CalibrationFlow: ["isGridHelpOpen", "isHelpOpen"],
  useCalibrationSetup: ["isLeaveDialogOpen"],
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
    Program(program) {
      if (!fields[file]) return;
      const missing = new Set(fields[file]);
      // Visit the original bindings before Babel can lower array destructuring.
      program.traverse({
        VariableDeclarator({ node }) {
          const field = node.id.elements?.[0]?.name;
          const call = node.init;
          if (!fields[file].includes(field) || !t.isCallExpression(call) ||
              !t.isIdentifier(call.callee, { name: "useState" }) ||
              !t.isExpression(call.arguments[0])) return;
          call.arguments[0] = t.callExpression(
            t.memberExpression(t.identifier("globalThis"), t.identifier("__qpbcInitial")),
            [t.stringLiteral(field), call.arguments[0]],
          );
          missing.delete(field);
        },
      });
      if (missing.size) {
        throw new Error("Capture " + file + ": missing useState seeds for " + [...missing].join(", "));
      }
    },
    JSXOpeningElement({ node }) {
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
    function patch(expected, replacement) {
      const src = input.src.replace(expected, replacement);
      if (src === input.src) throw new Error("Capture " + name + ": missing source match for " + expected);
      return expo.transform({...input, src});
    }
    if (mmkvModules.has(name)) {
      const memory = path.relative(path.dirname(name), "screenshots/runtime/memory").replaceAll("\\", "/");
      return patch(/["']react-native-mmkv["']/g, '"' + memory + '"');
    }
    if (input.src.includes("react-native-mmkv")) throw new Error("Unisolated preferences in "+name);
    // Constrain only the dev sheet and its responsive picker, never the phone display.
    if (file === "ButtonAppearanceSheetFrame") {
      return patch("maxWidth: 520", "maxWidth: globalThis.__qpbcInitial('appearanceWidth', 520)");
    }
    if (file === "ButtonAppearanceColorControls" || file === "ButtonAppearancePresetCards") {
      return patch("width < 360", "globalThis.__qpbcInitial('appearanceWidth', width) < 360");
    }
    if (file === "useCustomizePreviewImage") {
      // Only the effect returns void. The later render guard must remain unchanged.
      return patch(/if \(!image\) \{(?=\s*return;)/, "if (!image || globalThis.__qpbcInitial('holdPreview', false)) {");
    }
    return fields[file] || file === "ButtonAppearanceHexEditor"
      ? expo.transform({...input, plugins: [[seedPlugin, {file}], ...input.plugins ?? []]})
      : expo.transform(input);
  },
};
