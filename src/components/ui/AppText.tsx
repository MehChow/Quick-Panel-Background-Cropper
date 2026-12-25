import { useAppTheme } from "@/theme";
import type { TextProps } from "react-native";
import { Text } from "react-native";

export type AppTextVariant =
  | "hero"
  | "title"
  | "subhead"
  | "section"
  | "action"
  | "body"
  | "bodyStrong"
  | "caption"
  | "micro";

export type AppTextTone =
  | "ink"
  | "secondary"
  | "muted"
  | "highlight"
  | "onAction"
  | "success"
  | "warning"
  | "error";

export interface AppTextProps extends TextProps {
  align?: "left" | "center" | "right";
  tabularNums?: boolean;
  tone?: AppTextTone;
  variant?: AppTextVariant;
}

export function AppText({
  align,
  style,
  tabularNums = false,
  tone = "ink",
  variant = "body",
  ...props
}: AppTextProps) {
  const { colors, typography } = useAppTheme();
  const role = typography[variant];

  return (
    <Text
      {...props}
      style={[
        {
          color: colors[tone],
          fontFamily: role.fontFamily,
          fontSize: role.fontSize,
          fontVariant: tabularNums ? ["tabular-nums"] : undefined,
          fontWeight: role.fontWeight,
          letterSpacing: role.letterSpacing,
          lineHeight: role.lineHeight,
          textAlign: align,
        },
        style,
      ]}
    />
  );
}
