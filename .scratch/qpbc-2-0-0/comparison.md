# From 1.7.5 to 2.0.0

[Plan](README.md) · [All 89 frame pairs](coverage.md) · [Legacy group mapping](../../docs/screen-inventory.md)

## What changed

The 243 legacy captures include repeated workflows and a retired Default path. The new galleries show 89 **states** per theme, including 12 errors. They share composition, shape and copy. The work is a smaller set of reusable screens with explicit loading, editing and recovery states.

The highest risks are the new startup order, the split between interface and export colors, the meaning of Back in each layer, and the distinction between a captured file and a saved Gallery asset. The first-upgrade warning is an additional state agreed after the design freeze. Reuse the existing dialog style.

## Evidence and limits

I inspected all seven pages through OpenPencil MCP. The [source file](../../design/openpencil/qpbc-ui-revamp.fig) is frozen at `aa150e0`, SHA-256 `C9E8F9A326D3C54D8CD59B9EEC0A0996E18A3CFA2280E29B1E2BBBDD641BA57F`. Treat it as read-only, including both libraries and the legacy gallery.

- Each gallery has 77 normal and 12 error frames at 390 × 844. Caption codes, frame names and extracted text matched between themes. Match captions by position because R1 and R1b appear out of sequence in the layer tree. Each gallery contains 654 instances. Each component library has 134 components and 16 component sets. The four variable collections contain 145 entries in total.
- Legacy groups contain 20 entry, 36 Default, 45 Controls, 67 Buttons and 75 Controls + Buttons captures. The navigation notes, shared errors and transition checklist still matter after Default leaves the interface.
- The 12 comparisons below use unmodified OpenPencil exports at the same 0.54 scale. Legacy captures are 360 × 780 on the board. They are comparison examples, with different fixtures and aspect ratios. The design audit does not establish native rendering, gesture performance or translated layout on a device.
- The [specification](spec.md) resolves label conflicts, step totals and the 1.x reset. Earlier implementation notes proposed a saved-layout reassurance. The actual L3/L5 frames omit that promise. Keep the release copy accurate.

## L1 · Landing

| Legacy 1.7.5 | Dark | Light |
| --- | --- | --- |
| ![Landing · legacy](images/l1-legacy.png) | ![Landing · dark](images/l1-dark.png) | ![Landing · light](images/l1-light.png) |

Replace the left-aligned full-phone example and burgundy diagonal background with a centered continuous panel illustration, vertical gradient and anchored action. The model shows build 1.7.5. Render installed metadata. Keep Android’s real bars outside the illustration.

[07 Deliver Landing and a single launch announcement](issues/07-launch.md)

## T1 · Choosing a target

| Legacy 1.7.5 | Dark | Light |
| --- | --- | --- |
| ![Choosing a target · legacy](images/t1-legacy.png) | ![Choosing a target · dark](images/t1-dark.png) | ![Choosing a target · light](images/t1-light.png) |

The old mode card leads to a second decision. One looping carousel now selects the target. Keep side previews in sync with swipe, arrows, dots and Help. T1 happens to show a saved layout. On a clean install Controls only needs setup. The action always reads **Continue**. [Target tests](../../__tests__/select-mode-screen-layout.test.tsx) cover both states for all three cards.

[08 Choose a target directly and reuse its layout](issues/08-targets.md)

## S7 · Inspecting the crop

| Legacy 1.7.5 | Dark | Light |
| --- | --- | --- |
| ![Inspecting the crop · legacy](images/s7-legacy.png) | ![Inspecting the crop · dark](images/s7-dark.png) | ![Inspecting the crop · light](images/s7-light.png) |

Compare the same partly enabled switches in S6 and S7 using the [capture pairs](coverage.md#checks-beyond-the-artboards). The new Peek is larger and has no resize handles. It must reveal exactly the area selected in S4 on top of the unchanged selection screen. The same crop drives the grid and alignment. Never derive saved coordinates from the size of this overlay.

[10 Select Controls and inspect the outer area](issues/10-controls.md)

## Q1b · Selecting Buttons

| Legacy 1.7.5 | Dark | Light |
| --- | --- | --- |
| ![Selecting Buttons · legacy](images/q1b-legacy.png) | ![Selecting Buttons · dark](images/q1b-dark.png) | ![Selecting Buttons · light](images/q1b-light.png) |

Replace the counted card and repeated outlined rows with wrapping chips and checked catalog rows. Preserve the actual selection order through remove and re-add, calibration and filenames. Search, Peek, the keyboard and the footer compete for height. The catalog takes the remaining space.

[11 Search, add and order individual Buttons](issues/11-buttons.md)

## Q6 · Grid setup

| Legacy 1.7.5 | Dark | Light |
| --- | --- | --- |
| ![Grid setup · legacy](images/q6-legacy.png) | ![Grid setup · dark](images/q6-dark.png) | ![Grid setup · light](images/q6-light.png) |

Replace the shared slider and axis selector with two steppers. A 4 × 8 grid has 21 interior dots. Only Rows + is disabled. Make a small visible circle part of a 48 dp hit target. Include 1 × 1, which has no interior dots.

[12 Set both required grid dimensions](issues/12-grid.md)

## R1b · Alignment

| Legacy 1.7.5 | Dark | Light |
| --- | --- | --- |
| ![Alignment · legacy](images/r1b-legacy.png) | ![Alignment · dark](images/r1b-dark.png) | ![Alignment · light](images/r1b-light.png) |

Move the target and step information to the header and the panel count below the crop. One active rectangle has handles. Confirmed panels stay orange. A new ring thumb still selects three strengths. Decorative borders must never shift the green snap boundary.

[13 Align, validate and save all three layouts](issues/13-align.md)

## A1 · Photo placement

| Legacy 1.7.5 | Dark | Light |
| --- | --- | --- |
| ![Photo placement · legacy](images/a1-legacy.png) | ![Photo placement · dark](images/a1-dark.png) | ![Photo placement · light](images/a1-light.png) |

Compare the [high-contrast grid and recovery captures](../../docs/screenshot-reference.md#photo-editor). Keep one transform under the larger preview. Replace the old tool box with Image and Identifiers tabs and separate Change photo, Reset fit and Export PNGs actions. Controls only omits both Button tools. Keep the source and current transform until a replacement succeeds.

[14 Choose, replace and position one background](issues/14-photo.md)

## B3 · Position

| Legacy 1.7.5 | Dark | Light |
| --- | --- | --- |
| ![Position · legacy](images/b3-legacy.png) | ![Position · dark](images/b3-dark.png) | ![Position · light](images/b3-light.png) |

Inline horizontal and vertical sliders become a cancellable sheet. Apart adds a new layout calculation. Clamp each side to leave space for the measured text and icon. Test the widest translation, the smallest allowed cell and immediate export after Confirm.

[16 Preview and confirm Button placement](issues/16-position.md)

## D1 · Appearance

| Legacy 1.7.5 | Dark | Light |
| --- | --- | --- |
| ![Appearance · legacy](images/d1-legacy.png) | ![Appearance · dark](images/d1-dark.png) | ![Appearance · light](images/d1-light.png) |

The legacy dialog changes glyph color and a shared intensity. Now Quick and Parts edit one draft, with separate colors and opacity. **Light** is an identifier preset even on a dark phone. Avoid applying the old group opacity after per-part opacity. Confirm, Back and Full preview need distinct outcomes.

[17 Edit and confirm per-part appearance](issues/17-appearance.md)

## F5 · Creating PNGs

| Legacy 1.7.5 | Dark | Light |
| --- | --- | --- |
| ![Creating PNGs · legacy](images/f5-legacy.png) | ![Creating PNGs · dark](images/f5-dark.png) | ![Creating PNGs · light](images/f5-light.png) |

A spinner on the export action becomes full progress. The current lifecycle reports a string on failure. Carry a typed phase and real count so the UI can distinguish capture failure, permission denial and a Gallery write that may have left files behind. Preserve one capture surface at a time.

[19 Report progress and recover from export failures](issues/19-export.md)

## X1 · Results

| Legacy 1.7.5 | Dark | Light |
| --- | --- | --- |
| ![Results · legacy](images/x1-legacy.png) | ![Results · dark](images/x1-dark.png) | ![Results · light](images/x1-light.png) |

The green success panel becomes frameless, numbered tiles with a bottom fade. The example mixes targets across these two captures. Verify actual order using a combined fixture. Media player exports second even though it is aligned fourth. The final row must scroll clear of the footer.

[20 Inspect ordered PNGs and open Good Lock](issues/20-result.md)

## X2 · Good Lock fallback

| Legacy 1.7.5 | Dark | Light |
| --- | --- | --- |
| ![Good Lock fallback · legacy](images/x2-legacy.png) | ![Good Lock fallback · dark](images/x2-dark.png) | ![Good Lock fallback · light](images/x2-light.png) |

The legacy Default path contains this shared error example. Reuse the fallback across the three current targets. Show the localized album name, Close and Galaxy Store. Keep Result alive when switching apps and release only owned temporary files on exit.

[20 Inspect ordered PNGs and open Good Lock](issues/20-result.md)
