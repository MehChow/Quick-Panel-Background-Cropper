import {
  ActionButton,
  AppText,
  PairedActionFooter,
  QuietToolbar,
  ScreenShell,
} from "@/components/ui";
import { useAppTheme } from "@/theme";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { GalleryActionsSection } from "./GalleryActionsSection";
import { type GalleryLocale, getGalleryCopy } from "./gallery-copy";
import { GalleryIconActionsSection } from "./GalleryIconActionsSection";
import { GalleryLayoutPreviewSection } from "./GalleryLayoutPreviewSection";
import { GalleryOverlaysSection } from "./GalleryOverlaysSection";
import {
  type GalleryViewportPreset,
  useComponentGalleryState,
} from "./useComponentGalleryState";

interface ComponentGalleryScreenProps {
  deviceLocale?: string;
  onBack: () => void;
}

const LOCALES: readonly { code: GalleryLocale; label: string }[] = [
  { code: "en", label: "EN" },
  { code: "zh", label: "繁中" },
  { code: "es", label: "ES" },
];

const VIEWPORTS: readonly { id: GalleryViewportPreset; label: string }[] = [
  { id: "320", label: "320dp" },
  { id: "390", label: "390dp" },
  { id: "wide", label: "Wide" },
  { id: "short", label: "Short" },
];

export function ComponentGalleryScreen({
  deviceLocale,
  onBack,
}: ComponentGalleryScreenProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const state = useComponentGalleryState(deviceLocale, onBack);
  const copy = getGalleryCopy(state.locale);
  const { colors, radii, spacing } = theme;
  const cardStyle = {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.large,
    borderWidth: 1,
    padding: spacing.md,
  };

  return (
    <ScreenShell
      centerContent={false}
      footer={
        <PairedActionFooter
          primaryAction={{ label: copy.helpButton, onPress: state.openHelpSheet, testID: "gallery-footer-help" }}
          secondaryAction={{ label: copy.backLabel, onPress: onBack, testID: "gallery-footer-back" }}
          size="compact"
          testID="gallery-screen-footer"
        />
      }
      header={
        <QuietToolbar
          backAccessibilityLabel={copy.backLabel}
          helpLabel={copy.helpButton}
          onBack={onBack}
          onHelp={state.openHelpSheet}
          subtitle={`${theme.scheme.toUpperCase()} · ${state.locale.toUpperCase()} · B:${Math.round(insets.bottom)}dp`}
          testID="gallery-toolbar"
          title={copy.toolbarTitle}
        />
      }
      onBackPress={state.handleHardwareBack}
      scrollTestID="gallery-main-scroll"
      testID="component-gallery-screen"
    >
      <View style={[cardStyle, { gap: spacing.compact }]} testID="gallery-controls-bar">
        <AppText tone="muted" variant="caption">{`Last event: ${state.lastEvent}`}</AppText>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          {LOCALES.map((item) => (
            <ActionButton
              key={item.code}
              label={item.label}
              onPress={() => { state.setLocale(item.code); state.log(`locale:${item.code}`); }}
              selected={state.locale === item.code}
              size="compact"
              testID={`gallery-locale-${item.code}`}
              variant="secondary"
            />
          ))}
        </View>
        <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
          {VIEWPORTS.map((item) => (
            <ActionButton
              key={item.id}
              label={item.label}
              onPress={() => { state.setViewportPreset(item.id); state.log(`viewport:${item.id}`); }}
              selected={state.viewportPreset === item.id}
              size="compact"
              testID={`gallery-viewport-${item.id}`}
              variant="secondary"
            />
          ))}
        </View>
      </View>

      <View style={[cardStyle, { gap: 6 }]} testID="gallery-typography-section">
        <AppText tone="highlight" variant="micro">TYPOGRAPHY · INTER SCALE</AppText>
        <AppText variant="hero">{copy.heroTitle}</AppText>
        <AppText variant="title">{copy.helpTitle}</AppText>
        <AppText variant="subhead">{copy.whatsNewTitle}</AppText>
        <AppText variant="section">{copy.downloadTitle}</AppText>
        <AppText tone="secondary" variant="body">{copy.heroSubtitle}</AppText>
        <AppText tone="highlight" variant="caption">{copy.heroCaption}</AppText>
        <AppText tabularNums tone="muted" variant="micro">{copy.buildLabel}</AppText>
      </View>

      <GalleryActionsSection copy={copy} onLog={state.log} />
      <GalleryIconActionsSection copy={copy} onLog={state.log} />
      <GalleryLayoutPreviewSection
        copy={copy}
        keyboardText={state.keyboardText}
        onChangeKeyboardText={state.setKeyboardText}
        onLog={state.log}
        onOpenHelp={state.openHelpSheet}
        viewportPreset={state.viewportPreset}
      />
      <GalleryOverlaysSection
        activeDialog={state.activeDialog}
        blockedDismissAttempts={state.blockedDismissAttempts}
        copy={copy}
        downloadSecondsLeft={state.downloadSecondsLeft}
        isHelpSheetOpen={state.isHelpSheetOpen}
        onBlockedDismiss={state.recordBlockedDismiss}
        onCloseDialog={state.closeDialog}
        onCloseHelpSheet={state.closeHelpSheet}
        onOpenDialog={state.openDialog}
        onOpenHelpSheet={state.openHelpSheet}
      />
    </ScreenShell>
  );
}
