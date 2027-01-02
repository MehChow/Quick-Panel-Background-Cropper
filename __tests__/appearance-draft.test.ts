/** @jest-environment node */
import {
  applyAppearanceQuickPreset,
  cancelAppearanceOpacityMatch,
  closeAppearanceHexEditor,
  commitAppearanceOpacity,
  commitAppearancePickerColor,
  confirmAppearanceHexEditor,
  createAppearanceDraft,
  getAppearanceEditedPart,
  getAppearanceHexPreviewColor,
  getAppearancePickerValue,
  getConfirmedAppearance,
  getLiveAppearanceOpacities,
  openAppearanceHexEditor,
  restoreAppearanceDefaults,
  selectAppearancePart,
  selectAppearanceTab,
  startAppearanceOpacityMatch,
  undoAppearanceDefaults,
  undoAppearanceOpacityMatch,
  updateAppearanceHexText,
} from "@/features/quick-panel/customize/appearance-draft";
import {
  defaultButtonIdentifierAppearance,
  type ButtonIdentifierAppearance,
} from "@/features/quick-panel/model/button-identifier-color";

const mixedAppearance: ButtonIdentifierAppearance = {
  circle: { color: "#D5BDF7", opacity: 82 },
  icon: { color: "#2E1C45", opacity: 100 },
  label: { color: "#FFDAA8", opacity: 95 },
};

const savedAppearance: ButtonIdentifierAppearance = {
  circle: { color: "#FFFFFF", opacity: 72 },
  icon: { color: "#13767F", opacity: 72 },
  label: { color: "#FFFFFF", opacity: 72 },
};

describe("appearance-draft pure transitions", () => {
  it("initializes cloned state, applies capture seeds and clamps label in icon mode", () => {
    const source: ButtonIdentifierAppearance = {
      circle: { color: "#112233", opacity: 50 },
      icon: { color: "#445566", opacity: 60 },
      label: { color: "#778899", opacity: 70 },
    };
    const draft = createAppearanceDraft(source, "icon", {
      activeTab: "parts",
      selectedPart: "label",
      isHexEditing: true,
      hexText: "#12",
      hexInvalid: true,
    });

    source.circle.color = "#000000";
    expect(draft.appearance.circle.color).toBe("#112233");
    expect(draft.selectedPart).toBe("circle");
    expect(getAppearanceEditedPart(draft)).toBe("circle");
    expect(draft.isHexEditing).toBe(true);
    expect(draft.hexText).toBe("#12");
    expect(draft.hexInvalid).toBe(true);

    const confirmed = getConfirmedAppearance(draft);
    confirmed.icon.color = "#FFFFFF";
    expect(draft.appearance.icon.color).toBe("#445566");
  });

  it("switches Quick vs Parts tabs, syncs edited part and retires only pending match", () => {
    let draft = createAppearanceDraft(mixedAppearance, "both");
    expect(getAppearanceEditedPart(draft)).toBe("icon");
    expect(draft.hexText).toBe("#2E1C45");

    // Pending match cancels when leaving Quick tab
    draft = startAppearanceOpacityMatch(draft);
    expect(draft.match).toBe("pending");
    draft = selectAppearanceTab(draft, "parts");
    expect(draft.activeTab).toBe("parts");
    expect(getAppearanceEditedPart(draft)).toBe("circle");
    expect(draft.hexText).toBe("#D5BDF7");
    expect(draft.match).toBeNull();

    // Selecting the active tab is a referential no-op
    expect(selectAppearanceTab(draft, "parts")).toBe(draft);

    // Recorded match snapshot survives a Quick -> Parts -> Quick round trip with no Parts opacity edit
    draft = selectAppearanceTab(draft, "quick");
    draft = startAppearanceOpacityMatch(draft);
    draft = commitAppearanceOpacity(draft, 70);
    expect(draft.match).toEqual({ circle: 82, icon: 100, label: 95 });
    draft = selectAppearanceTab(draft, "parts");
    draft = selectAppearancePart(draft, "label");
    expect(draft.hexText).toBe("#FFDAA8");
    draft = selectAppearanceTab(draft, "quick");
    expect(draft.match).toEqual({ circle: 82, icon: 100, label: 95 });
    expect(draft.hexText).toBe("#2E1C45");
  });

  it("preserves hidden label color, opacity and HSV in Icon mode across presets, opacity and defaults", () => {
    const initial: ButtonIdentifierAppearance = {
      circle: { color: "#D5BDF7", opacity: 82 },
      icon: { color: "#13767F", opacity: 100 },
      label: { color: "#FFDAA8", opacity: 95 },
    };
    let draft = createAppearanceDraft(initial, "icon");
    const initialLabelHsv = { ...draft.hsv.label };

    // Label part selection clamps to circle
    draft = selectAppearanceTab(draft, "parts");
    draft = selectAppearancePart(draft, "label");
    expect(draft.selectedPart).toBe("circle");
    expect(getAppearanceEditedPart(draft)).toBe("circle");

    // Quick preset leaves hidden label untouched
    draft = selectAppearanceTab(draft, "quick");
    draft = applyAppearanceQuickPreset(draft, "light");
    expect(draft.appearance.circle.color).toBe("#FFFFFF");
    expect(draft.appearance.label).toEqual(initial.label);
    expect(draft.hsv.label).toEqual(initialLabelHsv);

    // Quick opacity live preview and commit leave hidden label untouched
    expect(getLiveAppearanceOpacities(draft, 64)).toEqual({
      circle: 64,
      icon: 64,
      label: 95,
    });
    draft = startAppearanceOpacityMatch(draft);
    draft = commitAppearanceOpacity(draft, 64);
    expect(draft.appearance).toEqual({
      circle: { color: "#FFFFFF", opacity: 64 },
      icon: { color: "#13767F", opacity: 64 },
      label: { color: "#FFDAA8", opacity: 95 },
    });

    // Quick restore defaults leaves hidden label and its HSV untouched
    draft = restoreAppearanceDefaults(draft);
    expect(draft.appearance).toEqual({
      circle: defaultButtonIdentifierAppearance.circle,
      icon: defaultButtonIdentifierAppearance.icon,
      label: initial.label,
    });
    expect(draft.hsv.label).toEqual(initialLabelHsv);
  });

  it("preserves HSV hue and saturation at zero brightness across picker, HEX and part switches", () => {
    let draft = createAppearanceDraft(savedAppearance, "both");
    draft = selectAppearanceTab(draft, "parts");
    draft = selectAppearancePart(draft, "icon");
    expect(getAppearancePickerValue(draft)).toBe("#13767F");

    // Picker drag to 0% brightness with explicit hue/saturation
    draft = commitAppearancePickerColor(draft, "#000000", "hsv(185, 85%, 0%)");
    expect(draft.appearance.icon.color).toBe("#000000");
    expect(draft.hsv.icon).toEqual({ h: 185, s: 85, v: 0 });
    expect(getAppearancePickerValue(draft)).toBe("hsv(185, 85%, 0%)");

    // Switching away and back retains the zero-brightness HSV string
    draft = selectAppearancePart(draft, "circle");
    expect(getAppearancePickerValue(draft)).toBe("#FFFFFF");
    draft = selectAppearancePart(draft, "icon");
    expect(getAppearancePickerValue(draft)).toBe("hsv(185, 85%, 0%)");

    // Collapsed hsv(0, 0%, 0%) or missing HSV at #000000 keeps prior hue/saturation
    draft = commitAppearancePickerColor(draft, "#000000", "hsv(0, 0%, 0%)");
    expect(draft.hsv.icon).toEqual({ h: 185, s: 85, v: 0 });
    draft = commitAppearancePickerColor(draft, "#000000", null);
    expect(draft.hsv.icon).toEqual({ h: 185, s: 85, v: 0 });

    // Confirming #000000 in HEX also preserves the part's prior hue/saturation
    draft = selectAppearancePart(draft, "label");
    draft = openAppearanceHexEditor(draft);
    draft = updateAppearanceHexText(draft, "#13767F");
    draft = confirmAppearanceHexEditor(draft);
    const cyanHsv = { ...draft.hsv.label };
    draft = openAppearanceHexEditor(draft);
    draft = updateAppearanceHexText(draft, "#000000");
    expect(draft.appearance.label.color).toBe("#13767F");
    draft = confirmAppearanceHexEditor(draft);
    expect(draft.hsv.label).toEqual({ h: cyanHsv.h, s: cyanHsv.s, v: 0 });
    expect(getAppearancePickerValue(draft)).toMatch(/^hsv\(\d+, \d+%, 0%\)$/);

    // Invalid picker hex falls back to current color
    draft = commitAppearancePickerColor(draft, "not-a-color", "hsv(200, 50%, 60%)");
    expect(draft.appearance.label.color).toBe("#000000");
    expect(draft.hsv.label).toEqual({ h: 200, s: 50, v: 60 });
  });

  it("keeps HEX edits transactional until confirm, previews valid swatches live and discards on cancel", () => {
    let draft = createAppearanceDraft(defaultButtonIdentifierAppearance, "both");
    draft = selectAppearanceTab(draft, "parts");
    draft = openAppearanceHexEditor(draft);
    expect(draft.isHexEditing).toBe(true);
    expect(draft.hexText).toBe("#666666");
    expect(draft.hexInvalid).toBe(false);
    expect(getAppearanceHexPreviewColor(draft)).toBe("#666666");

    // Invalid input flags hexInvalid, keeps last valid preview swatch, and blocks confirm
    draft = updateAppearanceHexText(draft, "#D5BF");
    expect(draft.hexInvalid).toBe(true);
    expect(draft.hexText).toBe("#D5BF");
    expect(draft.appearance.circle.color).toBe("#666666");
    expect(getAppearanceHexPreviewColor(draft)).toBe("#666666");
    expect(confirmAppearanceHexEditor(draft)).toBe(draft);

    // Valid input updates the preview swatch without mutating appearance until confirmed
    draft = updateAppearanceHexText(draft, "  d5bdf7 ");
    expect(draft.hexInvalid).toBe(false);
    expect(draft.hexText).toBe("  d5bdf7 ");
    expect(getAppearanceHexPreviewColor(draft)).toBe("#D5BDF7");
    expect(draft.appearance.circle.color).toBe("#666666");

    // Cancelling discards even a valid typed HEX color and reverts hexText
    draft = closeAppearanceHexEditor(draft);
    expect(draft.isHexEditing).toBe(false);
    expect(draft.hexInvalid).toBe(false);
    expect(draft.hexText).toBe("#666666");
    expect(draft.appearance.circle.color).toBe("#666666");
    expect(closeAppearanceHexEditor(draft)).toBe(draft);

    // Confirming normalizes lowercase/unprefixed HEX, updates appearance and closes only HEX editing
    draft = openAppearanceHexEditor(draft);
    draft = updateAppearanceHexText(draft, "  d5bdf7 ");
    draft = confirmAppearanceHexEditor(draft);
    expect(draft.isHexEditing).toBe(false);
    expect(draft.hexInvalid).toBe(false);
    expect(draft.hexText).toBe("#D5BDF7");
    expect(draft.appearance.circle.color).toBe("#D5BDF7");
  });

  it("enforces Match opacity pending, no-op, undo and Parts clearing invariants", () => {
    let draft = createAppearanceDraft(mixedAppearance, "both");

    // Starting match on uniform opacities or in Parts is a no-op
    const uniform = createAppearanceDraft(defaultButtonIdentifierAppearance, "both");
    expect(startAppearanceOpacityMatch(uniform)).toBe(uniform);
    const inParts = selectAppearanceTab(draft, "parts");
    expect(startAppearanceOpacityMatch(inParts)).toBe(inParts);

    // Pending match keeps mixed values on live no-op and commit no-op
    draft = startAppearanceOpacityMatch(draft);
    expect(draft.match).toBe("pending");
    expect(getLiveAppearanceOpacities(draft, 100)).toEqual({
      circle: 82,
      icon: 100,
      label: 95,
    });
    expect(getLiveAppearanceOpacities(draft, 70)).toEqual({
      circle: 70,
      icon: 70,
      label: 70,
    });
    expect(commitAppearanceOpacity(draft, 100)).toBe(draft);
    expect(undoAppearanceOpacityMatch(draft)).toBe(draft);

    // Cancel clears pending without mutating appearance
    draft = cancelAppearanceOpacityMatch(draft);
    expect(draft.match).toBeNull();
    expect(draft.appearance).toEqual(mixedAppearance);

    // First changed step records individual opacities; further shared & color edits keep snapshot
    draft = startAppearanceOpacityMatch(draft);
    draft = commitAppearanceOpacity(draft, 70);
    expect(draft.match).toEqual({ circle: 82, icon: 100, label: 95 });
    expect(draft.appearance).toEqual({
      circle: { color: "#D5BDF7", opacity: 70 },
      icon: { color: "#2E1C45", opacity: 70 },
      label: { color: "#FFDAA8", opacity: 70 },
    });

    draft = commitAppearanceOpacity(draft, 45);
    draft = applyAppearanceQuickPreset(draft, "light");
    expect(draft.match).toEqual({ circle: 82, icon: 100, label: 95 });

    // Undo match restores only opacities, keeping the Light preset colors
    draft = undoAppearanceOpacityMatch(draft);
    expect(draft.match).toBeNull();
    expect(draft.appearance).toEqual({
      circle: { color: "#FFFFFF", opacity: 82 },
      icon: { color: "#2E1C45", opacity: 100 },
      label: { color: "#FFFFFF", opacity: 95 },
    });

    // Any Parts opacity commit ends matching
    draft = startAppearanceOpacityMatch(draft);
    draft = commitAppearanceOpacity(draft, 60);
    draft = selectAppearanceTab(draft, "parts");
    draft = commitAppearanceOpacity(draft, 25);
    expect(draft.match).toBeNull();
    expect(draft.appearance.circle.opacity).toBe(25);
    expect(getLiveAppearanceOpacities(draft, Number.NaN).circle).toBe(25);
    expect(getLiveAppearanceOpacities(draft, -10).circle).toBe(0);
    expect(getLiveAppearanceOpacities(draft, 140).circle).toBe(100);
  });

  it("snapshots and restores defaults for Quick and Parts including HSV, match and unfinished HEX", () => {
    // 1. Quick restore + undo preserves recorded match snapshot
    let quick = createAppearanceDraft(mixedAppearance, "both");
    quick = startAppearanceOpacityMatch(quick);
    quick = commitAppearanceOpacity(quick, 70);
    quick = applyAppearanceQuickPreset(quick, "light");
    const beforeQuickReset = getConfirmedAppearance(quick);

    quick = restoreAppearanceDefaults(quick);
    expect(quick.appearance).toEqual(defaultButtonIdentifierAppearance);
    expect(quick.match).toBeNull();
    expect(quick.defaultsSnapshot).not.toBeNull();

    quick = undoAppearanceDefaults(quick);
    expect(quick.appearance).toEqual(beforeQuickReset);
    expect(quick.match).toEqual({ circle: 82, icon: 100, label: 95 });
    expect(quick.defaultsSnapshot).toBeNull();
    expect(undoAppearanceDefaults(quick)).toBe(quick);

    // 2. Parts restore resets only the selected part and undo recovers committed zero-brightness HSV
    let parts = createAppearanceDraft(mixedAppearance, "both");
    parts = selectAppearanceTab(parts, "parts");
    parts = selectAppearancePart(parts, "label");
    parts = openAppearanceHexEditor(parts);
    parts = updateAppearanceHexText(parts, "#000000");
    parts = confirmAppearanceHexEditor(parts);
    const blackAppearance = getConfirmedAppearance(parts);
    const blackPickerValue = getAppearancePickerValue(parts);

    parts = restoreAppearanceDefaults(parts);
    expect(parts.hexInvalid).toBe(false);
    expect(parts.hexText).toBe(defaultButtonIdentifierAppearance.label.color);
    expect(parts.appearance).toEqual({
      ...mixedAppearance,
      label: defaultButtonIdentifierAppearance.label,
    });

    // Opening and cancelling HEX editor leaves defaultsSnapshot intact; confirming a new color clears it
    parts = openAppearanceHexEditor(parts);
    parts = updateAppearanceHexText(parts, "#123456");
    parts = closeAppearanceHexEditor(parts);
    expect(parts.defaultsSnapshot).not.toBeNull();

    parts = undoAppearanceDefaults(parts);
    expect(parts.appearance).toEqual(blackAppearance);
    expect(parts.hexText).toBe("#000000");
    expect(parts.hexInvalid).toBe(false);
    expect(getAppearancePickerValue(parts)).toBe(blackPickerValue);
    expect(parts.defaultsSnapshot).toBeNull();

    // 3. Editing, tab change, or part change retires defaultsSnapshot
    let retire = restoreAppearanceDefaults(
      selectAppearanceTab(createAppearanceDraft(mixedAppearance, "both"), "parts"),
    );
    expect(retire.defaultsSnapshot).not.toBeNull();
    retire = selectAppearancePart(retire, "circle"); // same part keeps snapshot
    expect(retire.defaultsSnapshot).not.toBeNull();
    retire = selectAppearancePart(retire, "icon"); // different part clears snapshot
    expect(retire.defaultsSnapshot).toBeNull();
  });
});
