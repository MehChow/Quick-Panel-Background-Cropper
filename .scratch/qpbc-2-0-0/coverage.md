# OpenPencil frame register

[Kickoff](README.md) · [Specification](spec.md) · [Comparison](comparison.md) · [Legacy mapping](../../docs/screen-inventory.md)

Use these node IDs with the matching page and document in OpenPencil MCP at `aa150e0`. Dark page `912032460:1098` and Light page `1194966642:317` each have 89 corresponding frames. Each row has one primary implementation ticket. Normal and Error follow the gallery sections, including the placement of the leave dialog in Normal Flow. This is an inventory, not a record of device passes.

| Code | Scenario | Section | Dark node | Light node | Ticket |
| --- | --- | --- | --- | --- | --- |
| L1 | Landing · Single preview | Normal | `912032460:1119` | `1537534791:17526` | [07](issues/07-launch.md) |
| L2 | Landing · Release announcement (O01) | Normal | `1765598499:2745` | `1537534791:17595` | [07](issues/07-launch.md) |
| L3 | App update · Available (O15) | Normal | `1765598499:2793` | `1537534791:17671` | [07](issues/07-launch.md) |
| L4 | App update · Downloading 50% (O15) | Normal | `1765598499:2825` | `1537534791:17746` | [07](issues/07-launch.md) |
| L5 | App update · Failed (O15) | Error | `1765598499:2856` | `1537534791:15734` | [07](issues/07-launch.md) |
| L6 | App update · Complete (O15) | Normal | `1765598499:2888` | `1537534791:17822` | [07](issues/07-launch.md) |
| T1 | Mode selection · Controls only | Normal | `912032460:2043` | `1537534791:12210` | [08](issues/08-targets.md) |
| T2 | Mode selection · Buttons only | Normal | `912032460:5256` | `1537534791:12352` | [08](issues/08-targets.md) |
| T3 | Mode selection · Controls + Buttons | Normal | `912032460:5661` | `1537534791:12493` | [08](issues/08-targets.md) |
| T4 | Mode selection · Help sheet (O02) | Normal | `1765598499:744` | `1537534791:12634` | [08](issues/08-targets.md) |
| S1 | Import screenshot (A01) | Normal | `50402663:2733` | `1537534791:9414` | [09](issues/09-setup.md) |
| S2 | Import loading (A01) | Normal | `50402663:2780` | `1537534791:9462` | [09](issues/09-setup.md) |
| S3 | Import failed (A01) | Error | `50402663:2830` | `1537534791:15809` | [09](issues/09-setup.md) |
| S4 | Confirm outer area (A02) | Normal | `50402663:2881` | `1537534791:9515` | [09](issues/09-setup.md) |
| S5 | Outer area tutorial (O03) | Normal | `50402663:2927` | `1537534791:9570` | [09](issues/09-setup.md) |
| R8 | Leave confirmation (O11) | Normal | `50402663:4553` | `1537534791:19709` | [09](issues/09-setup.md) |
| S6 | Select Controls (A03) | Normal | `50402663:2978` | `1537534791:11463` | [10](issues/10-controls.md) |
| S7 | Outer area preview (O09) | Normal | `50402663:3066` | `1537534791:11557` | [10](issues/10-controls.md) |
| Q1 | Select Buttons (A04) | Normal | `50402663:3267` | `1537534791:11654` | [11](issues/11-buttons.md) |
| Q1b | Select Buttons · 5 selected (A04) | Normal | `2045712299:1039` | `1537534791:13426` | [11](issues/11-buttons.md) |
| Q2 | Select Buttons · Search & keyboard (A04) | Normal | `50402663:3421` | `1537534791:11789` | [11](issues/11-buttons.md) |
| Q3 | Select Buttons · Empty error (A04) | Error | `50402663:3588` | `1537534791:15858` | [11](issues/11-buttons.md) |
| Q4 | Select Buttons · Duplicate feedback (A04) | Error | `50402663:3692` | `1537534791:15952` | [11](issues/11-buttons.md) |
| Q5 | Choose Button icon (O10) | Normal | `50402663:3789` | `1537534791:13131` | [11](issues/11-buttons.md) |
| Q6 | Set snapping grid (A05) | Normal | `50402663:3856` | `1537534791:13705` | [12](issues/12-grid.md) |
| Q7 | Grid tutorial (O04) | Normal | `50402663:3929` | `1537534791:14193` | [12](issues/12-grid.md) |
| R1 | Align Button box · 1 of 9 (A06–A09) | Normal | `2045712299:3472` | `1537534791:16892` | [13](issues/13-align.md) |
| R1b | Align Brightness · 2 of 9 (A06–A09) | Normal | `50402663:4135` | `1537534791:16491` | [13](issues/13-align.md) |
| R2 | Align Mobile Data · 9 of 9 (A10) | Normal | `50402663:4201` | `1537534791:16598` | [13](issues/13-align.md) |
| R3 | Align Buttons · Overlap error (A10) | Error | `50402663:4273` | `1537534791:17899` | [13](issues/13-align.md) |
| R4 | Alignment help (O05) | Normal | `50402663:4349` | `1537534791:16739` | [13](issues/13-align.md) |
| R5 | Review layout (A11) | Normal | `50402663:4396` | `1537534791:19409` | [13](issues/13-align.md) |
| R6 | Review layout · Out of bounds (A11) | Error | `50402663:4457` | `1537534791:18031` | [13](issues/13-align.md) |
| R7 | Review tutorial (O06) | Normal | `50402663:4512` | `1537534791:19528` | [13](issues/13-align.md) |
| P1 | Image · Choose background (C01) | Normal | `50402663:4725` | `1537534791:9205` | [14](issues/14-photo.md) |
| F1 | Prepare photo | Normal | `1650863448:13981` | `1537534791:9242` | [14](issues/14-photo.md) |
| F2 | Prepare preview | Normal | `1650863448:14002` | `1537534791:9269` | [14](issues/14-photo.md) |
| F3 | Replace photo | Normal | `1650863448:14026` | `1537534791:13001` | [14](issues/14-photo.md) |
| F4 | Replacement failed | Error | `1650863448:14142` | `1537534791:20501` | [14](issues/14-photo.md) |
| A1 | Controls + Buttons | Normal | `1650863448:7279` | `1537534791:11951` | [14](issues/14-photo.md) |
| A2 | Controls only | Normal | `1650863448:9554` | `1537534791:9675` | [14](issues/14-photo.md) |
| A3 | Buttons only | Normal | `1650863448:9624` | `1537534791:9323` | [14](issues/14-photo.md) |
| A4 | Lower intensity | Normal | `1650863448:9697` | `1537534791:10404` | [14](issues/14-photo.md) |
| A8 | Placement help | Normal | `1650863448:8252` | `1537534791:12868` | [14](issues/14-photo.md) |
| A5 | Icon only | Normal | `2024383281:3059` | `1537534791:10493` | [15](issues/15-identifiers.md) |
| A6 | Hidden identifiers | Normal | `1650863448:9772` | `1537534791:10576` | [15](issues/15-identifiers.md) |
| A7 | Combined layout | Normal | `1650863448:8123` | `1537534791:12065` | [15](issues/15-identifiers.md) |
| B1 | Together | Normal | `1650863448:7065` | `1537534791:10645` | [15](issues/15-identifiers.md) |
| C4 | None | Normal | `1650863448:11207` | `1537534791:11385` | [15](issues/15-identifiers.md) |
| C5 | Single cells | Normal | `1650863448:11259` | `1537534791:15107` | [15](issues/15-identifiers.md) |
| C7 | Multi-row blocks | Normal | `1650863448:11472` | `1537534791:15429` | [15](issues/15-identifiers.md) |
| B2 | Move together | Normal | `1650863448:10185` | `1537534791:13994` | [16](issues/16-position.md) |
| B3 | Apart | Normal | `1650863448:7173` | `1537534791:14545` | [16](issues/16-position.md) |
| B4 | Less padding | Normal | `1650863448:10399` | `1537534791:14732` | [16](issues/16-position.md) |
| B5 | More padding | Normal | `1650863448:10504` | `1537534791:14918` | [16](issues/16-position.md) |
| B6 | Long label at the limit | Normal | `1650863448:8373` | `1537534791:16055` | [16](issues/16-position.md) |
| B7 | Return to Together | Normal | `1650863448:10745` | `1537534791:16302` | [16](issues/16-position.md) |
| C1 | Wide and tall | Normal | `1650863448:7379` | `1537534791:10765` | [16](issues/16-position.md) |
| C2 | Both axes | Normal | `1650863448:10976` | `1537534791:10980` | [16](issues/16-position.md) |
| C3 | Icon only | Normal | `1650863448:8508` | `1537534791:11195` | [16](issues/16-position.md) |
| C6 | Tall Buttons | Normal | `1650863448:11375` | `1537534791:15251` | [16](issues/16-position.md) |
| G7 | Reset padding | Normal | `1650863448:16295` | `1537534791:20292` | [16](issues/16-position.md) |
| D1 | Quick · Light | Normal | `1650863448:7508` | `1537534791:15530` | [17](issues/17-appearance.md) |
| D2 | Quick · Dark | Normal | `1650863448:11732` | `1537534791:18599` | [17](issues/17-appearance.md) |
| D3 | Parts · Circle | Normal | `1650863448:7696` | `1537534791:18801` | [17](issues/17-appearance.md) |
| D4 | Parts · Icon | Normal | `1650863448:8858` | `1537534791:19003` | [17](issues/17-appearance.md) |
| D5 | Parts · Label | Normal | `1650863448:12278` | `1537534791:19205` | [17](issues/17-appearance.md) |
| D6 | Transparent circle | Normal | `1650863448:12456` | `1537534791:19865` | [17](issues/17-appearance.md) |
| E1 | Valid HEX | Normal | `1650863448:7877` | `1537534791:9894` | [17](issues/17-appearance.md) |
| E2 | Incomplete HEX | Error | `1650863448:8614` | `1537534791:18152` | [17](issues/17-appearance.md) |
| E4 | Preview unavailable | Error | `1650863448:13495` | `1537534791:18411` | [17](issues/17-appearance.md) |
| E5 | Icon only | Normal | `1650863448:13672` | `1537534791:10155` | [17](issues/17-appearance.md) |
| E5b | Multi-row preview | Normal | `1537534791:4271` | `1537534791:21012` | [17](issues/17-appearance.md) |
| E6 | Full preview | Normal | `1650863448:13827` | `1537534791:10346` | [17](issues/17-appearance.md) |
| E7 | Confirmed | Normal | `1650863448:13875` | `1537534791:13302` | [17](issues/17-appearance.md) |
| G1 | Existing user | Normal | `1650863448:15370` | `1537534791:13575` | [17](issues/17-appearance.md) |
| G2 | Saved color | Normal | `1650863448:15476` | `1537534791:13798` | [17](issues/17-appearance.md) |
| G3 | Switch to Parts | Normal | `1650863448:15665` | `1537534791:14349` | [17](issues/17-appearance.md) |
| G4 | Zero brightness | Normal | `1650863448:15843` | `1537534791:17004` | [17](issues/17-appearance.md) |
| G5 | Cancel the draft | Normal | `1650863448:16021` | `1537534791:17206` | [17](issues/17-appearance.md) |
| G6 | Icon · Quick | Normal | `1650863448:16127` | `1537534791:17324` | [17](issues/17-appearance.md) |
| D7 | Back to Quick | Normal | `1650863448:12633` | `1537534791:20073` | [18](issues/18-undo.md) |
| D7b | Quick · Matched opacity | Normal | `1537534791:2885` | `1537534791:20651` | [18](issues/18-undo.md) |
| D7c | Defaults restored | Normal | `1537534791:4466` | `1537534791:21190` | [18](issues/18-undo.md) |
| F5 | Export progress | Normal | `1650863448:14261` | `1537534791:9748` | [19](issues/19-export.md) |
| F6 | Capture failed | Error | `1650863448:14330` | `1537534791:20858` | [19](issues/19-export.md) |
| F7 | Gallery write failed | Error | `1650863448:9039` | `1537534791:21411` | [19](issues/19-export.md) |
| X1 | Export · Result grid (R01) | Normal | `50402663:5409` | `1537534791:9819` | [20](issues/20-result.md) |
| X2 | Export · Good Lock unavailable (02.06) | Error | `50402663:5531` | `1537534791:21551` | [20](issues/20-result.md) |

## Checks beyond the artboards

S1–S5 and R8 use [setup captures](../../docs/screenshot-reference.md) for each target.
Check `import`, `import-busy`, `import-failed`, `outer`, `outer-help` and `leave`,
then use the saved journeys for retry and abandoned recalibration.

For S6 and S7 use the `controls-` and `combined-` capture prefixes with
`controls`, `controls-some`, `controls-empty` and `controls-preview`. Compare
each preview against its own `outer` crop and `controls-some` backdrop.

For Q1, Q1b and Q2–Q5 use the `buttons-` and `combined-` capture prefixes with
`buttons`, `buttons-empty`, `buttons-error`, `buttons-preview`, `buttons-search`,
`buttons-keyboard`, `buttons-custom`, `buttons-duplicate`, `icon-preset` and
`icon-other`. Compare each `buttons-preview` against its own `outer` crop and
five-chip `buttons` selection.

For Q6 and Q7 use the `controls-`, `buttons-` and `combined-` capture prefixes
with `grid`, `grid-1-1`, `grid-1-8`, `grid-8-1`, `grid-8-8` and `grid-help`.
Verify 21 interior dots at `4 × 8` with only Rows `+` disabled, exact outer
crop framing, the five-dot center divider, Q7 orange/blue numbered guides and
round-trip draft restoration from alignment.

For R1, R1b and R2–R7 use the `controls-`, `buttons-` and `combined-` capture
prefixes with `adjust-*`, `snap-low`, `snap-strong`, `gesture-pending`,
`overlap`, `align-help-*`, `review`, `bounds-error` and `review-help`. Verify
21 interior dots on both alignment and review, violet/blue active panels with
four corner handles, fixed labeled orange completed boxes, separate panel count
below the crop, three-stop snap strength slider, R3 named overlap blocking, R6
one-tap named Fix and tappable dashed red box, and R4/R7 `AppBottomSheet`
diagrams across both themes, both navigation modes and all three languages.

P1, F1–F4 and A1–A4/A8 use the [photo scenarios](../../docs/screenshot-reference.md#photo-editor).
Check each target’s preview with the high-contrast grid, both Button
intensities with the same placement and the exact transform on F4 dismissal.
A5–A7, B1–B7, C1–C7 and G7 use `image-icon`, `image-none`, `identifiers`,
`identifier-icon`, `identifier-none`, `single-fixed`, `corner-fixed`,
`horizontal`, `position-apart`, `position-apart-min`, `position-apart-max`,
`position-apart-long-default`, `position-apart-long`, `position-both-apart`,
`position-both-together`, `position-both-icon` and `vertical` across `buttons-`
and `combined-` prefixes alongside `controls-positioned` to verify synced tab
symbols, theme highlight outlines, conditional Position/Appearance rows,
fixed-layout notes, shadow-free non-AniUI visuals, transactional Together/Apart
Position sheet (`35%` validated default and safe per-Button capping on long
labels), independent vertical positioning, Icon-only placement without an
invisible label, and pixel-stable preview/Export bounds across both themes,
both navigation modes and all three languages.

D1–D6, E1, E2, E4–E7 (including E5b) and G1–G6 use `appearance-dark`,
`appearance-light`, `appearance-saved-color`, `appearance-parts-circle`,
`appearance-parts-icon`, `appearance-parts-label`, `appearance-transparent`,
`appearance-keyboard`, `appearance-invalid`, `appearance-icon-only`,
`appearance-overall`, `appearance-multirow`, `appearance-zero-brightness`
and `appearance-unavailable` across `buttons-` and `combined-` prefixes to
verify the 2.0 per-part Appearance sheet (Quick presets + Parts wheel,
brightness slider preserving hue at `0%`, pencil-marked editable HEX field with
validation, checkerboard opacity tracks, `0% · Hidden` recovery cue, fixed
`96 dp` preview stage for `2 × 2` multi-row panels, full-screen preview with
Android Back dismissal, and Three-Button/IME footer clearance) across both
themes, both navigation modes and all three languages.

D7, the pending slider, D7b and D7c use `appearance-mixed`,
`appearance-pending`, `appearance-matched`, `appearance-restored` and
`appearance-restored-part` on both Button targets. Verify **Mixed** at
Icon before the first change, opacity-only Undo after matching at 70%,
and in-place Undo after either reset scope. Use the two `-narrow` variants
for 320 dp button reachability.

F5–F7 and Gallery permission / pre-write failure use `exporting`,
`exporting-saving`, `export-capture-failed`, `export-gallery-failed`,
`export-permission-denied` and `export-gallery-write-failed` across the
applicable target prefixes. Verify real completed/total counts across
**Creating images** and **Saving to Gallery**, locked controls and Back
blocking during F5, distinct F6 capture-failed vs. permission-denied vs.
pre-write Gallery failure vs. F7 possible partial-save dialogs, owned
temporary file cleanup, and fresh retries across both themes, both
navigation modes and all three languages.

X1–X2 use `controls-result`, `controls-result-bottom`, `buttons-result`,
`buttons-result-bottom`, `buttons-result-one`, `combined-result`,
`combined-result-bottom`, `controls-good-lock-opening`,
`controls-good-lock-unavailable` and `controls-store-opening`. Verify the
accent radial glow and concentric check emblem above a centered title,
continuous `01..NN` order badges, panel-name-only labels, frameless
`RadiusLarge` (`24 dp`) tiles across one tile, odd counts (3 and 5), and long
scrollable lists (9 tiles reaching `09`), seamless bottom scroll fade, equal
`56 dp` footer actions, X2 `Tone=Neutral` dialog with `Close`, `Galaxy Store`
and localized manual Gallery guidance, duplicate-launch prevention, Result
preservation across external handoffs, and Result-owned cleanup on Back home
while preserving Gallery copies and last-success target preselection across
both themes, both navigation modes and all three languages.

T1–T4 map to [target captures](../../docs/screenshot-reference.md) including the three saved and three fresh variants, swipe wrap and Help.

- [06 Protect the one-time 1.x data reset](issues/06-reset.md) covers the additional first-upgrade decision. Exercise fresh install, Continue, Exit, Back, repeated launch, inaccessible storage, restored data and interrupted cleanup.
- [09 Guide screenshot import and the outer crop](issues/09-setup.md) applies the seven-step example to both six-step journeys. Check each target with no layout, a saved layout and abandoned recalibration.
- [14 Choose, replace and position one background](issues/14-photo.md) also covers initial pickup failure, photo picker restart, no selection, proxy fallback and stale completion. [19 Report progress and recover from export failures](issues/19-export.md) adds permission denial and failure after a partial write.
- [22 Verify the 2.0.0 release candidate](issues/22-release.md) records captures and outcomes per build, device, locale, scheme and state. Expand the existing English/Traditional Chinese automation to Spanish and include system theme changes with open drafts. Keep the legacy capture IDs distinct from the new captions.
