import type { ColorSchemeName, TextStyle } from "react-native";

export type AppColorScheme = "light" | "dark";

export type ThemePreference = "system" | AppColorScheme;

export type SystemColorSchemeInput =
  | ColorSchemeName
  | "unspecified"
  | null
  | undefined;

export type ThemeTargetMode = "controls" | "buttons" | "combined" | "neutral";

export type SystemBarStyle = "light" | "dark";

export interface ThemeColors {
  canvas: string;
  canvasEnd: string;
  ink: string;
  secondary: string;
  muted: string;
  highlight: string;
  action: string;
  onAction: string;
  actionPressed: string;
  actionSecondary: string;
  actionSecondaryBorder: string;
  configurationRow: string;
  configurationBorder: string;
  surface: string;
  surfaceElevated: string;
  surfaceActive: string;
  surfacePressed: string;
  border: string;
  borderStrong: string;
  scrim: string;
  focus: string;
  success: string;
  successSurface: string;
  warning: string;
  warningSurface: string;
  error: string;
  errorSurface: string;
  errorSurfacePressed: string;
  chipBuiltInSurface: string;
  chipBuiltInPressed: string;
  chipBuiltInBorder: string;
  chipBuiltInAccent: string;
  chipCustomSurface: string;
  chipCustomPressed: string;
  chipCustomBorder: string;
  chipCustomAccent: string;
  appearanceMixedOpacity: string;
}

export interface ThemeStateRoles {
  actionPressed: string;
  surfacePressed: string;
  errorSurfacePressed: string;
  focusRingColor: string;
  focusRingWidth: number;
  focusRingOffset: number;
  disabledOpacity: number;
}

export interface ThemeIllustrationColors {
  panelBackground: string;
  placeholder: string;
  selectionOutline: string;
  controlDetail: string;
  targetHighlight: string;
  detailActive: string;
  detailInactive: string;
  targetStroke: string;
  /**
   * Slider track inside illustrated Brightness/Volume Control tiles.
   * Light uses `Quick Panel / Track` (`#8F4214`); Dark intentionally maps to
   * `CanvasEnd` (`#251A31`), matching the Dark `Front · Brightness Control` master.
   */
  track: string;
  /**
   * Inactive stroke for illustrated Quick Panel tiles (and Light inactive slider tracks).
   * Light uses `Quick Panel / IdleStroke` (`#EBDDCB`); Dark intentionally maps to
   * `Border` (`#342C44`), matching `Quick Panel targets` inactive Control/Button strokes.
   */
  idleStroke: string;
  cardFrameStroke: string;
  cardShadow: string;
  cardWashStart: string;
  cardWashEnd: string;
}

export interface ThemeTargetControlColors {
  background: string;
  detail: string;
  stroke: string;
  track: string;
  photoCover: string;
}

export interface ThemeTargetButtonColors {
  background: string;
  backgroundInsideButtonBox: string;
  detail: string;
  stroke: string;
  photoCover: string;
}

export interface ThemeTargetModeColors {
  control: ThemeTargetControlColors;
  button: ThemeTargetButtonColors;
}

export interface ThemeCalibrationPalette {
  control: string;
  button: string;
  completed: string;
  outer: string;
  overlap: string;
}

export interface ThemeCalibrationColors {
  /** Theme-adapted colors for UI pills, badges, and legends on app surfaces. */
  ui: ThemeCalibrationPalette;
  /** High-contrast bright guides drawn directly over Quick Panel screenshots in both schemes. */
  overlay: ThemeCalibrationPalette;
}

/**
 * Scheme-invariant artwork constants kept explicitly outside theme styling.
 * User photos, HEX samples, identifier colors, opacity, and exported PNGs must
 * never read from `ThemeColors`.
 */
export interface ArtworkNeutralColors {
  identifierNeutralLight: string;
  identifierNeutralDark: string;
}

export interface ThemeSpacing {
  xs: number;
  sm: number;
  compact: number;
  md: number;
  comfortable: number;
  page: number;
  section: number;
}

export interface ThemeRadii {
  small: number;
  action: number;
  large: number;
  sheet: number;
  full: number;
}

export interface ThemeTouchMetrics {
  minTarget: number;
  minGap: number;
  controlHeight: number;
  actionHeight: number;
  maxContentWidth: {
    normal: number;
    medium: number;
    wide: number;
  };
}

export interface TypographyRole {
  fontFamily: string;
  fontSize: number;
  lineHeight: number;
  fontWeight: NonNullable<TextStyle["fontWeight"]>;
  letterSpacing?: number;
  /** Nominal weight in the OpenPencil spec when snapped to a bundled static weight. */
  designWeight?: number;
}

export interface ThemeTypography {
  fontFamily: {
    sans: string;
    supportedWeights: readonly number[];
  };
  hero: TypographyRole;
  title: TypographyRole;
  subhead: TypographyRole;
  section: TypographyRole;
  action: TypographyRole;
  body: TypographyRole;
  bodyStrong: TypographyRole;
  caption: TypographyRole;
  micro: TypographyRole;
}

export interface ThemeGradient {
  colors: readonly [string, string];
  start: { x: number; y: number };
  end: { x: number; y: number };
}

export interface ThemeMultiStopGradient {
  colors: readonly [string, string, string];
  start: { x: number; y: number };
  end: { x: number; y: number };
}

export interface NativeHostMaterialColorOverrides {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  onTertiary: string;
  tertiaryContainer: string;
  onTertiaryContainer: string;
  background: string;
  onBackground: string;
  surface: string;
  onSurface: string;
  surfaceVariant: string;
  onSurfaceVariant: string;
  surfaceTint: string;
  surfaceContainerLowest: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  surfaceContainerHighest: string;
  outline: string;
  outlineVariant: string;
  scrim: string;
  error: string;
  onError: string;
  errorContainer: string;
  onErrorContainer: string;
}

export interface ThemeNativeHostConfig {
  colorScheme: AppColorScheme;
  seedColor: string;
  materialColorOverrides: NativeHostMaterialColorOverrides;
}

export interface QpbcTheme {
  scheme: AppColorScheme;
  isDark: boolean;
  statusBarStyle: SystemBarStyle;
  navigationBarStyle: SystemBarStyle;
  gradient: ThemeGradient;
  versionBadgeGradient: ThemeMultiStopGradient;
  colors: ThemeColors;
  states: ThemeStateRoles;
  illustration: ThemeIllustrationColors;
  targets: Record<ThemeTargetMode, ThemeTargetModeColors>;
  calibration: ThemeCalibrationColors;
  artwork: ArtworkNeutralColors;
  spacing: ThemeSpacing;
  radii: ThemeRadii;
  touch: ThemeTouchMetrics;
  typography: ThemeTypography;
  nativeHost: ThemeNativeHostConfig;
}
