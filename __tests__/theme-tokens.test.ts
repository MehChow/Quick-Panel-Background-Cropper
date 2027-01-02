import fs from "node:fs";
import path from "node:path";
import {
  artworkNeutralColors,
  calibrationOverlayPalette,
  darkTheme,
  DEFAULT_COLOR_SCHEME,
  getTheme,
  lightTheme,
  resolveAppColorScheme,
  themeRadii,
  themeSpacing,
  themeTouchMetrics,
  themeTypography,
} from "@/theme";

const repoRoot = path.resolve(__dirname, "..");

function parseCssVariantBlock(css: string, variant: "light" | "dark"): Record<string, string> {
  const match = css.match(new RegExp(`@variant\\s+${variant}\\s*\\{([\\s\\S]*?)\\n\\s*\\}`, "m"));
  if (!match) {
    throw new Error(`Missing @variant ${variant} block in global.css`);
  }
  const vars: Record<string, string> = {};
  for (const lineMatch of match[1].matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    vars[lineMatch[1]] = lineMatch[2].trim().toUpperCase();
  }
  return vars;
}

describe("theme foundation tokens", () => {
  it("resolves system color schemes with a deterministic light fallback", () => {
    expect(DEFAULT_COLOR_SCHEME).toBe("light");
    expect(resolveAppColorScheme("dark")).toBe("dark");
    expect(resolveAppColorScheme("light")).toBe("light");
    expect(resolveAppColorScheme("unspecified")).toBe("light");
    expect(resolveAppColorScheme(null)).toBe("light");
    expect(resolveAppColorScheme(undefined)).toBe("light");

    expect(getTheme("dark")).toBe(darkTheme);
    expect(getTheme("light")).toBe(lightTheme);
    expect(getTheme("unspecified")).toBe(lightTheme);
    expect(getTheme(null)).toBe(lightTheme);
  });

  it("maps Dark and Light Foundations faithfully with distinct action and configuration roles", () => {
    expect(darkTheme.gradient.colors).toEqual(["#14141A", "#251A31"]);
    expect(lightTheme.gradient.colors).toEqual(["#FFFCF5", "#FBEEDC"]);
    expect(darkTheme.gradient.start).toEqual({ x: 0.5, y: 0 });
    expect(darkTheme.gradient.end).toEqual({ x: 0.5, y: 1 });
    expect(lightTheme.gradient.start).toEqual({ x: 0.5, y: 0 });
    expect(lightTheme.gradient.end).toEqual({ x: 0.5, y: 1 });
    expect(darkTheme.versionBadgeGradient.colors).toEqual([
      "#F7F0AC",
      "#ACF7F0",
      "#F0ACF7",
    ]);
    expect(lightTheme.versionBadgeGradient.colors).toEqual([
      "#C96414",
      "#C93B6B",
      "#6D3FA8",
    ]);

    expect(darkTheme.colors.ink).toBe("#F6F0FC");
    expect(darkTheme.colors.action).toBe("#F7F4F0");
    expect(darkTheme.colors.onAction).toBe("#2E1C45");
    expect(darkTheme.colors.highlight).toBe("#D5BDF7");
    expect(darkTheme.colors.appearanceMixedOpacity).toBe("#FFDAA8");

    expect(lightTheme.colors.ink).toBe("#352219");
    expect(lightTheme.colors.action).toBe("#733A1A");
    expect(lightTheme.colors.onAction).toBe("#FFFBF2");
    expect(lightTheme.colors.highlight).toBe("#904A17");
    expect(lightTheme.colors.appearanceMixedOpacity).toBe("#A64700");

    // Action and configuration roles remain explicitly separate keys even when current hex values match.
    for (const theme of [darkTheme, lightTheme]) {
      expect(Object.keys(theme.colors)).toEqual(
        expect.arrayContaining([
          "actionSecondary",
          "actionSecondaryBorder",
          "configurationRow",
          "configurationBorder",
        ]),
      );
      expect(theme.states.focusRingColor).toBe(theme.colors.highlight);
      expect(theme.states.focusRingWidth).toBe(2);
      expect(theme.states.focusRingOffset).toBe(2);
      expect(theme.states.disabledOpacity).toBe(0.45);
    }
  });

  it("resolves Light track and idle-stroke roles intentionally across illustration and target modes", () => {
    expect(lightTheme.illustration.track).toBe("#8F4214");
    expect(lightTheme.illustration.idleStroke).toBe("#EBDDCB");
    expect(darkTheme.illustration.track).toBe(darkTheme.colors.canvasEnd);
    expect(darkTheme.illustration.idleStroke).toBe(darkTheme.colors.border);

    // Light Control/Track switches between Track (active) and IdleStroke (inactive).
    expect(lightTheme.targets.combined.control.track).toBe("#8F4214");
    expect(lightTheme.targets.controls.control.track).toBe("#8F4214");
    expect(lightTheme.targets.buttons.control.track).toBe("#EBDDCB");
    expect(lightTheme.targets.neutral.control.track).toBe("#EBDDCB");

    // Dark Control/Track matches Dark Front · Brightness Control master (CanvasEnd).
    for (const mode of ["combined", "controls", "buttons", "neutral"] as const) {
      expect(darkTheme.targets[mode].control.track).toBe("#251A31");
    }

    // Inactive strokes map cleanly to each theme's resolved idleStroke role.
    expect(darkTheme.targets.controls.button.stroke).toBe("#342C44");
    expect(lightTheme.targets.controls.button.stroke).toBe("#EBDDCB");
    expect(darkTheme.targets.buttons.control.stroke).toBe("#342C44");
    expect(lightTheme.targets.buttons.control.stroke).toBe("#EBDDCB");
  });

  it("keeps screenshot calibration overlay colors bright and artwork colors scheme-invariant", () => {
    expect(darkTheme.calibration.overlay).toEqual(calibrationOverlayPalette);
    expect(lightTheme.calibration.overlay).toEqual(calibrationOverlayPalette);
    expect(lightTheme.calibration.ui).toEqual({
      control: "#7442BE",
      button: "#16649D",
      completed: "#A64700",
      outer: "#087553",
      overlap: "#A52D3A",
    });

    expect(darkTheme.artwork).toBe(artworkNeutralColors);
    expect(lightTheme.artwork).toBe(artworkNeutralColors);
    expect(artworkNeutralColors).toEqual({
      identifierNeutralLight: "#FFFFFF",
      identifierNeutralDark: "#666666",
    });
  });

  it("shares spacing, radii, touch metrics and typography identically across schemes", () => {
    expect(darkTheme.spacing).toBe(themeSpacing);
    expect(lightTheme.spacing).toBe(themeSpacing);
    expect(darkTheme.radii).toBe(themeRadii);
    expect(lightTheme.radii).toBe(themeRadii);
    expect(darkTheme.touch).toBe(themeTouchMetrics);
    expect(lightTheme.touch).toBe(themeTouchMetrics);
    expect(darkTheme.typography).toBe(themeTypography);
    expect(lightTheme.typography).toBe(themeTypography);

    expect(themeTouchMetrics).toMatchObject({
      minTarget: 48,
      minGap: 8,
      controlHeight: 48,
      actionHeight: 56,
      maxContentWidth: { normal: 430, medium: 460, wide: 520 },
    });
    expect(themeTypography.hero).toMatchObject({
      fontFamily: "Inter",
      fontSize: 29,
      lineHeight: 37,
      fontWeight: "700",
      designWeight: 650,
    });
    expect(themeTypography.body).toMatchObject({
      fontFamily: "Inter",
      fontSize: 15,
      lineHeight: 21,
      fontWeight: "400",
    });
    expect(themeTypography.caption).toMatchObject({
      fontFamily: "Inter",
      fontSize: 13,
      lineHeight: 18,
      fontWeight: "500",
    });
  });

  it("keeps global.css Uniwind QPBC variables synchronized with TypeScript tokens", () => {
    const css = fs.readFileSync(path.join(repoRoot, "global.css"), "utf8");
    const lightVars = parseCssVariantBlock(css, "light");
    const darkVars = parseCssVariantBlock(css, "dark");

    const pairs: Array<[string, keyof typeof lightTheme.colors]> = [
      ["--color-qpbc-canvas", "canvas"],
      ["--color-qpbc-canvas-end", "canvasEnd"],
      ["--color-qpbc-ink", "ink"],
      ["--color-qpbc-secondary", "secondary"],
      ["--color-qpbc-muted", "muted"],
      ["--color-qpbc-highlight", "highlight"],
      ["--color-qpbc-action", "action"],
      ["--color-qpbc-on-action", "onAction"],
      ["--color-qpbc-action-pressed", "actionPressed"],
      ["--color-qpbc-action-secondary", "actionSecondary"],
      ["--color-qpbc-action-secondary-border", "actionSecondaryBorder"],
      ["--color-qpbc-configuration-row", "configurationRow"],
      ["--color-qpbc-configuration-border", "configurationBorder"],
      ["--color-qpbc-surface", "surface"],
      ["--color-qpbc-surface-elevated", "surfaceElevated"],
      ["--color-qpbc-surface-active", "surfaceActive"],
      ["--color-qpbc-surface-pressed", "surfacePressed"],
      ["--color-qpbc-border", "border"],
      ["--color-qpbc-border-strong", "borderStrong"],
      ["--color-qpbc-scrim", "scrim"],
      ["--color-qpbc-focus", "focus"],
      ["--color-qpbc-success", "success"],
      ["--color-qpbc-success-surface", "successSurface"],
      ["--color-qpbc-warning", "warning"],
      ["--color-qpbc-warning-surface", "warningSurface"],
      ["--color-qpbc-error", "error"],
      ["--color-qpbc-error-surface", "errorSurface"],
      ["--color-qpbc-error-surface-pressed", "errorSurfacePressed"],
      ["--color-qpbc-chip-builtin-surface", "chipBuiltInSurface"],
      ["--color-qpbc-chip-builtin-pressed", "chipBuiltInPressed"],
      ["--color-qpbc-chip-builtin-border", "chipBuiltInBorder"],
      ["--color-qpbc-chip-builtin-accent", "chipBuiltInAccent"],
      ["--color-qpbc-chip-custom-surface", "chipCustomSurface"],
      ["--color-qpbc-chip-custom-pressed", "chipCustomPressed"],
      ["--color-qpbc-chip-custom-border", "chipCustomBorder"],
      ["--color-qpbc-chip-custom-accent", "chipCustomAccent"],
      ["--color-qpbc-appearance-mixed-opacity", "appearanceMixedOpacity"],
    ];

    for (const [cssVar, tokenKey] of pairs) {
      expect(lightVars[cssVar]).toBe(lightTheme.colors[tokenKey].toUpperCase());
      expect(darkVars[cssVar]).toBe(darkTheme.colors[tokenKey].toUpperCase());
    }
  });

  it("configures automatic appearance, theme-matched splash, navigation bar, and Inter fonts in app.json", () => {
    const appJson = JSON.parse(
      fs.readFileSync(path.join(repoRoot, "app.json"), "utf8"),
    ) as { expo: { userInterfaceStyle: string; plugins: unknown[] } };

    expect(appJson.expo.userInterfaceStyle).toBe("automatic");

    const splashPlugin = appJson.expo.plugins.find(
      (entry) => Array.isArray(entry) && entry[0] === "expo-splash-screen",
    ) as [string, { backgroundColor: string; dark: { backgroundColor: string } }] | undefined;
    expect(splashPlugin?.[1].backgroundColor).toBe(lightTheme.colors.canvas);
    expect(splashPlugin?.[1].dark.backgroundColor).toBe(darkTheme.colors.canvas);

    const navBarPlugin = appJson.expo.plugins.find(
      (entry) => Array.isArray(entry) && entry[0] === "expo-navigation-bar",
    ) as [string, { enforceContrast: boolean }] | undefined;
    expect(navBarPlugin?.[1].enforceContrast).toBe(false);

    const fontPlugin = appJson.expo.plugins.find(
      (entry) => Array.isArray(entry) && entry[0] === "expo-font",
    ) as [string, { android: { fonts: Array<{ fontFamily: string; fontDefinitions: Array<{ weight: number }> }> } }] | undefined;
    const interFamily = fontPlugin?.[1].android.fonts.find(
      (font) => font.fontFamily === "Inter",
    );
    expect(interFamily?.fontDefinitions.map((d) => d.weight)).toEqual([400, 500, 600, 700]);
  });
});
