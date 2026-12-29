# 17: Edit and confirm per-part appearance

**What to build:** Preview Circle, Icon and Label colors and opacity in one reversible Appearance draft.

**Blocked by:** [15 Switch identifier content without moving the image](15-identifiers.md)

**Status:** completed · [GitHub #80](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/80) · [Device record](../../../docs/screenshot-reference.md#ticket-17)

### Original acceptance criteria

- Cover D1–D6, E1, E2, E4–E7 including E5b, and G1–G6 using saved 2.x fixtures. New defaults use dark neutral circle and label, white icon and 70% per part. Never apply the retired group fade on top.
- Share one draft across Quick, Parts, the color wheel, brightness, HEX, arrows and Full preview. Quick presets affect circle and label. Parts exposes only visible parts. Preserve exact saved colors, hidden label state and hue at zero brightness.
- Show 0% as hidden with a checkerboard and recovery cue. Validate six-digit HEX. Disable Confirm on invalid input or unavailable preview. Keep the preview stage fixed for 2 × 2. Keep actions reachable above the keyboard.
- Back dismisses keyboard or Full preview first. Preserve the tab and suppress background touch and scroll while previewing. No per-frame persistent writes. Confirm applies across targets, dismissal or Cancel discards.
- Compare both render paths and the first export after confirming independent colors and opacities. Check Icon, Both and None through relaunch and an OS theme change.

[Release specification](../spec.md) · [Shared acceptance checks](../README.md#shared-acceptance-checks)
