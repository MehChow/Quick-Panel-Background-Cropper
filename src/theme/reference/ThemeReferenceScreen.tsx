import { useState } from "react";
import {
  Appearance,
  Pressable,
  ScrollView,
  Text,
  useColorScheme,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "../ThemeProvider";
import { FoundationColorSwatches } from "./FoundationColorSwatches";
import { FoundationNativeHostSection } from "./FoundationNativeHostSection";
import { FoundationTargetCalibrationSection } from "./FoundationTargetCalibrationSection";
import { FoundationTypographyProbe } from "./FoundationTypographyProbe";

interface ThemeReferenceScreenProps {
  locale: string;
  onBack: () => void;
}

function getColumnMaxWidth(
  width: number,
  bounds: { normal: number; medium: number; wide: number },
): number {
  if (width >= 600) {
    return bounds.wide;
  }
  if (width >= 480) {
    return bounds.medium;
  }
  return bounds.normal;
}

export function ThemeReferenceScreen({
  locale,
  onBack,
}: ThemeReferenceScreenProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const dimensions = useWindowDimensions();
  const hookColorScheme = useColorScheme();
  const [draftCount, setDraftCount] = useState(1);
  const rawSystemScheme =
    hookColorScheme ?? Appearance.getColorScheme() ?? "unspecified";
  const maxWidth = getColumnMaxWidth(
    dimensions.width,
    theme.touch.maxContentWidth,
  );

  return (
    <View
      style={{
        flex: 1,
        paddingBottom: insets.bottom,
        paddingLeft: insets.left,
        paddingRight: insets.right,
        paddingTop: insets.top,
      }}
      testID="theme-reference-screen"
    >
      <ScrollView
        contentContainerStyle={{
          alignItems: "center",
          paddingHorizontal: theme.spacing.page,
          paddingVertical: theme.spacing.md,
        }}
      >
        <View style={{ gap: theme.spacing.md, maxWidth, width: "100%" }}>
          <View
            style={{
              alignItems: "center",
              flexDirection: "row",
              justifyContent: "space-between",
              minHeight: theme.touch.minTarget,
            }}
          >
            <Pressable
              accessibilityRole="button"
              onPress={onBack}
              style={({ pressed }) => ({
                alignItems: "center",
                backgroundColor: pressed
                  ? theme.colors.surfacePressed
                  : theme.colors.actionSecondary,
                borderColor: theme.colors.actionSecondaryBorder,
                borderRadius: theme.radii.action,
                borderWidth: 1,
                justifyContent: "center",
                minHeight: theme.touch.minTarget,
                paddingHorizontal: theme.spacing.md,
              })}
              testID="theme-reference-back"
            >
              <Text style={[theme.typography.bodyStrong, { color: theme.colors.ink }]}>
                Back
              </Text>
            </Pressable>
            <Text
              style={[theme.typography.caption, { color: theme.colors.highlight }]}
              testID="theme-reference-scheme-badge"
            >
              {theme.isDark ? "DARK · CHARCOAL/PLUM" : "LIGHT · CARAMEL CREAM"}
            </Text>
          </View>

          <View
            style={{
              backgroundColor: theme.colors.surface,
              borderColor: theme.colors.border,
              borderRadius: theme.radii.large,
              borderWidth: 1,
              gap: theme.spacing.sm,
              padding: theme.spacing.md,
            }}
            testID="theme-reference-shell-metrics"
          >
            <Text style={[theme.typography.title, { color: theme.colors.ink }]}>
              QPBC 2.0 Foundation Reference
            </Text>
            <Text style={[theme.typography.body, { color: theme.colors.secondary }]}>
              Follows device system appearance automatically (unspecified → light). No stored override.
            </Text>
            <Text style={[theme.typography.caption, { color: theme.colors.muted }]}>
              {`Scheme: ${theme.scheme} (raw: ${rawSystemScheme}) · Locale: ${locale}`}
            </Text>
            <Text
              style={[theme.typography.caption, { color: theme.colors.muted }]}
              testID="theme-reference-insets"
            >
              {`Insets T:${Math.round(insets.top)} B:${Math.round(insets.bottom)} L:${Math.round(insets.left)} R:${Math.round(insets.right)} · ${Math.round(dimensions.width)}×${Math.round(dimensions.height)} · fontScale:${dimensions.fontScale.toFixed(2)}`}
            </Text>
            <Text style={[theme.typography.micro, { color: theme.colors.highlight }]}>
              {`Bars: status=${theme.statusBarStyle} nav=${theme.navigationBarStyle} · Draft counter: ${draftCount}`}
            </Text>
          </View>

          <FoundationColorSwatches theme={theme} />
          <FoundationTargetCalibrationSection theme={theme} />
          <FoundationTypographyProbe theme={theme} />
          <FoundationNativeHostSection
            draftCount={draftCount}
            onIncrementDraft={() => setDraftCount((count) => count + 1)}
            theme={theme}
          />
        </View>
      </ScrollView>
    </View>
  );
}
