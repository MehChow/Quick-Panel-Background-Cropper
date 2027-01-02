import { useAppTheme } from "@/theme";
import { Lucide } from "@react-native-vector-icons/lucide";
import { type ComponentRef, type Ref, useState } from "react";
import { Pressable, TextInput, View } from "react-native";

export type SearchInputRef = ComponentRef<typeof TextInput>;

export interface SearchInputProps {
  accessibilityLabel?: string;
  clearAccessibilityLabel: string;
  onChangeText: (text: string) => void;
  onSubmitEditing?: () => void;
  placeholder: string;
  ref?: Ref<SearchInputRef>;
  testID?: string;
  value: string;
}

export function SearchInput({
  accessibilityLabel,
  clearAccessibilityLabel,
  onChangeText,
  onSubmitEditing,
  placeholder,
  ref,
  testID,
  value,
}: SearchInputProps) {
  const { colors, radii, touch, typography } = useAppTheme();
  const [focused, setFocused] = useState(false);
  const hasValue = value.length > 0;

  return (
    <View
      style={{
        alignItems: "center",
        backgroundColor: colors.canvas,
        borderColor: focused ? colors.focus : colors.border,
        borderRadius: radii.action,
        borderWidth: focused ? 2 : 1,
        flex: 1,
        flexDirection: "row",
        gap: 10,
        height: touch.controlHeight,
        paddingLeft: 14,
        paddingRight: hasValue ? 0 : 14,
      }}
      testID={testID ? `${testID}-container` : undefined}
    >
      <Lucide
        accessible={false}
        color={focused ? colors.highlight : colors.muted}
        name="search"
        size={18}
      />
      <TextInput
        ref={ref}
        accessibilityLabel={accessibilityLabel ?? placeholder}
        autoCapitalize="none"
        autoCorrect={false}
        importantForAutofill="no"
        onBlur={() => setFocused(false)}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onSubmitEditing={onSubmitEditing}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        returnKeyType="search"
        selectionColor={colors.highlight}
        style={{
          color: colors.ink,
          flex: 1,
          fontFamily: typography.body.fontFamily,
          fontSize: typography.body.fontSize,
          lineHeight: 20,
          paddingVertical: 0,
          textAlignVertical: "center",
        }}
        testID={testID}
        value={value}
      />
      {hasValue ? (
        <Pressable
          accessibilityLabel={clearAccessibilityLabel}
          accessibilityRole="button"
          hitSlop={4}
          onPress={() => onChangeText("")}
          style={({ pressed }) => ({
            alignItems: "center",
            height: touch.controlHeight,
            justifyContent: "center",
            opacity: pressed ? 0.72 : 1,
            width: touch.controlHeight,
          })}
          testID={testID ? `${testID}-clear` : undefined}
        >
          <Lucide
            accessible={false}
            color={focused ? colors.secondary : colors.muted}
            name="x"
            size={18}
          />
        </Pressable>
      ) : null}
    </View>
  );
}
