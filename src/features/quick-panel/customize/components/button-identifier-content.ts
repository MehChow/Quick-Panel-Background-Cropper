import { StyleSheet } from "react-native";
import type {
  ButtonIdentifierArrangement,
  ButtonIdentifierLayout,
} from "../../model/button-identifier-layout";

export interface HorizontalMeasurement {
  fontScale: number;
  key: string;
  width: number;
}

export function resolveHorizontalMeasurement(
  current: HorizontalMeasurement | null,
  measurementKey: string,
  width: number,
  effectiveArrangement: ButtonIdentifierArrangement,
  layout: ButtonIdentifierLayout,
): HorizontalMeasurement {
  if (effectiveArrangement === "apart") {
    if (current?.key === measurementKey) {
      const fitted = Math.min(layout.apartMaxLabelWidth, width);
      return current.width === fitted ? current : { ...current, width: fitted };
    }
    const fontScale = width > layout.apartMaxLabelWidth && layout.apartMaxLabelWidth > 0
      ? Math.max(layout.minimumFontScale, (layout.apartMaxLabelWidth / width) * 0.96)
      : 1;
    return {
      fontScale,
      key: measurementKey,
      width: Math.min(layout.apartMaxLabelWidth, width * fontScale),
    };
  }
  return current?.key === measurementKey && current.width === width
    ? current
    : { fontScale: 1, key: measurementKey, width };
}

export const buttonIdentifierStyles = StyleSheet.create({
  apartIcon: {
    alignItems: "center",
    bottom: 0,
    justifyContent: "center",
    position: "absolute",
    top: 0,
  },
  apartLabel: {
    alignItems: "flex-end",
    bottom: 0,
    justifyContent: "center",
    position: "absolute",
    top: 0,
  },
  apartLabelText: {
    textAlign: "right",
  },
  center: { alignItems: "center", justifyContent: "center" },
  content: { flex: 1 },
  horizontal: {
    alignItems: "center",
    bottom: 0,
    flexDirection: "row",
    position: "absolute",
    top: 0,
  },
  label: {
    fontFamily: "Inter",
    fontWeight: "600",
  },
  iconBackground: {
    alignItems: "center",
    justifyContent: "center",
  },
  corner: {
    alignItems: "flex-start",
    flex: 1,
    justifyContent: "space-between",
  },
  cornerLabel: {
    alignSelf: "flex-end",
    textAlign: "right",
  },
  vertical: { alignItems: "center", left: 0, position: "absolute" },
});
