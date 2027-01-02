import { AppText, PairedActionFooter } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { useTranslation } from "react-i18next";
import { Keyboard, Pressable, View } from "react-native";
import { AppearanceInlineAction } from "./AppearanceOpacityActions";

interface HeaderProps {
  hideFullPreview?: boolean;
  onOpenFullPreview: () => void;
}

export function AppearanceHeader({ hideFullPreview, onOpenFullPreview }: HeaderProps) {
  const { t } = useTranslation();
  const { colors, radii, spacing } = useAppTheme();
  return (
    <>
      <View style={{ alignItems: "center", paddingBottom: 4, paddingTop: 10 }}>
        <View
          style={{
            backgroundColor: colors.borderStrong,
            borderRadius: radii.full,
            height: 4,
            width: 40,
          }}
        />
      </View>
      <View
        style={{
          alignItems: "center",
          flexDirection: "row",
          flexWrap: "wrap",
          gap: 8,
          justifyContent: "space-between",
          paddingBottom: 10,
          paddingHorizontal: spacing.page,
          paddingTop: 4,
        }}
      >
        <View style={{ flexShrink: 1 }}>
          <AppText tone="ink" variant="title">
            {t("customize.appearanceRowTitle")}
          </AppText>
          <AppText tone="muted" variant="caption">
            {t("customize.appearanceAllButtons")}
          </AppText>
        </View>
        {!hideFullPreview ? (
          <Pressable
            accessibilityHint={t("customize.buttonAppearanceOverallPreviewHint")}
            accessibilityLabel={t("customize.appearanceFullPreview")}
            accessibilityRole="button"
            onPress={() => {
              Keyboard.dismiss();
              onOpenFullPreview();
            }}
            style={({ pressed }) => ({
              alignItems: "center",
              flexDirection: "row",
              gap: 6,
              minHeight: 48,
              opacity: pressed ? 0.65 : 1,
              paddingHorizontal: 8,
            })}
            testID="button-appearance-full-preview"
          >
            <Lucide color={colors.highlight} name="maximize-2" size={16} />
            <AppText tone="highlight" variant="bodyStrong">
              {t("customize.appearanceFullPreview")}
            </AppText>
          </Pressable>
        ) : null}
      </View>

    </>
  );
}

interface FooterProps {
  bottomPadding: number;
  confirmDisabled: boolean;
  onCancel: () => void;
  onConfirm: () => void;
  onRestoreDefaults: () => void;
  onUndoDefaults?: () => void;
}

export function AppearanceFooter({
  bottomPadding, confirmDisabled, onCancel, onConfirm, onRestoreDefaults, onUndoDefaults,
}: FooterProps) {
  const { t } = useTranslation();
  const { colors, spacing } = useAppTheme();
  return (
    <View
      style={{
        gap: 8,
        paddingBottom: bottomPadding,
        paddingHorizontal: spacing.page,
        paddingTop: 4,
      }}
      testID="button-appearance-footer"
    >
      {onUndoDefaults ? (
        <View style={{ alignItems: "center", flexDirection: "row", gap: 10, justifyContent: "center" }}>
          <AppText tone="secondary" style={{ flexShrink: 1 }} align="center">
            {t("customize.appearanceDefaultsRestored")}
          </AppText>
          <AppText tone="muted">·</AppText>
          <AppearanceInlineAction onPress={onUndoDefaults} testID="appearance-defaults-undo" />
        </View>
      ) : (
        <Pressable
          accessibilityRole="button"
          onPress={onRestoreDefaults}
          style={({ pressed }) => ({
            alignItems: "center",
            flexDirection: "row",
            gap: 8,
            justifyContent: "center",
            minHeight: 48,
            opacity: pressed ? 0.65 : 1,
          })}
          testID="appearance-restore-defaults"
        >
          <Lucide color={colors.secondary} name="rotate-ccw" size={16} />
          <AppText tone="secondary" variant="bodyStrong">
            {t("customize.appearanceRestoreDefaults")}
          </AppText>
        </Pressable>
      )}
      <PairedActionFooter
        primaryAction={{
          disabled: confirmDisabled,
          label: t("common.confirm"),
          onPress: onConfirm,
          testID: "button-appearance-confirm",
        }}
        secondaryAction={{
          label: t("common.cancel"),
          onPress: onCancel,
          testID: "button-appearance-cancel",
        }}
        size="large"
      />
    </View>
  );
}
