# 05: Build the shared controls and responsive layout

**What to build:** Give every workflow the same readable navigation, actions, feedback and overlay behavior.

**Blocked by:** [04 Prove Expo UI interactions on Android](04-expo-ui-probe.md)

**Status:** done

- [x] Build the minimum proven set for Landing and Help, including type, icon action, primary/secondary actions, paired footer, toolbar, anchored screen shell, dialog and scrollable sheet. Expose typed values and events without workflow or storage imports.
- [x] Demonstrate default, pressed, focused, disabled, busy, selected and error states where applicable in the development gallery. Match the 24 inset, 48 minimum touch area, 56 large action, 16 action radius and 28 sheet radius at reference size.
- [x] Keep the middle group centered with bounded overflow and anchored actions. Check short phones, width caps, keyboard, long translations and Back ownership in both themes.
- [x] Add import-boundary and interaction tests. Block new AniUI callers while allowing the inventoried legacy callers until their replacements land. Document how a feature requests a new variant.
- [x] Extend the development capture harness beyond English and Traditional Chinese to Spanish. Record the device scheme in evidence and distinguish light and dark baselines. Confirm a mismatched scheme or locale fails the check.

**Shared 2.0 UI library:** `src/components/ui/*`
**Dev-only component gallery:** `/component-gallery` (`src/app/component-gallery.tsx`, `src/dev/component-gallery/*`)

[Release specification](../spec.md) · [Shared acceptance checks](../README.md#shared-acceptance-checks)
