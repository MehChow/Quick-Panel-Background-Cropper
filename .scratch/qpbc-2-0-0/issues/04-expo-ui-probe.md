# 04: Prove Expo UI interactions on Android

**What to build:** Show that the intended controls work on the actual phone before using them in multiple workflows.

**Blocked by:** [03 Follow device appearance across the app shell](03-theme.md)

**Status:** done

- [x] Use a development-only fixture to try standard and disabled actions, text entry, a toggle, stepped slider, selected catalog row, dismissible Help and a non-dismissible download. Try universal controls in a Host first.
- [x] Exercise a sheet with a scrollable list, focused HEX field, keyboard, equal footer, gesture-driven slider, Android Back and external dismissal. Check safe areas with gesture and three-button navigation.
- [x] Compare each candidate against both component libraries at 320 and 390 logical widths at regular text size in all three languages. Record pass/fail, screenshots, implementation choice and why any Android-specific or React Native fallback is needed.
- [x] Confirm React Native gesture and capture surfaces can stay outside the native control tree. Demonstrate one correct first export. Document where Expo UI can replace Gorhom and where its behavior still needs work.

**Findings & implementation choices:** [Expo UI Android probe findings](../expo-ui-probe-findings.md)
**Dev-only fixture:** `/expo-ui-probe` (`src/app/expo-ui-probe.tsx`, `src/dev/expo-ui-probe/*`)

[Release specification](../spec.md) · [Shared acceptance checks](../README.md#shared-acceptance-checks)
