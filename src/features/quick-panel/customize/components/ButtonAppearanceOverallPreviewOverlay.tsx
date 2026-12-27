import { ActionButton, AppText, QuietToolbar } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { useTranslation } from "react-i18next";
import { useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { ButtonIdentifierAppearance } from "../../model/button-identifier-color";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import type { ButtonIdentifierPositions } from "../../model/button-identifier-layout";
import type {
  ImageTransform,
  PickedImage,
  QuickPanelPreset,
} from "../../model/types";
import { AppGradientBackground } from "../../shared/AppGradientBackground";
import type { AnimatedButtonIdentifierAppearance } from "./button-identifier-animated-appearance";
import { QuickPanelPreview } from "./QuickPanelPreview";

interface ButtonAppearanceOverallPreviewOverlayProps {
  animatedAppearance?: AnimatedButtonIdentifierAppearance;
  buttonIdentifierAppearance: ButtonIdentifierAppearance;
  buttonPanelOpacity: number;
  identifierPositions: ButtonIdentifierPositions;
  image: PickedImage;
  onDismiss: () => void;
  preset: QuickPanelPreset;
  previewUri: string;
  buttonIdentifierContentMode: ButtonIdentifierContentMode;
  transform: ImageTransform;
}

export function ButtonAppearanceOverallPreviewOverlay(
  props: ButtonAppearanceOverallPreviewOverlayProps,
) {
  const { t } = useTranslation();
  const { spacing, touch } = useAppTheme();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();

  return (
    <View
      accessibilityViewIsModal
      style={{ flex: 1 }}
      testID="button-appearance-overall-preview-overlay"
    >
      <AppGradientBackground />
      <View
        style={{
          flex: 1,
          paddingBottom: Math.max(touch.controlHeight, insets.bottom + spacing.md),
          paddingHorizontal: spacing.page,
          paddingTop: insets.top + spacing.sm,
        }}
      >
        <QuietToolbar
          backAccessibilityLabel={t("customize.buttonAppearanceOverallPreviewClose")}
          onBack={props.onDismiss}
          prominentTitle
          subtitle={t("customize.appearanceFullPreviewSubtitle")}
          testID="button-appearance-full-preview-toolbar"
          title={t("customize.appearanceFullPreview")}
        />
        <View
          style={{
            alignItems: "center",
            flex: 1,
            gap: 24,
            justifyContent: "center",
            paddingVertical: 16,
          }}
        >
          <QuickPanelPreview
            animatedButtonIdentifierAppearance={props.animatedAppearance}
            buttonIdentifierAppearance={props.buttonIdentifierAppearance}
            buttonPanelOpacity={props.buttonPanelOpacity}
            identifierPositions={props.identifierPositions}
            image={props.image}
            interactive={false}
            maxHeight={Math.min(windowHeight * 0.52, 420)}
            onAdjustingChange={() => undefined}
            onTransformChange={() => undefined}
            preset={props.preset}
            previewUri={props.previewUri}
            showAppGradientBackground
            buttonIdentifierContentMode={props.buttonIdentifierContentMode}
            transform={props.transform}
          />
          <AppText
            align="center"
            style={{ maxWidth: 320 }}
            tone="secondary"
            variant="body"
          >
            {t("customize.appearanceFullPreviewNote")}
          </AppText>
        </View>
        <ActionButton
          fullWidth
          label={t("customize.appearanceBackToSheet")}
          onPress={props.onDismiss}
          testID="button-appearance-full-preview-back"
        />
      </View>
    </View>
  );
}
