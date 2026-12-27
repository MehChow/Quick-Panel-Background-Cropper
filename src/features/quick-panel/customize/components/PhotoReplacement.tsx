import { AppDialog, AppText, PairedActionFooter } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { useTranslation } from "react-i18next";
import { ScrollView, StyleSheet, View } from "react-native";
import { ImagePickerCard } from "./ImagePickerCard";

interface Props {
  busy: boolean;
  errorKey: string | null;
  onKeep: () => void;
  onRetry: () => void;
}

export function PhotoReplacement({ busy, errorKey, onKeep, onRetry }: Props) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  if (busy) {
    return (
      <ScrollView style={[StyleSheet.absoluteFill, { backgroundColor: colors.scrim + "A3" }]}
        contentContainerStyle={{ flexGrow: 1, justifyContent: "center", alignItems: "center", padding: 20 }}>
        <View style={{ width: "100%", maxWidth: 350, paddingVertical: 18, paddingHorizontal: 8,
          borderRadius: 32, backgroundColor: colors.surface }}>
          <ImagePickerCard stage="replacingPhoto" />
        </View>
      </ScrollView>
    );
  }
  if (!errorKey) return null;
  return (
    <AppDialog visible tone="error" icon="image-off" onDismiss={onKeep}
      title={t("customize.replacementFailed")} body={t("customize.replacementFailedBody")}
      actions={<PairedActionFooter gap={12}
        secondaryAction={{ label: t("customize.keepCurrent"), onPress: onKeep }}
        primaryAction={{ label: t("customize.tryAnother"), onPress: onRetry }}
      />}>
      {errorKey !== "errors.unableToProcessImage" && (
        <AppText tone="error" variant="caption">{t(errorKey)}</AppText>
      )}
    </AppDialog>
  );
}
