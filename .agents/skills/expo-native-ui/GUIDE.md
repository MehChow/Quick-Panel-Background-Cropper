# Native Expo interfaces

Use the project's existing styling, approved components and development environment. QPBC uses Uniwind, AniUI for routine maintenance and QPBC Dev for device work. Use the OpenPencil design system for the revamp. Adapt imported examples to project naming and React Compiler rules.

## Layout and accessibility

Use flexible layouts and current window dimensions. Account for safe areas, keyboard insets, long translations and large text. Let a virtualized list own its scrolling. Full-bleed canvases may need a different treatment. Keep primary actions reachable and preserve platform back and dismiss behavior.

Expose accessible control names, roles, states and feedback. Respect the approved navigation chrome, typography, spacing, shadows and interaction design. Use `expo-image` for raster images. Choose platform-specific icon sources where applicable.

## Behavior

Exercise the primary task and relevant failure and recovery paths. Loading, empty, error and content states must remain distinguishable. Preserve drafts on save failure and dismiss only after a successful commit. Check keyboard access, navigation, long labels and missing media where applicable. Report unverified cases.

## Optional semantic color example

For a surface using Expo Router semantic colors, adapt these examples to the approved palette. Keep the project's existing theme as the source of truth.

```tsx
// theme/colors.ts
import { Platform } from "react-native";
import { Color } from "expo-router";

export const colors = {
  label: Platform.select({
    ios: Color.ios.label,
    android: Color.android.dynamic.onSurface,
    default: "#000000",
  })!,
  secondaryLabel: Platform.select({
    ios: Color.ios.secondaryLabel,
    android: Color.android.dynamic.onSurfaceVariant,
    default: "#3c3c43",
  })!,
  separator: Platform.select({
    ios: Color.ios.separator,
    android: Color.android.dynamic.outlineVariant,
    default: "#c6c6c8",
  })!,
  systemBackground: Platform.select({
    ios: Color.ios.systemBackground,
    android: Color.android.dynamic.surface,
    default: "#ffffff",
  })!,
  secondarySystemBackground: Platform.select({
    ios: Color.ios.secondarySystemBackground,
    android: Color.android.dynamic.surfaceVariant,
    default: "#f2f2f7",
  })!,
  systemBlue: Platform.select({
    ios: Color.ios.systemBlue,
    android: Color.android.dynamic.primary,
    default: "#007aff",
  })!,
};
```

```tsx
import { colors } from "@/theme/colors";

<View style={{ backgroundColor: colors.systemBackground }}>
  <Text style={{ color: colors.label }}>Title</Text>
</View>;
```

- iOS re-resolves these colors automatically when the system theme changes. On Android, call `useColorScheme()` inside any component that renders them so it re-renders when the theme flips (required when React Compiler memoizes the component).
- Don't pass `Color` / `PlatformColor` values into Reanimated styles — they are opaque native color objects, not strings; use static colors there.
- `Platform.select({...})!` returns `string | OpaqueColorValue`. Most React Native style props accept `ColorValue` (`string | OpaqueColorValue`) so this works fine. But some third-party props only accept `string` (e.g. `tintColor` on `expo-image`). Cast when needed: `colors.label as string`.

## Text Styling

- Add the `selectable` prop to every `<Text/>` element displaying important data or error messages
- Counters should use `{ fontVariant: 'tabular-nums' }` for alignment

Report relevant documentation discrepancies to the user. Send feedback externally only when explicitly authorized.
