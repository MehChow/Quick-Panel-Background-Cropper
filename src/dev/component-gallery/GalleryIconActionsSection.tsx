import {
  AppText,
  CompactStepper,
  IconAction,
  InlineNotice,
  SearchInput,
  SegmentedControl,
  ToggleRow,
} from "@/components/ui";
import { useAppTheme } from "@/theme";
import { useState } from "react";
import { View } from "react-native";
import type { GalleryCopy } from "./gallery-copy";

interface GalleryIconActionsSectionProps {
  copy: GalleryCopy;
  onLog: (entry: string) => void;
}

export function GalleryIconActionsSection({
  copy,
  onLog,
}: GalleryIconActionsSectionProps) {
  const { colors, radii, spacing } = useAppTheme();
  const [checked, setChecked] = useState(true);
  const [searchValue, setSearchValue] = useState("");
  const [tab, setTab] = useState<"preset" | "generic">("preset");
  const [stepperValue, setStepperValue] = useState(4);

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
      testID="gallery-icon-actions-section"
    >
      <AppText tone="highlight" variant="micro">
        ICON ACTIONS · 48×48 DP MIN TARGET / 8 DP GAP
      </AppText>
      <View
        style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}
        testID="gallery-icon-actions-row"
      >
        <IconAction
          accessibilityLabel={copy.defaultLabel}
          icon="chevron-left"
          onPress={() => onLog("icon:default")}
          surface="elevated"
          testID="gallery-icon-default"
        />
        <IconAction
          accessibilityLabel={copy.pressedLabel}
          icon="chevron-right"
          onPress={() => onLog("icon:pressed")}
          pressed
          surface="elevated"
          testID="gallery-icon-pressed"
        />
        <IconAction
          accessibilityLabel={copy.focusedLabel}
          focused
          icon="sparkles"
          onPress={() => onLog("icon:focused")}
          surface="elevated"
          testID="gallery-icon-focused"
        />
        <IconAction
          accessibilityLabel={copy.disabledLabel}
          disabled
          icon="sliders-horizontal"
          surface="elevated"
          testID="gallery-icon-disabled"
        />
        <IconAction
          accessibilityLabel={copy.busyLabel}
          busy
          icon="loader-circle"
          surface="elevated"
          testID="gallery-icon-busy"
        />
        <IconAction
          accessibilityLabel={copy.selectedLabel}
          icon="check"
          onPress={() => onLog("icon:selected")}
          selected
          surface="elevated"
          testID="gallery-icon-selected"
        />
        <IconAction
          accessibilityLabel={copy.errorLabel}
          error
          icon="circle-alert"
          onPress={() => onLog("icon:error")}
          surface="elevated"
          testID="gallery-icon-error"
        />
        <IconAction
          accessibilityLabel={copy.peek}
          compactLabel
          label={copy.peek}
          icon="eye"
          iconSize={16}
          surface="elevated"
          tone="highlight"
          onPress={() => onLog("icon:peek")}
        />
      </View>
      <ToggleRow icon="sun" label={copy.brightness} value={checked} onValueChange={setChecked} />
      <SearchInput
        clearAccessibilityLabel={copy.clearSearchLabel}
        onChangeText={setSearchValue}
        placeholder={copy.searchPlaceholder}
        testID="gallery-search-input"
        value={searchValue}
      />
      <SegmentedControl
        onValueChange={setTab}
        options={[
          { label: copy.presetTabLabel, value: "preset" },
          { label: copy.genericTabLabel, value: "generic" },
        ]}
        testID="gallery-segmented-control"
        value={tab}
      />
      <CompactStepper
        decrementAccessibilityLabel={copy.decrementLabel}
        decrementTestID="gallery-stepper-decrement"
        incrementAccessibilityLabel={copy.incrementLabel}
        incrementTestID="gallery-stepper-increment"
        onChange={(next) => {
          setStepperValue(next);
          onLog(`stepper:${next}`);
        }}
        testID="gallery-compact-stepper"
        value={stepperValue}
        valueTestID="gallery-stepper-value"
      />
      <InlineNotice message={copy.noticeErrorText} testID="gallery-inline-notice" tone="error" />
    </View>
  );
}
