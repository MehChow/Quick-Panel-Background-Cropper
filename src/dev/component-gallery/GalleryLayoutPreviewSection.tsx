import {
  ActionButton,
  AppText,
  QuietToolbar,
  resolveContentWidth,
  resolveMaxContentWidth,
  ScreenShell,
} from "@/components/ui";
import { useAppTheme } from "@/theme";
import { TextInput, useWindowDimensions, View } from "react-native";
import type { GalleryCopy } from "./gallery-copy";
import type { GalleryViewportPreset } from "./useComponentGalleryState";

interface GalleryLayoutPreviewSectionProps {
  copy: GalleryCopy;
  keyboardText: string;
  onChangeKeyboardText: (value: string) => void;
  onLog: (entry: string) => void;
  onOpenHelp: () => void;
  viewportPreset: GalleryViewportPreset;
}

export function GalleryLayoutPreviewSection({
  copy,
  keyboardText,
  onChangeKeyboardText,
  onLog,
  onOpenHelp,
  viewportPreset,
}: GalleryLayoutPreviewSectionProps) {
  const theme = useAppTheme();
  const { width: windowWidth } = useWindowDimensions();
  const { colors, radii, spacing, typography } = theme;
  const simulatedWidth = viewportPreset === "320" ? 320 : viewportPreset === "wide" ? 640 : 390;
  const previewHeight = viewportPreset === "short" ? 310 : 420;
  const effectiveBoxWidth = Math.min(simulatedWidth, Math.max(272, windowWidth - spacing.page * 2));
  const maxCol = resolveMaxContentWidth(simulatedWidth, theme);
  const contentWidth = resolveContentWidth(simulatedWidth, theme);

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderColor: colors.border,
        borderRadius: radii.large,
        borderWidth: 1,
        gap: spacing.compact,
        padding: spacing.md,
      }}
      testID="gallery-layout-preview-section"
    >
      <AppText tone="highlight" variant="micro">
        ANCHORED CENTERED SHELL · BOUNDED OVERFLOW & KEYBOARD
      </AppText>
      <AppText tabularNums tone="muted" variant="caption">
        {`Preset ${viewportPreset} · Viewport ${simulatedWidth}dp · MaxCol ${maxCol}dp · Content ${contentWidth}dp · Inset ${spacing.page}dp`}
      </AppText>

      <View
        style={{
          alignSelf: "center",
          backgroundColor: colors.canvas,
          borderColor: colors.borderStrong,
          borderRadius: radii.action,
          borderWidth: 1,
          height: previewHeight,
          overflow: "hidden",
          width: effectiveBoxWidth,
        }}
        testID="gallery-shell-preview-frame"
      >
        <ScreenShell
          avoidKeyboard={false}
          centerContent
          footer={
            <View style={{ gap: 6 }}>
              <ActionButton
                fullWidth
                label={copy.startCustomizing}
                onPress={() => onLog("shell-preview:cta")}
                size="large"
                testID="gallery-shell-preview-cta"
                trailingIcon="arrow-right"
              />
              <AppText align="center" tabularNums tone="muted" variant="micro">
                {copy.buildLabel}
              </AppText>
            </View>
          }
          header={
            <QuietToolbar
              backAccessibilityLabel={copy.backLabel}
              helpLabel={copy.helpButton}
              onBack={() => onLog("shell-preview:back")}
              onHelp={onOpenHelp}
              testID="gallery-shell-preview-toolbar"
            />
          }
          scrollTestID="gallery-shell-preview-scroll"
          simulatedWidth={simulatedWidth}
          useSafeArea={false}
        >
          <View style={{ alignItems: "center", gap: 8 }}>
            <AppText align="center" tone="ink" variant="hero">{copy.heroTitle}</AppText>
            <AppText align="center" tone="secondary" variant="body">{copy.heroSubtitle}</AppText>
            <AppText align="center" tone="highlight" variant="caption">{copy.heroCaption}</AppText>
          </View>
          {viewportPreset === "short" ? (
            <View style={{ backgroundColor: colors.surfaceElevated, borderColor: colors.border, borderRadius: radii.action, borderWidth: 1, gap: 6, padding: 12 }}>
              <AppText tone="ink" variant="bodyStrong">Short-height bounded scroll overflow</AppText>
              <AppText tone="secondary" variant="caption">
                Header and footer remain anchored while this middle group scrolls cleanly from top to bottom.
              </AppText>
            </View>
          ) : null}
        </ScreenShell>
      </View>

      <TextInput
        onChangeText={onChangeKeyboardText}
        placeholder={copy.keyboardPlaceholder}
        placeholderTextColor={colors.muted}
        style={{
          backgroundColor: colors.surfaceElevated,
          borderColor: colors.borderStrong,
          borderRadius: radii.action,
          borderWidth: 1,
          color: colors.ink,
          fontFamily: typography.fontFamily.sans,
          fontSize: typography.body.fontSize,
          minHeight: 48,
          paddingHorizontal: 14,
          paddingVertical: 10,
        }}
        testID="gallery-keyboard-input"
        value={keyboardText}
      />
    </View>
  );
}
