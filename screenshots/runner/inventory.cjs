const fs = require("node:fs");
const { createHash } = require("node:crypto");
const { inventory, flows, locales, colorSchemes } = require("../inventory.ts");
const { translate } = require("./actions.cjs");
const { destination } = require("./identity.cjs");

const feature = "src/features/quick-panel";
const devOwners = {
  "/theme-reference": "src/dev/theme-reference/ThemeReferenceScreen",
  "/expo-ui-probe": "src/dev/expo-ui-probe/ExpoUiProbeScreen",
  "/component-gallery": "src/dev/component-gallery/ComponentGalleryScreen",
  "/reset-probe": "src/dev/reset-probe/ResetProbeScreen",
  "/update-dialog-preview": "src/dev/play-update-preview/PlayUpdatePreviewScreen",
};
// Only the update preview has an automated scene (S04).
const owners = {
  "/": feature + "/home/LandingScreen",
  "/select-mode": feature + "/select-mode/SelectModeScreen",
  "/advanced-calibration": feature + "/calibration/advanced/AdvancedCalibrationScreen",
  "/customize": feature + "/customize/CustomizeScreen",
  "/result": feature + "/result/ResultScreen",
  "/update-dialog-preview": devOwners["/update-dialog-preview"],
};
const combined = feature + "/calibration/advanced/combined/CombinedCalibrationScreen";
const resultModules = {
  panel: feature + "/result/components/ExportSuccessPanel.tsx",
  tile: feature + "/result/components/ExportNumberedTile.tsx",
  dialog: feature + "/result/components/GoodLockUnavailableDialog.tsx",
  handoff: feature + "/result/useGoodLockLink.ts",
  links: feature + "/result/services/good-lock-link.ts",
};
const surfaces = {
  ReleaseAnnouncementDialog: "O01",
  ModeHelpSheet: "O02",
  OuterCropHelpSheet: "O03",
  AdvancedGridSheet: "O04",
  PanelAlignmentHelpSheet: "O05",
  PanelReviewHelpSheet: "O06",
  CustomizeImagePlacementHelpSheet: "O07",
  CalibrationAreaPreviewOverlay: "O09",
  CustomButtonIconDialog: "O10",
  AdvancedCalibrationLeaveDialog: "O11",
  ButtonPositionSheet: "C05",
  ButtonAppearanceSheet: "O12",
  ButtonAppearanceOverallPreviewOverlay: "O13",
  ExportProgressOverlay: "loading",
  ExportFailureDialog: "error",
  GoodLockUnavailableDialog: "O14",
  PlayUpdateDialog: "O15",
  PlayUpdateSuccessDialog: "O15",
  StartupResetDialog: "O16",
};
function fingerprint() {
  const hash = createHash("sha256");
  const sources = ["src", "i18next", "screenshots/runtime", "screenshots/fixtures"].flatMap((dir) =>
    fs
      .readdirSync(dir, { recursive: true })
      .map((file) => dir + "/" + file.replaceAll("\\", "/"))
      .filter((file) => fs.statSync(file).isFile() && !file.includes("__tests__/")),
  );
  for (const file of [
    ...sources,
    "screenshots/transformer.cjs",
    "app.json",
    "global.css",
    "metro.config.js",
    "package-lock.json",
  ].sort()) {
    hash.update(file).update("\0").update(fs.readFileSync(file)).update("\0");
  }
  return hash.digest("hex");
}
function audit() {
  const routes = fs
    .readdirSync("src/app", { recursive: true })
    .map((f) => f.replaceAll("\\", "/"))
    .filter((name) => /\.[jt]sx?$/.test(name) && !name.endsWith("_layout.tsx"))
    .map((name) => "/" + name.replace(/\.[jt]sx?$/, "").replace(/^index$/, ""));
  const rows = fs.readFileSync("docs/screen-inventory.md", "utf8").matchAll(/^\| ([A-Z]\d{2}) \|/gm);
  for (const [, code] of rows) {
    if (["D01", "D02", "O08"].includes(code)) continue; // Frozen legacy references only.
    if (!inventory.some((scene) => scene.inventory === code))
      throw new Error("Missing inventory row " + code);
  }
  const sourceFiles = (root) => fs
    .readdirSync(root, { recursive: true })
    .map((f) => root + "/" + f.replaceAll("\\", "/"))
    .filter((file) => /\.tsx?$/.test(file) && !file.includes("__tests__"));
  const files = sourceFiles(feature);
  const screens = [...files, ...sourceFiles("src/dev")]
    .filter((file) => file.endsWith("Screen.tsx")).map((file) => file.slice(0, -4));
  const errors = {};
  for (const file of files) {
    const src = fs.readFileSync(file, "utf8");
    for (const key of new Set(src.match(/\berrors\.\w+/g) ?? [])) {
      const covered = inventory.some((scene) => scene.expect === key ||
        (([
          "setup.failed",
          "@fix",
          "advancedCalibration.overlapPill",
          "export.captureFailedTitle",
          "export.galleryFailedTitle",
          "export.permissionDeniedTitle",
        ].includes(scene.expect)) &&
          "errors." + scene.error === key));
      if (!covered) throw new Error("Missing error " + key);
      (errors[key] ??= []).push(file);
    }
  }
  const overlays = files
    .filter((f) => /(Sheet|Dialog|Overlay|ZoomImage)\.tsx$/.test(f) && !f.includes("__tests__"))
    .map((f) => f.split("/").pop().replace(".tsx", ""));
  const embedded = [
    "AdvancedSnapGridOverlay",
    "ButtonIdentifierOverlay",
    "PanelOverlay",
  ];
  const allOwners = { ...owners, ...devOwners };
  const unmapped = [
    ...Object.values(resultModules).filter((file) => !files.includes(file)),
    ...[...Object.keys(allOwners), "/calibration"].filter((route) => !routes.includes(route)),
    ...Object.values(allOwners).filter((owner) => !screens.includes(owner)),
    ...embedded.filter((name) => !overlays.includes(name)),
    ...screens.filter((file) => ![...Object.values(allOwners), combined].includes(file)),
    ...routes.filter((r) => r !== "/calibration" && !allOwners[r]),
    ...overlays.filter((o) => !surfaces[o] && !embedded.includes(o)),
  ];
  if (unmapped.length) throw new Error("Audit new screens before capture: " + unmapped.join(", "));
  for (const route of Object.keys(owners)) {
    if (!inventory.some((s) => destination(s) === route))
      throw new Error("Stale route " + route);
  }
  if (!screens.includes(combined)) throw new Error("Missing Combined screen");
  for (const [surface, code] of Object.entries(surfaces)) {
    if (!overlays.includes(surface) || !inventory.some((scene) => scene.inventory === code))
      throw new Error("Unmapped " + surface);
  }
  for (const locale of locales) {
    const t = translate(locale);
    for (const scene of inventory) if (!scene.expect.startsWith("@")) t(scene.expect);
  }
  if (new Set(inventory.map((scene) => scene.id)).size !== inventory.length)
    throw new Error("Duplicate scenario ID");
  for (const scene of inventory) {
    if (!owners[scene.route] || !/^[\w-]+$/.test(scene.id)) throw new Error("Invalid scenario " + scene.id);
  }
  return {
    owners,
    resultModules,
    developmentRoutes: Object.keys(devOwners),
    devOwners,
    screens,
    errors,
    destinations: Object.fromEntries(
      inventory.map((scene) => {
        const route = destination(scene);
        const owner =
          route === "/advanced-calibration" && scene.flow === "combined" ? combined : owners[route];
        return [scene.id, { route, owner }];
      }),
    ),
    surfaces,
    embedded,
    locales,
    colorSchemes,
    journeys: flows.flatMap((flow) => ["new", "saved"].map((kind) => flow + "-journey-" + kind)),
    exclusions: [
      "Retired /calibration redirects to /select-mode",
      "System photo picker",
      "System permission prompts",
      "Good Lock and Store apps",
      "Production-only build label",
      "Native startup splash",
      "Dev-only /theme-reference foundation probe",
      "Dev-only /expo-ui-probe Android interaction probe",
      "Dev-only /component-gallery shared 2.0 UI gallery",
      "Dev-only /reset-probe 1.x to 2.x reset fixture probe",
    ],
    scenes: inventory,
  };
}
module.exports = { audit, fingerprint };
if (require.main === module) {
  const data = audit();
  fs.mkdirSync(".screenshot-results", { recursive: true });
  fs.writeFileSync(".screenshot-results/inventory.json", JSON.stringify(data, null, 2));
  console.log(
    data.scenes.length,
    "scenarios and",
    data.journeys.length,
    "journeys in .screenshot-results/inventory.json",
  );
}
