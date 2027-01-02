import type {
  AppColorScheme,
  ArtworkNeutralColors,
  NativeHostMaterialColorOverrides,
  QpbcTheme,
  SystemColorSchemeInput,
  ThemeCalibrationPalette,
  ThemeColors,
  ThemeIllustrationColors,
  ThemePreference,
  ThemeRadii,
  ThemeSpacing,
  ThemeStateRoles,
  ThemeTargetMode,
  ThemeTargetModeColors,
  ThemeTouchMetrics,
  ThemeTypography,
} from "./types";

/**
 * Deterministic fallback when the OS reports no color-scheme preference
 * (`null`, `undefined`, or `"unspecified"`).
 */
export const DEFAULT_COLOR_SCHEME: AppColorScheme = "light";

export const themeSpacing: ThemeSpacing = {
  xs: 4,
  sm: 8,
  compact: 12,
  md: 16,
  comfortable: 20,
  page: 24,
  section: 32,
};

export const themeRadii: ThemeRadii = {
  small: 10,
  action: 16,
  large: 24,
  sheet: 28,
  full: 999,
};

export const themeTouchMetrics: ThemeTouchMetrics = {
  minTarget: 48,
  minGap: 8,
  controlHeight: 48,
  actionHeight: 56,
  maxContentWidth: {
    normal: 430,
    medium: 460,
    wide: 520,
  },
};

export const themeTypography: ThemeTypography = {
  fontFamily: {
    sans: "Inter",
    supportedWeights: [400, 500, 600, 700] as const,
  },
  hero: {
    fontFamily: "Inter",
    fontSize: 29,
    lineHeight: 37,
    fontWeight: "700",
    letterSpacing: -0.85,
    designWeight: 650,
  },
  title: {
    fontFamily: "Inter",
    fontSize: 22,
    lineHeight: 28,
    fontWeight: "700",
  },
  subhead: {
    fontFamily: "Inter",
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600",
  },
  section: {
    fontFamily: "Inter",
    fontSize: 17,
    lineHeight: 24,
    fontWeight: "600",
  },
  action: {
    fontFamily: "Inter",
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "700",
  },
  body: {
    fontFamily: "Inter",
    fontSize: 15,
    lineHeight: 21,
    fontWeight: "400",
  },
  bodyStrong: {
    fontFamily: "Inter",
    fontSize: 15,
    lineHeight: 20,
    fontWeight: "600",
  },
  caption: {
    fontFamily: "Inter",
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "500",
  },
  micro: {
    fontFamily: "Inter",
    fontSize: 12,
    lineHeight: 16,
    fontWeight: "600",
  },
};

export const artworkNeutralColors: ArtworkNeutralColors = {
  identifierNeutralLight: "#FFFFFF",
  identifierNeutralDark: "#666666",
};

export const calibrationOverlayPalette: ThemeCalibrationPalette = {
  control: "#A879FF",
  button: "#6EB5FF",
  completed: "#F59E56",
  outer: "#6EE7A8",
  overlap: "#F28B9A",
};

const darkColors: ThemeColors = {
  canvas: "#14141A",
  canvasEnd: "#251A31",
  ink: "#F6F0FC",
  secondary: "#CFCAD2",
  muted: "#A59DAF",
  highlight: "#D5BDF7",
  action: "#F7F4F0",
  onAction: "#2E1C45",
  actionPressed: "#E4DCEC",
  actionSecondary: "#332C40",
  actionSecondaryBorder: "#534861",
  configurationRow: "#332C40",
  configurationBorder: "#534861",
  surface: "#1B1822",
  surfaceElevated: "#252030",
  surfaceActive: "#332B45",
  surfacePressed: "#2C2539",
  border: "#342C44",
  borderStrong: "#51446A",
  scrim: "#0A0810",
  focus: "#D5BDF7",
  success: "#7AD4A8",
  successSurface: "#172E25",
  warning: "#F0C37A",
  warningSurface: "#302619",
  error: "#F28B9A",
  errorSurface: "#381C26",
  errorSurfacePressed: "#45212E",
  chipBuiltInSurface: "#18293D",
  chipBuiltInPressed: "#213752",
  chipBuiltInBorder: "#3A6496",
  chipBuiltInAccent: "#7CC0FF",
  chipCustomSurface: "#302518",
  chipCustomPressed: "#3F301F",
  chipCustomBorder: "#755730",
  chipCustomAccent: "#F0C37A",
  appearanceMixedOpacity: "#FFDAA8",
};

const lightColors: ThemeColors = {
  canvas: "#FFFCF5",
  canvasEnd: "#FBEEDC",
  ink: "#352219",
  secondary: "#624939",
  muted: "#765D4A",
  highlight: "#904A17",
  action: "#733A1A",
  onAction: "#FFFBF2",
  actionPressed: "#552709",
  actionSecondary: "#FFFAF0",
  actionSecondaryBorder: "#D6B38F",
  configurationRow: "#FFFAF0",
  configurationBorder: "#D6B38F",
  surface: "#FFF9EF",
  surfaceElevated: "#FFFEFB",
  surfaceActive: "#F9E3C8",
  surfacePressed: "#F1D3B6",
  border: "#ECD5BA",
  borderStrong: "#E1C19B",
  scrim: "#251605",
  focus: "#904A17",
  success: "#206448",
  successSurface: "#DFF3E7",
  warning: "#7E4709",
  warningSurface: "#FFEAC2",
  error: "#A52D3A",
  errorSurface: "#FFE5E4",
  errorSurfacePressed: "#FBCBCD",
  chipBuiltInSurface: "#E7F2FC",
  chipBuiltInPressed: "#D4E7FA",
  chipBuiltInBorder: "#7AAEDB",
  chipBuiltInAccent: "#16649D",
  chipCustomSurface: "#FDEFD2",
  chipCustomPressed: "#F8DFA8",
  chipCustomBorder: "#CF9442",
  chipCustomAccent: "#7E4709",
  appearanceMixedOpacity: "#A64700",
};

const darkIllustration: ThemeIllustrationColors = {
  panelBackground: "#2C2638",
  placeholder: darkColors.muted,
  selectionOutline: "#CD82FF",
  controlDetail: "#C1BECE",
  targetHighlight: "#7E5BA8",
  detailActive: "#EFE7FC",
  detailInactive: "#5E5570",
  targetStroke: "#C6A8F4",
  track: darkColors.canvasEnd,
  idleStroke: darkColors.border,
  cardFrameStroke: "#827094",
  cardShadow: "#00000052",
  cardWashStart: "#D5BDF71A",
  cardWashEnd: "#D5BDF700",
};

const lightIllustration: ThemeIllustrationColors = {
  panelBackground: "#F3E9DC",
  placeholder: lightColors.muted,
  selectionOutline: "#90501B",
  controlDetail: "#63442B",
  targetHighlight: "#B96729",
  detailActive: "#FFF4E0",
  detailInactive: "#CDB7A0",
  targetStroke: "#A05119",
  track: "#8F4214",
  idleStroke: "#EBDDCB",
  cardFrameStroke: "#AA8867",
  cardShadow: "#4221062B",
  cardWashStart: "#904A171A",
  cardWashEnd: "#904A1700",
};

function createTargetModes(
  illustration: ThemeIllustrationColors,
  options: {
    transparentButtonBoxFill: string;
    inactiveControlTrack: string;
  },
): Record<ThemeTargetMode, ThemeTargetModeColors> {
  const transparentCover = `${illustration.panelBackground}00`;
  const activeControl = {
    background: illustration.targetHighlight,
    detail: illustration.detailActive,
    stroke: illustration.targetStroke,
    track: illustration.track,
    photoCover: transparentCover,
  };
  const inactiveControl = {
    background: illustration.panelBackground,
    detail: illustration.detailInactive,
    stroke: illustration.idleStroke,
    track: options.inactiveControlTrack,
    photoCover: illustration.panelBackground,
  };
  const activeButton = {
    background: illustration.targetHighlight,
    detail: illustration.detailActive,
    stroke: illustration.targetStroke,
    photoCover: transparentCover,
  };
  const inactiveButton = {
    background: illustration.panelBackground,
    detail: illustration.detailInactive,
    stroke: illustration.idleStroke,
    photoCover: illustration.panelBackground,
  };

  return {
    combined: {
      control: activeControl,
      button: {
        ...activeButton,
        backgroundInsideButtonBox: illustration.targetHighlight,
      },
    },
    controls: {
      control: activeControl,
      button: {
        ...inactiveButton,
        backgroundInsideButtonBox: options.transparentButtonBoxFill,
      },
    },
    buttons: {
      control: inactiveControl,
      button: {
        ...activeButton,
        backgroundInsideButtonBox: options.transparentButtonBoxFill,
      },
    },
    neutral: {
      control: inactiveControl,
      button: {
        ...inactiveButton,
        backgroundInsideButtonBox: options.transparentButtonBoxFill,
      },
    },
  };
}

function createStateRoles(colors: ThemeColors): ThemeStateRoles {
  return {
    actionPressed: colors.actionPressed,
    surfacePressed: colors.surfacePressed,
    errorSurfacePressed: colors.errorSurfacePressed,
    focusRingColor: colors.focus,
    focusRingWidth: 2,
    focusRingOffset: 2,
    disabledOpacity: 0.45,
  };
}

function createNativeHostMaterialOverrides(
  colors: ThemeColors,
): NativeHostMaterialColorOverrides {
  return {
    primary: colors.action,
    onPrimary: colors.onAction,
    primaryContainer: colors.surfaceActive,
    onPrimaryContainer: colors.highlight,
    secondary: colors.highlight,
    onSecondary: colors.onAction,
    secondaryContainer: colors.actionSecondary,
    onSecondaryContainer: colors.ink,
    tertiary: colors.warning,
    onTertiary: colors.ink,
    tertiaryContainer: colors.warningSurface,
    onTertiaryContainer: colors.warning,
    background: colors.canvas,
    onBackground: colors.ink,
    surface: colors.surface,
    onSurface: colors.ink,
    surfaceVariant: colors.surfaceElevated,
    onSurfaceVariant: colors.secondary,
    surfaceTint: colors.highlight,
    surfaceContainerLowest: colors.canvas,
    surfaceContainerLow: colors.surface,
    surfaceContainer: colors.surfaceElevated,
    surfaceContainerHigh: colors.surfaceActive,
    surfaceContainerHighest: colors.surfacePressed,
    outline: colors.borderStrong,
    outlineVariant: colors.border,
    scrim: colors.scrim,
    error: colors.error,
    onError: colors.onAction,
    errorContainer: colors.errorSurface,
    onErrorContainer: colors.error,
  };
}

export const darkTheme: QpbcTheme = {
  scheme: "dark",
  isDark: true,
  statusBarStyle: "light",
  navigationBarStyle: "light",
  gradient: {
    colors: [darkColors.canvas, darkColors.canvasEnd],
    start: { x: 0.5, y: 0 },
    end: { x: 0.5, y: 1 },
  },
  versionBadgeGradient: {
    colors: ["#F7F0AC", "#ACF7F0", "#F0ACF7"],
    start: { x: -0.1, y: 0.3 },
    end: { x: 1.1, y: 0.7 },
  },
  colors: darkColors,
  states: createStateRoles(darkColors),
  illustration: darkIllustration,
  targets: createTargetModes(darkIllustration, {
    transparentButtonBoxFill: "#664E8200",
    inactiveControlTrack: darkIllustration.track,
  }),
  calibration: {
    ui: calibrationOverlayPalette,
    overlay: calibrationOverlayPalette,
  },
  artwork: artworkNeutralColors,
  spacing: themeSpacing,
  radii: themeRadii,
  touch: themeTouchMetrics,
  typography: themeTypography,
  nativeHost: {
    colorScheme: "dark",
    seedColor: darkColors.highlight,
    materialColorOverrides: createNativeHostMaterialOverrides(darkColors),
  },
};

export const lightTheme: QpbcTheme = {
  scheme: "light",
  isDark: false,
  statusBarStyle: "dark",
  navigationBarStyle: "dark",
  gradient: {
    colors: [lightColors.canvas, lightColors.canvasEnd],
    start: { x: 0.5, y: 0 },
    end: { x: 0.5, y: 1 },
  },
  versionBadgeGradient: {
    colors: ["#C96414", "#C93B6B", "#6D3FA8"],
    start: { x: -0.1, y: 0.3 },
    end: { x: 1.1, y: 0.7 },
  },
  colors: lightColors,
  states: createStateRoles(lightColors),
  illustration: lightIllustration,
  targets: createTargetModes(lightIllustration, {
    transparentButtonBoxFill: "#B9672900",
    inactiveControlTrack: lightIllustration.idleStroke,
  }),
  calibration: {
    ui: {
      control: "#7442BE",
      button: "#16649D",
      completed: "#A64700",
      outer: "#087553",
      overlap: lightColors.error,
    },
    overlay: calibrationOverlayPalette,
  },
  artwork: artworkNeutralColors,
  spacing: themeSpacing,
  radii: themeRadii,
  touch: themeTouchMetrics,
  typography: themeTypography,
  nativeHost: {
    colorScheme: "light",
    seedColor: lightColors.highlight,
    materialColorOverrides: createNativeHostMaterialOverrides(lightColors),
  },
};

export const themes: Record<AppColorScheme, QpbcTheme> = {
  dark: darkTheme,
  light: lightTheme,
};

export function resolveAppColorScheme(
  scheme: SystemColorSchemeInput,
): AppColorScheme {
  if (scheme === "dark") {
    return "dark";
  }

  return DEFAULT_COLOR_SCHEME;
}

export function normalizeThemePreference(
  value: string | null | undefined,
): ThemePreference {
  if (value === "light" || value === "dark" || value === "system") {
    return value;
  }

  return "system";
}

export function resolveThemeColorScheme(
  preference: ThemePreference,
  systemScheme: SystemColorSchemeInput,
): AppColorScheme {
  if (preference === "light" || preference === "dark") {
    return preference;
  }

  return resolveAppColorScheme(systemScheme);
}

export function getTheme(scheme: SystemColorSchemeInput): QpbcTheme {
  return themes[resolveAppColorScheme(scheme)];
}
