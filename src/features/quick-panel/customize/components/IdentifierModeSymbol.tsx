import { Lucide } from "@react-native-vector-icons/lucide";
import { View } from "react-native";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";

interface IdentifierModeSymbolProps {
  color: string;
  mode: ButtonIdentifierContentMode;
  testID?: string;
}

export function IdentifierModeSymbol({
  color,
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
        gap: mode === "both" ? 1 : 0,
        height: 18,
        justifyContent: "center",
        width: 22,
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
                height: 1.6,
                width: 7,
              }}
            />
            <View
              style={{
                backgroundColor: color,
                borderRadius: 1,
                height: 1.6,
                width: 5,
              }}
            />
          </View>
        </>
      ) : (
        <Lucide
          color={color}
          name={mode === "none" ? "eye-off" : "star"}
          size={18}
        />
      )}
    </View>
  );
}
