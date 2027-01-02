import {
  defaultButtonIdentifierAppearance,
  defaultButtonIdentifierBackgroundTheme,
  defaultButtonIdentifierColor,
  defaultButtonIdentifierPartOpacity,
  getButtonIdentifierBackgroundColor,
  normalizeButtonIdentifierAppearance,
  normalizeButtonIdentifierBackgroundTheme,
  normalizeButtonIdentifierColor,
  type ButtonIdentifierAppearance,
} from "../../model/button-identifier-color";
import {
  defaultButtonCustomizeSettings,
  type ButtonCustomizeSettings,
} from "../../model/button-customize-settings";
import {
  normalizeButtonIdentifierContentMode,
} from "../../model/button-identifier-content";
import {
  normalizeButtonIdentifierArrangement,
} from "../../model/button-identifier-placement";

interface LegacyButtonCustomizeFields {
  buttonIdentifierBackgroundTheme?: unknown;
  buttonIdentifierColor?: unknown;
  buttonIdentifierOpacity?: unknown;
  showButtonIdentifiers?: unknown;
}

function parseAppearance(
  parsed: Partial<ButtonCustomizeSettings> & LegacyButtonCustomizeFields,
): ButtonIdentifierAppearance {
  if (
    parsed.buttonIdentifierAppearance &&
    typeof parsed.buttonIdentifierAppearance === "object"
  ) {
    return normalizeButtonIdentifierAppearance(parsed.buttonIdentifierAppearance);
  }
  const hasLegacyFields =
    parsed.buttonIdentifierBackgroundTheme !== undefined ||
    parsed.buttonIdentifierColor !== undefined ||
    parsed.buttonIdentifierOpacity !== undefined;
  if (!hasLegacyFields) {
    return normalizeButtonIdentifierAppearance(defaultButtonIdentifierAppearance);
  }
  const theme =
    normalizeButtonIdentifierBackgroundTheme(
      parsed.buttonIdentifierBackgroundTheme,
    ) ?? defaultButtonIdentifierBackgroundTheme;
  const neutral = getButtonIdentifierBackgroundColor(theme);
  const iconColor =
    normalizeButtonIdentifierColor(parsed.buttonIdentifierColor) ??
    defaultButtonIdentifierColor;
  const opacity = Math.round(
    parsePercentage(
      parsed.buttonIdentifierOpacity,
      defaultButtonIdentifierPartOpacity,
    ),
  );
  return {
    circle: { color: neutral, opacity },
    icon: { color: iconColor, opacity },
    label: { color: neutral, opacity },
  };
}

export function parseButtonCustomizeSettings(
  value: string | undefined,
): ButtonCustomizeSettings {
  try {
    const parsed = value
      ? (JSON.parse(value) as Partial<ButtonCustomizeSettings> &
          LegacyButtonCustomizeFields)
      : {};
    if (!parsed || typeof parsed !== "object") {
      return defaultButtonCustomizeSettings;
    }
    return {
      buttonIdentifierAppearance: parseAppearance(parsed),
      buttonIdentifierArrangement:
        normalizeButtonIdentifierArrangement(
          parsed.buttonIdentifierArrangement,
        ) ?? defaultButtonCustomizeSettings.buttonIdentifierArrangement,
      buttonIdentifierContentMode:
        normalizeButtonIdentifierContentMode(
          parsed.buttonIdentifierContentMode,
        ) ??
        (typeof parsed.showButtonIdentifiers === "boolean"
          ? parsed.showButtonIdentifiers
            ? "both"
            : "none"
          : defaultButtonCustomizeSettings.buttonIdentifierContentMode),
      buttonPanelOpacity: parsePercentage(
        parsed.buttonPanelOpacity,
        defaultButtonCustomizeSettings.buttonPanelOpacity,
      ),
      horizontalIdentifierPadding: parsePercentage(
        parsed.horizontalIdentifierPadding,
        defaultButtonCustomizeSettings.horizontalIdentifierPadding,
      ),
      horizontalIdentifierPosition: parsePercentage(
        parsed.horizontalIdentifierPosition,
        defaultButtonCustomizeSettings.horizontalIdentifierPosition,
      ),
      verticalIdentifierPosition: parsePercentage(
        parsed.verticalIdentifierPosition,
        defaultButtonCustomizeSettings.verticalIdentifierPosition,
      ),
    };
  } catch {
    return defaultButtonCustomizeSettings;
  }
}

export function parsePercentage(value: unknown, fallback: number): number {
  return typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    value <= 100
    ? value
    : fallback;
}
