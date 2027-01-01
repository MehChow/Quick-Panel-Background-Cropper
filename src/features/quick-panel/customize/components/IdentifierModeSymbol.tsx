import { Lucide } from "@react-native-vector-icons/lucide";
import { View } from "react-native";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";

interface IdentifierModeSymbolProps {
  color: string;
  compact?: boolean;
  mode: ButtonIdentifierContentMode;
  testID?: string;
}

export function IdentifierModeSymbol({
  color,
  compact = false,
  mode,
  testID,
}: IdentifierModeSymbolProps) {
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      testID={testID}
      style={{
        alignItems: "center",
        flexDirection: "row",
        gap: mode === "both" ? (compact ? 1.5 : 1) : 0,
        height: compact ? 16 : 18,
        justifyContent: "center",
        width: compact ? undefined : 22,
      }}
    >
      {mode === "both" ? (
        <>
          <Lucide color={color} name="star" size={14} />
          <View style={{ gap: 2.4, height: 8, justifyContent: "center", width: 7 }}>
            <View
              style={{
                backgroundColor: color,
                borderRadius: 1,
                height: compact ? 1.5 : 1.6,
                width: 7,
              }}
            />
            <View
              style={{
                backgroundColor: color,
                borderRadius: 1,
                height: compact ? 1.5 : 1.6,
                width: 5,
              }}
            />
          </View>
        </>
      ) : (
        <Lucide
          color={color}
          name={mode === "none" ? "eye-off" : "star"}
          size={compact ? 16 : 18}
        />
      )}
    </View>
  );
}
