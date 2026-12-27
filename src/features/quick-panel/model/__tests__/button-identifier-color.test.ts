import {
  applyNeutralPresetToAppearance,
  defaultButtonIdentifierAppearance,
  defaultButtonIdentifierBackgroundTheme,
  defaultButtonIdentifierColor,
  defaultButtonIdentifierPartOpacity,
  formatHsvString,
  getButtonIdentifierBackgroundColor,
  getMatchingNeutralPreset,
  hexToHsv,
  hsvToHex,
  isDarkSwatchColor,
  normalizeButtonIdentifierAppearance,
  normalizeButtonIdentifierBackgroundTheme,
  normalizeButtonIdentifierColor,
  parseHsvString,
  restoreDefaultAppearanceForPart,
  restoreDefaultAppearanceForQuick,
} from "../button-identifier-color";

describe("button identifier color & per-part appearance", () => {
  it.each([
    ["ffffff", "#FFFFFF"],
    ["#1a2b3c", "#1A2B3C"],
    ["  ABCDEF  ", "#ABCDEF"],
  ])("normalizes %s", (input, expected) => {
    expect(normalizeButtonIdentifierColor(input)).toBe(expected);
  });

  it.each([undefined, null, "", "#FFF", "#12345678", "#GG0000", 42])(
    "rejects %p",
    (input) => expect(normalizeButtonIdentifierColor(input)).toBeNull(),
  );

  it("defaults to dark neutral circle and label, white icon, and 70% opacity per part", () => {
    expect(defaultButtonIdentifierColor).toBe("#FFFFFF");
    expect(defaultButtonIdentifierBackgroundTheme).toBe("dark");
    expect(defaultButtonIdentifierPartOpacity).toBe(70);
    expect(defaultButtonIdentifierAppearance).toEqual({
      circle: { color: "#666666", opacity: 70 },
      icon: { color: "#FFFFFF", opacity: 70 },
      label: { color: "#666666", opacity: 70 },
    });
  });

  it.each([
    ["light", "light"],
    ["dark", "dark"],
    [undefined, null],
    ["auto", null],
  ])("normalizes background theme %p", (input, expected) => {
    expect(normalizeButtonIdentifierBackgroundTheme(input)).toBe(expected);
  });

  it("maps Light and Dark neutrals accurately", () => {
    expect(getButtonIdentifierBackgroundColor("light")).toBe("#FFFFFF");
    expect(getButtonIdentifierBackgroundColor("dark")).toBe("#666666");
  });

  it("normalizes per-part colors and clamps opacity independently", () => {
    expect(
      normalizeButtonIdentifierAppearance({
        circle: { color: "#d5bdf7", opacity: 82.4 },
        icon: { color: "invalid", opacity: 140 },
        label: { color: "ffdaa8", opacity: 0 },
      }),
    ).toEqual({
      circle: { color: "#D5BDF7", opacity: 82 },
      icon: { color: "#FFFFFF", opacity: 70 },
      label: { color: "#FFDAA8", opacity: 0 },
    });
  });

  it("matches Light/Dark presets and preserves hidden label color in Icon mode", () => {
    const custom = {
      circle: { color: "#FFFFFF", opacity: 80 },
      icon: { color: "#13767F", opacity: 100 },
      label: { color: "#FFDAA8", opacity: 95 },
    };
    expect(getMatchingNeutralPreset(custom, "both")).toBeNull();
    expect(getMatchingNeutralPreset(custom, "icon")).toBe("light");

    const appliedIcon = applyNeutralPresetToAppearance(custom, "dark", "icon");
    expect(appliedIcon).toEqual({
      circle: { color: "#666666", opacity: 80 },
      icon: { color: "#13767F", opacity: 100 },
      label: { color: "#FFDAA8", opacity: 95 },
    });

    const appliedBoth = applyNeutralPresetToAppearance(custom, "light", "both");
    expect(appliedBoth).toEqual({
      circle: { color: "#FFFFFF", opacity: 80 },
      icon: { color: "#13767F", opacity: 100 },
      label: { color: "#FFFFFF", opacity: 95 },
    });
  });

  it("restores defaults for visible Quick parts or one selected Part while preserving hidden label", () => {
    const custom = {
      circle: { color: "#D5BDF7", opacity: 82 },
      icon: { color: "#2E1C45", opacity: 100 },
      label: { color: "#FFDAA8", opacity: 95 },
    };
    expect(restoreDefaultAppearanceForQuick(custom, "icon")).toEqual({
      circle: { color: "#666666", opacity: 70 },
      icon: { color: "#FFFFFF", opacity: 70 },
      label: { color: "#FFDAA8", opacity: 95 },
    });
    expect(restoreDefaultAppearanceForQuick(custom, "both")).toEqual(
      defaultButtonIdentifierAppearance,
    );
    expect(restoreDefaultAppearanceForPart(custom, "circle")).toEqual({
      circle: { color: "#666666", opacity: 70 },
      icon: { color: "#2E1C45", opacity: 100 },
      label: { color: "#FFDAA8", opacity: 95 },
    });
  });

  it("round-trips exact saved colors and retains hue/saturation at zero brightness", () => {
    for (const hex of ["#13767F", "#7E5BA8", "#2E1C45", "#D5BDF7", "#FFDAA8", "#FFFFFF"]) {
      const hsv = hexToHsv(hex);
      expect(hsvToHex(hsv)).toBe(hex);
    }
    const zeroBrightness = { h: 185, s: 85, v: 0 };
    expect(hsvToHex(zeroBrightness)).toBe("#000000");
    const serialized = formatHsvString(zeroBrightness);
    expect(parseHsvString(serialized)).toEqual(zeroBrightness);
  });

  it("identifies dark swatches needing contrast outlines", () => {
    expect(isDarkSwatchColor("#2E1C45")).toBe(true);
    expect(isDarkSwatchColor("#000000")).toBe(true);
    expect(isDarkSwatchColor("#666666")).toBe(true);
    expect(isDarkSwatchColor("#FFFFFF")).toBe(false);
    expect(isDarkSwatchColor("#D5BDF7")).toBe(false);
  });
});
