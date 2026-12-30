import { AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { useTranslation } from "react-i18next";
import { Pressable, View } from "react-native";
import type { ButtonIdentifierAppearance } from "../../model/button-identifier-color";
import type { ButtonIdentifierContentMode } from "../../model/button-identifier-content";
import type { ButtonIdentifierPositions } from "../../model/button-identifier-layout";
import type {
  ImageTransform,
  PickedImage,
  QuickPanelPreset,
} from "../../model/types";
import type { InspectableButtonPanel } from "../focused-button-inspector";
import type { AnimatedButtonIdentifierAppearance } from "./button-identifier-animated-appearance";
import {
  APPEARANCE_PREVIEW_STAGE_HEIGHT,
  FocusedButtonAppearancePreview,
} from "./FocusedButtonAppearancePreview";

interface ButtonAppearancePreviewStageProps {
  animatedAppearance: AnimatedButtonIdentifierAppearance;
  appearance: ButtonIdentifierAppearance;
  buttonIdentifierContentMode: ButtonIdentifierContentMode;
  buttonPanelOpacity: number;
  focusedIndex: number;
  hidden?: boolean;
  identifierPositions: ButtonIdentifierPositions;
  image: PickedImage;
  onNext: () => void;
  onPrevious: () => void;
  panel: InspectableButtonPanel | undefined;
  preset: QuickPanelPreset;
  previewUri: string;
  total: number;
  transform: ImageTransform;
}

export function ButtonAppearancePreviewStage(
  props: ButtonAppearancePreviewStageProps,
) {
  const { t } = useTranslation();
  const { colors, radii } = useAppTheme();

  if (!props.panel) {
    return (
      <View
        style={{
          alignItems: "center",
          backgroundColor: colors.surfaceElevated,
          borderRadius: radii.large,
          flexDirection: "row",
          gap: 14,
          minHeight: APPEARANCE_PREVIEW_STAGE_HEIGHT,
          paddingHorizontal: 20,
          paddingVertical: 16,
          width: "100%",
        }}
        testID="button-appearance-unavailable"
      >
        <Lucide color={colors.warning} name="image-off" size={24} />
        <View style={{ flex: 1, gap: 4 }}>
          <AppText align="center" tone="ink" variant="bodyStrong">
            {t("customize.buttonAppearanceUnavailable")}
          </AppText>
          <AppText align="center" tone="secondary" variant="caption">
            {t("customize.buttonAppearanceUnavailableHint")}
          </AppText>
        </View>
      </View>
    );
  }

  return (
    <View style={{ alignItems: "center", gap: 10, width: "100%" }}>
      <View
        style={{
          alignItems: "center",
          flexDirection: "row",
          height: APPEARANCE_PREVIEW_STAGE_HEIGHT,
          width: "100%",
        }}
        testID="button-appearance-preview-stage"
      >
        {props.total > 1 ? (
          <Pressable
            accessibilityLabel={t("customize.buttonAppearancePrevious")}
            accessibilityRole="button"
            onPress={props.onPrevious}
            style={({ pressed }) => ({
              alignItems: "center",
              borderRadius: radii.full,
              height: 48,
              justifyContent: "center",
              opacity: pressed ? 0.65 : 1,
              width: 48,
            })}
            testID="button-appearance-previous"
          >
            <Lucide color={colors.highlight} name="chevron-left" size={20} />
          </Pressable>
        ) : null}
        {!props.hidden ? (
          <FocusedButtonAppearancePreview
            animatedAppearance={props.animatedAppearance}
            appearance={props.appearance}
            buttonIdentifierContentMode={props.buttonIdentifierContentMode}
            buttonPanelOpacity={props.buttonPanelOpacity}
            hasCycleArrows={props.total > 1}
            identifierPositions={props.identifierPositions}
            image={props.image}
            panel={props.panel}
            preset={props.preset}
            previewUri={props.previewUri}
            transform={props.transform}
          />
        ) : (
          <View style={{ flex: 1, height: APPEARANCE_PREVIEW_STAGE_HEIGHT }} />
        )}
        {props.total > 1 ? (
          <Pressable
            accessibilityLabel={t("customize.buttonAppearanceNext")}
            accessibilityRole="button"
            onPress={props.onNext}
            style={({ pressed }) => ({
              alignItems: "center",
              borderRadius: radii.full,
              height: 48,
              justifyContent: "center",
              opacity: pressed ? 0.65 : 1,
              width: 48,
            })}
            testID="button-appearance-next"
          >
            <Lucide color={colors.highlight} name="chevron-right" size={20} />
          </Pressable>
        ) : null}
      </View>
      {props.total > 1 ? (
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={{ alignItems: "center", flexDirection: "row", gap: 8 }}
          testID="button-appearance-dots"
        >
          {Array.from({ length: props.total }, (_, index) => {
            const active = index === props.focusedIndex;
            return (
              <View
                key={index}
                style={{
                  backgroundColor: active ? colors.highlight : colors.muted,
                  borderRadius: 4,
                  height: 7,
                  opacity: active ? 1 : 0.45,
                  width: 7,
                }}
              />
            );
          })}
        </View>
      ) : null}
    </View>
  );
}
