import { NativeSurfaceHost, useAppTheme } from "@/theme";
import { ScrollView, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ComposeDialogProbe } from "./ComposeDialogProbe";
import { ComposeModalSheetProbe } from "./ComposeModalSheetProbe";
import { getProbeCopy, resolveProbeLocale } from "./probe-copy";
import { ProbeCatalogSection } from "./ProbeCatalogSection";
import { ProbeGestureCaptureSection } from "./ProbeGestureCaptureSection";
import { ProbeHeaderControls } from "./ProbeHeaderControls";
import { ProbeHelpSheet } from "./ProbeHelpSheet";
import { ProbeInteractiveSheet } from "./ProbeInteractiveSheet";
import { ProbeOverlayTriggers } from "./ProbeOverlayTriggers";
import { ProbeUniversalControlsSection } from "./ProbeUniversalControlsSection";
import { useExpoUiProbeState } from "./useExpoUiProbeState";

interface ExpoUiProbeScreenProps {
  deviceLocale: string;
  onBack: () => void;
}

export function ExpoUiProbeScreen({ deviceLocale, onBack }: ExpoUiProbeScreenProps) {
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const dimensions = useWindowDimensions();
  const state = useExpoUiProbeState();
  const activeLocale = state.localeOverride ?? resolveProbeLocale(deviceLocale);
  const copy = getProbeCopy(activeLocale);
  const effectiveWidth =
    state.widthMode === "auto"
      ? Math.min(dimensions.width, theme.touch.maxContentWidth.normal)
      : Math.min(state.widthMode, dimensions.width);
  const dialogWidth = Math.max(272, Math.min(342, effectiveWidth - 48));

  return (
    <View
      style={{
        flex: 1,
        paddingBottom: insets.bottom,
        paddingLeft: insets.left,
        paddingRight: insets.right,
        paddingTop: insets.top,
      }}
      testID="expo-ui-probe-screen"
    >
      <ScrollView
        contentContainerStyle={{
          alignItems: "center",
          paddingBottom: theme.spacing.section,
          paddingHorizontal: state.widthMode === "auto" ? theme.spacing.page : 0,
          paddingTop: theme.spacing.md,
        }}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={{
            gap: theme.spacing.md,
            maxWidth: state.widthMode === "auto" ? theme.touch.maxContentWidth.normal : effectiveWidth,
            paddingHorizontal: state.widthMode === "auto" ? 0 : theme.spacing.page,
            width: state.widthMode === "auto" ? "100%" : effectiveWidth,
          }}
        >
          <ProbeHeaderControls
            activeLocale={activeLocale}
            blockedDismissAttempts={state.blockedDismissAttempts}
            copy={copy}
            fontScale={dimensions.fontScale}
            insets={insets}
            lastEvent={state.lastEvent}
            onBack={onBack}
            onSelectLocale={state.setLocaleOverride}
            onSelectWidth={state.setWidthMode}
            theme={theme}
            widthMode={state.widthMode}
            windowSize={dimensions}
          />
          <ProbeUniversalControlsSection copy={copy} onLog={state.setLastEvent} theme={theme} />
          <ProbeCatalogSection copy={copy} locale={activeLocale} onLog={state.setLastEvent} theme={theme} />
          <ProbeOverlayTriggers
            copy={copy}
            onOpenComposeSheet={state.openComposeSheet}
            onOpenDownloadDialog={state.openDownloadDialog}
            onOpenHelpSheet={state.openHelpSheet}
            onOpenInteractiveSheet={state.openInteractiveSheet}
            theme={theme}
          />
          <ProbeGestureCaptureSection copy={copy} onLog={state.setLastEvent} theme={theme} />
        </View>
      </ScrollView>

      <NativeSurfaceHost
        pointerEvents="none"
        style={{ height: 1, left: 0, position: "absolute", top: 0, width: 1 }}
      >
        <ProbeHelpSheet
          bottomInset={insets.bottom}
          copy={copy}
          isPresented={state.helpOpen}
          onDismiss={(source) => {
            state.setHelpOpen(false);
            state.setLastEvent(`help-sheet:dismiss:${source}`);
          }}
          theme={theme}
        />
        <ProbeInteractiveSheet
          bottomInset={insets.bottom}
          copy={copy}
          isPresented={state.interactiveOpen}
          locale={activeLocale}
          onConfirm={({ hex, opacity, selectedId }) => {
            state.setInteractiveOpen(false);
            state.setLastEvent(`interactive-sheet:confirm:${selectedId}:${hex}:${opacity}%`);
          }}
          onDismiss={(source) => {
            state.setInteractiveOpen(false);
            state.setLastEvent(`interactive-sheet:dismiss:${source}`);
          }}
          onLog={state.setLastEvent}
          theme={theme}
        />
        <ComposeModalSheetProbe
          bottomInset={insets.bottom}
          copy={copy}
          isPresented={state.composeSheetOpen}
          onDismiss={(source) => {
            state.setComposeSheetOpen(false);
            state.setLastEvent(`compose-sheet:dismiss:${source}`);
          }}
          onLog={state.setLastEvent}
          theme={theme}
        />
        <ComposeDialogProbe
          copy={copy}
          dialogWidth={dialogWidth}
          isPresented={state.downloadOpen}
          onBlockedDismissAttempt={state.recordBlockedDismiss}
          progress={0.5}
          remainingSeconds={state.downloadSeconds}
          theme={theme}
        />
      </NativeSurfaceHost>
    </View>
  );
}
