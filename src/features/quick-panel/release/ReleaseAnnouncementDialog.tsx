import { ActionButton, AppDialog, AppText } from "@/components/ui";
import { useAppTheme } from "@/theme";
import * as Application from "expo-application";
import { Image } from "expo-image";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import {
  guidedRevampAnnouncementId,
  parseReleaseAnnouncementSections,
  type ReleaseAnnouncementDescriptor,
} from "./ReleaseAnnouncementContent";

interface ReleaseAnnouncementDialogProps {
  descriptor: ReleaseAnnouncementDescriptor;
  onDismiss: () => void;
  open: boolean;
  pendingUpgradeNote?: boolean;
}

export function ReleaseAnnouncementDialog({
  descriptor,
  onDismiss,
  open,
  pendingUpgradeNote = false,
}: ReleaseAnnouncementDialogProps) {
  const { t } = useTranslation();
  const { colors } = useAppTheme();
  const version = Application.nativeApplicationVersion;
  const badge = version ? `v${version}` : undefined;
  const rawBody = t(descriptor.bodyKey);
  const sections = parseReleaseAnnouncementSections(rawBody);
  const useStructuredList = sections.some((section) => section.items.length > 0);

  const showUpgradeNote =
    descriptor.id === guidedRevampAnnouncementId || pendingUpgradeNote;
  const hasContent =
    useStructuredList ||
    showUpgradeNote ||
    Boolean(descriptor.mediaSources?.length);

  return (
    <AppDialog
      actions={
        <ActionButton
          fullWidth
          label={t(descriptor.actionKey)}
          onPress={onDismiss}
          size="compact"
          testID="release-announcement-action"
          variant="primary"
        />
      }
      badge={badge}
      body={useStructuredList ? undefined : rawBody}
      dismissible
      icon="sparkles"
      onDismiss={onDismiss}
      testID="release-announcement-dialog"
      title={t(descriptor.titleKey)}
      tone="highlight"
      visible={open}
    >
      {hasContent ? (
        <>
          {useStructuredList ? (
            <View style={{ gap: 12 }} testID="release-announcement-list">
              {sections.map((section, sectionIndex) => (
                <View
                  key={section.heading ?? sectionIndex}
                  style={{ gap: 4 }}
                  testID={`release-announcement-section-${sectionIndex}`}
                >
                  {section.heading ? (
                    <AppText
                      style={{ fontWeight: "700" }}
                      tone="highlight"
                      variant="caption"
                    >
                      {section.heading}
                    </AppText>
                  ) : null}
                  {section.items.map((item, itemIndex) => (
                    <View
                      key={itemIndex}
                      style={{ flexDirection: "row", gap: 8 }}
                    >
                      <View
                        style={{
                          height: 20,
                          justifyContent: "center",
                          width: 6,
                        }}
                      >
                        <View
                          style={{
                            backgroundColor: colors.highlight,
                            borderRadius: 999,
                            height: 4,
                            width: 4,
                          }}
                        />
                      </View>
                      <AppText
                        style={{ flex: 1, fontSize: 14, lineHeight: 20 }}
                        tone="secondary"
                        variant="body"
                      >
                        {item}
                      </AppText>
                    </View>
                  ))}
                </View>
              ))}
            </View>
          ) : null}

          {showUpgradeNote ? (
            <View
              style={{
                backgroundColor: colors.surfaceElevated,
                borderColor: colors.border,
                borderRadius: 14,
                borderWidth: 1,
                gap: 4,
                paddingHorizontal: 12,
                paddingVertical: 10,
              }}
              testID="release-upgrade-note-card"
            >
              <AppText
                style={{ fontWeight: "700" }}
                testID="release-upgrade-note-title"
                tone="ink"
                variant="caption"
              >
                {t("resetUpgrade.noteTitle")}
              </AppText>
              <AppText
                style={{ fontSize: 13, fontWeight: "400", lineHeight: 19 }}
                testID="release-upgrade-note"
                tone="secondary"
                variant="caption"
              >
                {t("resetUpgrade.note")}
              </AppText>
            </View>
          ) : null}

          {descriptor.mediaSources?.length ? (
            <View
              style={{
                alignSelf: "center",
                borderRadius: 16,
                flexDirection: "row",
                gap: 8,
                height: 120,
                overflow: "hidden",
                width: 240,
              }}
              testID="release-announcement-media-wrapper"
            >
              {descriptor.mediaSources.map((source, index) => (
                <Image
                  key={index}
                  accessibilityLabel={
                    index === 0 && descriptor.mediaAccessibilityKey
                      ? t(descriptor.mediaAccessibilityKey)
                      : undefined
                  }
                  accessible={
                    index === 0 && Boolean(descriptor.mediaAccessibilityKey)
                  }
                  contentFit="contain"
                  source={source}
                  style={{ flex: 1, height: "100%" }}
                  testID="release-announcement-media"
                />
              ))}
            </View>
          ) : null}
        </>
      ) : undefined}
    </AppDialog>
  );
}
