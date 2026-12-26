import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { View } from "react-native";
import { AppText } from "./AppText";

export interface InlineNoticeProps {
  message: string;
  testID?: string;
  tone?: "error" | "info";
}

export function InlineNotice({
  message,
  testID,
  tone = "error",
}: InlineNoticeProps) {
  const { colors, radii } = useAppTheme();
  const isError = tone === "error";

  return (
    <View
      accessibilityRole={isError ? "alert" : undefined}
      style={{
        alignItems: "center",
        backgroundColor: isError ? colors.errorSurface : colors.surface,
        borderColor: isError ? colors.error : colors.border,
        borderRadius: isError ? 12 : radii.action,
        borderWidth: 1,
        flexDirection: "row",
        gap: 10,
        paddingHorizontal: 14,
        paddingVertical: isError ? 12 : 14,
        width: "100%",
      }}
      testID={testID}
    >
      {isError ? (
        <Lucide
          accessible={false}
          color={colors.error}
          name="circle-alert"
          size={18}
        />
      ) : null}
      <AppText
        style={{ flex: 1, fontWeight: isError ? "500" : "400" }}
        tone={isError ? "ink" : "secondary"}
        variant="caption"
      >
        {message}
      </AppText>
    </View>
  );
}
