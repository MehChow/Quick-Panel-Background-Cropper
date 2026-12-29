import { ActionButton, AppBottomSheet, AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import { View } from "react-native";
import type { GalleryCopy } from "./gallery-copy";

interface GalleryHelpSheetProps {
  copy: GalleryCopy;
  onClose: (reason: string) => void;
  visible: boolean;
}

export function GalleryHelpSheet({ copy, onClose, visible }: GalleryHelpSheetProps) {
  const { colors, radii } = useAppTheme();

  return (
    <AppBottomSheet
      body={copy.helpBody}
      footer={
        <ActionButton
          fullWidth
          label={copy.gotItAction}
          onPress={() => onClose("cta")}
          size="large"
          testID="gallery-help-sheet-cta"
        />
      }
      onDismiss={() => onClose("dismiss")}
      scrollTestID="gallery-help-sheet-scroll"
      testID="gallery-help-sheet"
      title={copy.helpTitle}
      visible={visible}
    >
      {copy.helpRows.map((row) => (
        <View
          key={row.name}
          style={{
            backgroundColor: colors.surfaceElevated,
            borderColor: colors.border,
            borderRadius: radii.action,
            borderWidth: 1,
            gap: 4,
            padding: 14,
          }}
        >
          <View style={{ alignItems: "center", flexDirection: "row", gap: 8 }}>
            <AppText tone="ink" variant="bodyStrong">
              {row.name}
            </AppText>
            {row.badge ? (
              <View
                style={{
                  backgroundColor: colors.surfaceActive,
                  borderRadius: radii.full,
                  paddingHorizontal: 8,
                  paddingVertical: 2,
                }}
              >
                <AppText tone="highlight" variant="micro">
                  {row.badge}
                </AppText>
              </View>
            ) : null}
          </View>
          <AppText tone="secondary" variant="caption">
            {row.detail}
          </AppText>
        </View>
      ))}
      <AppText tone="muted" variant="caption">
        {copy.helpNote}
      </AppText>
    </AppBottomSheet>
  );
}
