import { IconAction, ScreenShell } from "@/components/ui";
import {
  darkTheme,
  lightTheme,
  type ThemePreference,
  useAppTheme,
  useThemeTransitionProgress,
} from "@/theme";
import * as Haptics from "expo-haptics";
import { type Href, useRouter } from "expo-router";
import { Fragment } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
} from "react-native-reanimated";
import {
  languageNativeLabels,
  type LanguagePreference,
  supportedLanguages,
} from "../../../../i18next/languages";
import { getAppVersionLabel } from "./app-version";
import { useAppPreferences } from "./AppPreferencesProvider";
import { LanguageOptionRow } from "./components/LanguageOptionRow";
import { ThemeOptionCard } from "./components/ThemeOptionCard";

export function SettingsScreen() {
  const { t } = useTranslation();
  const { radii, spacing, touch, typography } = useAppTheme();
  const themeProgress = useThemeTransitionProgress();
  const router = useRouter();
  const {
    languagePreference,
    setLanguagePreference,
    setThemePreference,
    themePreference,
  } = useAppPreferences();

  const versionLabel = getAppVersionLabel();

  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
      return;
    }
    router.replace("/" as Href);
  };

  const handleSelectTheme = (next: ThemePreference) => {
    if (next === themePreference) {
      return;
    }
    void Haptics.selectionAsync().catch(() => {});
    setThemePreference(next);
  };

  const handleSelectLanguage = (next: LanguagePreference) => {
    if (next === languagePreference) {
      return;
    }
    void Haptics.selectionAsync().catch(() => {});
    setLanguagePreference(next);
  };

  const inkTextStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      themeProgress.value,
      [0, 1],
      [lightTheme.colors.ink, darkTheme.colors.ink],
    ),
  }));

  const mutedTextStyle = useAnimatedStyle(() => ({
    color: interpolateColor(
      themeProgress.value,
      [0, 1],
      [lightTheme.colors.muted, darkTheme.colors.muted],
    ),
  }));

  const cardSurfaceStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      themeProgress.value,
      [0, 1],
      [lightTheme.colors.surfaceElevated, darkTheme.colors.surfaceElevated],
    ),
    borderColor: interpolateColor(
      themeProgress.value,
      [0, 1],
      [lightTheme.colors.border, darkTheme.colors.border],
    ),
  }));

  const dividerStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(
      themeProgress.value,
      [0, 1],
      [lightTheme.colors.border, darkTheme.colors.border],
    ),
  }));

  const languageOptions: {
    key: LanguagePreference;
    label: string;
    testID: string;
  }[] = [
    {
      key: "system",
      label: t("settings.languageSystem"),
      testID: "settings-language-system",
    },
    ...supportedLanguages.map((code) => ({
      key: code as LanguagePreference,
      label: languageNativeLabels[code],
      testID: `settings-language-${code}`,
    })),
  ];

  const header = (
    <View
      style={{
        alignItems: "center",
        flexDirection: "row",
        justifyContent: "space-between",
        minHeight: touch.controlHeight,
        width: "100%",
      }}
      testID="settings-toolbar"
    >
      <View style={{ alignItems: "flex-start", minWidth: touch.minTarget }}>
        <IconAction
          accessibilityLabel={t("settings.back")}
          icon="arrow-left"
          iconSize={22}
          onPress={handleBack}
          testID="settings-toolbar-back"
          tone="ink"
        />
      </View>
      <Animated.Text
        allowFontScaling={false}
        numberOfLines={1}
        style={[
          {
            flex: 1,
            fontFamily: typography.fontFamily.sans,
            fontSize: typography.subhead.fontSize,
            fontWeight: typography.subhead.fontWeight,
            lineHeight: typography.subhead.lineHeight,
            textAlign: "center",
          },
          inkTextStyle,
        ]}
        testID="settings-title"
      >
        {t("settings.title")}
      </Animated.Text>
      <View style={{ minWidth: touch.minTarget }} />
    </View>
  );

  return (
    <ScreenShell
      avoidKeyboard={false}
      centerContent={false}
      contentGap={28}
      contentStyle={{ paddingTop: spacing.comfortable }}
      header={header}
      scrollable
      scrollTestID="settings-scroll"
      testID="settings-screen"
    >
      <View style={{ gap: 10, width: "100%" }} testID="settings-theme-section">
        <Animated.Text
          allowFontScaling={false}
          style={[
            {
              fontFamily: typography.fontFamily.sans,
              fontSize: typography.caption.fontSize,
              fontWeight: "600",
              lineHeight: typography.caption.lineHeight,
            },
            mutedTextStyle,
          ]}
        >
          {t("settings.themeSection")}
        </Animated.Text>
        <View
          accessibilityRole="radiogroup"
          style={{ flexDirection: "row", gap: 10, width: "100%" }}
        >
          <ThemeOptionCard
            icon="smartphone"
            label={t("settings.themeSystem")}
            onPress={() => handleSelectTheme("system")}
            selected={themePreference === "system"}
            testID="settings-theme-system"
          />
          <ThemeOptionCard
            icon="sun"
            label={t("settings.themeLight")}
            onPress={() => handleSelectTheme("light")}
            selected={themePreference === "light"}
            testID="settings-theme-light"
          />
          <ThemeOptionCard
            icon="moon"
            label={t("settings.themeDark")}
            onPress={() => handleSelectTheme("dark")}
            selected={themePreference === "dark"}
            testID="settings-theme-dark"
          />
        </View>
      </View>

      <View
        style={{ gap: 10, width: "100%" }}
        testID="settings-language-section"
      >
        <Animated.Text
          allowFontScaling={false}
          style={[
            {
              fontFamily: typography.fontFamily.sans,
              fontSize: typography.caption.fontSize,
              fontWeight: "600",
              lineHeight: typography.caption.lineHeight,
            },
            mutedTextStyle,
          ]}
        >
          {t("settings.languageSection")}
        </Animated.Text>
        <Animated.View
          accessibilityRole="radiogroup"
          style={[
            {
              borderRadius: radii.action,
              borderWidth: 1,
              overflow: "hidden",
              width: "100%",
            },
            cardSurfaceStyle,
          ]}
        >
          {languageOptions.map((option, index) => (
            <Fragment key={option.key}>
              {index > 0 ? (
                <Animated.View
                  style={[{ height: 1, width: "100%" }, dividerStyle]}
                />
              ) : null}
              <LanguageOptionRow
                label={option.label}
                onPress={() => handleSelectLanguage(option.key)}
                selected={languagePreference === option.key}
                testID={option.testID}
              />
            </Fragment>
          ))}
        </Animated.View>
      </View>

      <View style={{ gap: 10, width: "100%" }} testID="settings-about-section">
        <Animated.Text
          allowFontScaling={false}
          style={[
            {
              fontFamily: typography.fontFamily.sans,
              fontSize: typography.caption.fontSize,
              fontWeight: "600",
              lineHeight: typography.caption.lineHeight,
            },
            mutedTextStyle,
          ]}
        >
          {t("settings.aboutSection")}
        </Animated.Text>
        <Animated.View
          style={[
            {
              alignItems: "center",
              borderRadius: radii.action,
              borderWidth: 1,
              flexDirection: "row",
              gap: 12,
              justifyContent: "space-between",
              minHeight: 54,
              paddingHorizontal: 16,
              paddingVertical: 12,
              width: "100%",
            },
            cardSurfaceStyle,
          ]}
          testID="settings-version-row"
        >
          <Animated.Text
            allowFontScaling={false}
            style={[
              {
                fontFamily: typography.fontFamily.sans,
                fontSize: typography.bodyStrong.fontSize,
                fontWeight: "500",
                lineHeight: typography.bodyStrong.lineHeight,
              },
              inkTextStyle,
            ]}
          >
            {t("settings.versionLabel")}
          </Animated.Text>
          <Animated.Text
            allowFontScaling={false}
            style={[
              {
                fontFamily: typography.fontFamily.sans,
                fontSize: 14,
                fontVariant: ["tabular-nums"],
                fontWeight: "500",
                lineHeight: 20,
              },
              mutedTextStyle,
            ]}
            testID="settings-app-version"
          >
            {versionLabel}
          </Animated.Text>
        </Animated.View>
      </View>
    </ScreenShell>
  );
}
