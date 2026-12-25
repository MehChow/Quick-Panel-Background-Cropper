# QPBC 2.0.0 implementation plan

[Visual comparison](comparison.md) · [Specification](spec.md) · [Frame register](coverage.md) · [1.7.5 baseline](baseline/1.7.5-baseline.md) · [Legacy mapping](../../docs/screen-inventory.md) · [Reset decision](../../docs/adr/0001-qpbc-2-reset.md)

## Recommended kickoff

**First milestone** — get a rebuilt SDK 58 Android client running the current app, then demonstrate the new theme, actions and one real Help sheet on a Samsung phone. Start with [01](issues/01-baseline.md). Keep the app usable at every merge.

1. **Start from ui/revamp.** Use this integration branch throughout 2.0.0 development. Create each ticket branch from its current integrated tip after the blocking issues have been completed. Target ui/revamp for integration. Preserve the [frozen file and checksum](comparison.md#evidence-and-limits). The ordinary dev and main branch flow remains separate.
2. **Upgrade the runtime alone.** Capture comparable 1.7.5 journeys and outputs first. Move 57 → 58, align dependencies, rebuild and repeat on Android. Keep the old UI and data for this comparison. Failures can then be attributed to the upgrade.
3. **Build one theme system and a small component gallery.** Validate native controls, content sizing and Back on a device before adopting them. Start with Landing, an action pair and Help. Add calibration and editor variants alongside their first real use. Avoid building a code component for every Figma instance.
4. **Prove one complete journey.** Once startup is safe, ship the first internal walkthrough from Landing through Controls only, calibration, one image, PNGs, Result and saved re-entry. Use existing controllers while fitting the new UI. Develop the Buttons and combined branches alongside it. Integrate both selections before closing the shared alignment ticket.
5. **Finish the editor and recovery states.** Reuse the current renderer while replacing its AniUI label dependency. Test immediate export after confirming a draft. Remove legacy code only once all callers and tests have moved. Repeat Play update and QuickStar acceptance on the release candidate.

### What the baseline tells us

- `app.json` reports **1.7.5 (30000051)**. Leave versioning to the release flow. The package manifest's 1.0.0 is not the app version.
- At the inspected revision, `npm run verify` passed 85 suites and 593 tests, type checking, lint and whitespace checks. The separate screenshot suite initially lacked its Markdown inventory. With the [new comparison table](../../docs/screen-inventory.md), 6 of 6 host tests pass. No device or SDK 58 build was performed for this plan.
- The repository already requests automatic appearance and includes `expo-system-ui` and `@expo/ui`. The global gradient still uses hard-coded colors. I found 50 source files outside AniUI referencing its components, seven outside it referencing Gorhom and no direct Expo UI use in application source. Include capture labels, animated labels, Jest mocks and lint boundaries in the migration.
- The [OpenPencil comparison](comparison.md) covers 12 representative visual changes and all 89 paired states are [indexed](coverage.md). The [spec](spec.md) records the agreed wording, six/seven step counts, and pre-reset warning. The frozen galleries remain unchanged.

## How to build the design system

| Build in this order | Public responsibility | First proof |
| --- | --- | --- |
| 1. Foundations | One typed set of color roles per scheme, shared typography, spacing, radii and touch metrics. Use one source to feed Uniwind and native props. | Switch the OS theme with a draft open. Check the gradient, system bars, sheet and dialog. |
| 2. Primitives | Typed text, action, icon action, toggle, slider, search/HEX field, progress and feedback. Accept typed values, events and variants. | Exercise pressed, focused, disabled, busy, error and selected states on short and wide layouts. |
| 3. Shared patterns | Header, centered content with bounded overflow, footer pair, dialog and sheet. One dismissal owner, insets and keyboard policy per surface. | L1 with T4, then Q2 and E2 with a keyboard and long labels. |
| 4. Feature components | Target illustration and selector, calibrated viewport, panel layers, identifier settings, progress and numbered Result tiles. | Feed real geometry, ordered Buttons and deliberately invalid states. No workflow imports in the primitive library. |
| 5. Screens and controllers | Bind translated strings and user events to Router, hooks and store actions. Derive the screen from state. | Repeat happy, interrupted, retry and return paths through the same components. |

**Token rules.** Use the two Foundation pages together. Dark runs vertically from `#14141A` to `#251A31`, Light from `#FFFCF5` to `#FBEEDC`. The numeric collection is shared. Keep action and configuration roles separate even when their current values match. Use an explicit mapping for the extra Light track and idle stroke. Compare calibration on the screenshot itself. Both galleries show bright guides over a dark screenshot even though Light also defines darker calibration swatches. Keep the image, HEX samples, identifier colors, opacity and exported text outside theme styling.

**Sizing rules.** Measure the reference Inter hero 29/37, body 15/21 and caption 13/18, verifying actual bundled weights and CJK fallback. At 390 × 844 use 24 side insets and a 342-wide content area. Respect the existing 430/460/520 maximum widths at normal/480+/600+ logical widths. Maintain 48 dp hit areas with 8 dp separation, 56 primary and 48 compact actions. Use real insets and font measurements. Center content in remaining space, allow headers to grow, scroll the overflowing region and keep the footer reachable. A screenshot's Android clock or keyboard is never a shipped graphic.

**Code boundaries.** Use typed interfaces and short feature components. Keep geometry and color calculations pure, workflow transitions in hooks and durable state behind storage. Screens consume the QPBC components without knowledge of Compose-specific modifiers. Put any Android-specific implementation behind the same interface. Keep React Compiler enabled. Keep images on `expo-image`, existing worklets for gestures, and the working-image view-shot surface free of native interface controls. Enforce dependency direction in lint and test behavior through the public controls.

### Expo UI adoption

**Use Expo UI first for ordinary controls.** Start with universal components inside a [Host](https://docs.expo.dev/versions/v58.0.0/sdk/ui/universal/host/). Group coherent native subtrees and test React Native boundaries explicitly. Try Android Compose-specific options where the universal API lacks the required behavior. Keep a small QPBC React Native implementation only where visual, gesture or capture checks fail. Record the evidence for each exception.

| Candidate | What must work before using it across screens |
| --- | --- |
| Actions, Switch, input, progress and [Slider](https://docs.expo.dev/versions/v58.0.0/sdk/ui/universal/slider/) | Match tokens, hit targets, input selection, stepped adjustments, cancellation and single final commits. Test custom opacity tracks separately. |
| [BottomSheet](https://docs.expo.dev/versions/v58.0.0/sdk/ui/universal/bottomsheet/) and dialogs | Start with T4. Then test Q5, B3, D7 and E2. Validate controlled dismissals, nested scrolling, keyboard and the Android three-button scrim. Confirm download cannot be dismissed. |
| [List](https://docs.expo.dev/versions/v58.0.0/sdk/ui/universal/list/) for catalog rows | SDK 58 supports recycling through `List.ForEach`, unlike the older local skill guidance. Prove stable identity, selected rows and focus while filtering. Keep a bounded React Native list available if the interactions fail. |
| Carousel, calibration, transform surface, color wheel and exported labels | These depend on precise geometry, measurements or UI-thread gestures. Keep the specialized React Native renderer where needed. A switch to Expo UI does not justify changing the PNG pipeline. |

**SDK evidence.** The [SDK 57 reference](https://docs.expo.dev/versions/v57.0.0/) and [SDK 58 reference](https://docs.expo.dev/versions/v58.0.0/) move the app from RN 0.86 / React 19.2.3 to RN 0.88 / React 19.3.0. The registry returned stable [Expo 58.1.5](https://registry.npmjs.org/expo/58.1.5) and [Expo UI 58.2.1](https://registry.npmjs.org/@expo%2fui/58.2.1) during planning. Resolve the current stable 58.x patch and compatible versions when starting. Use the [upgrade guide](https://docs.expo.dev/workflow/upgrading-expo-sdk-walkthrough/), dependency alignment with `npx expo install --fix` and `npx expo-doctor`. Review the [SDK 58 breaking changes](https://expo.dev/changelog/sdk-58), [system appearance setup](https://docs.expo.dev/develop/user-interface/color-themes/) and [Expo UI API](https://docs.expo.dev/versions/v58.0.0/sdk/ui/). The app's Android script performs a clean prebuild. Inspect generated native changes and preserve custom plugins before using it.

## Ticket sequence

Use one branch per GitHub issue. Start with **01** on `ticket/01-baseline`. Record implementation and verification before closing the issue as completed. Leave it open and report the specific manual step if verification is blocked. After **06**, launch and target work can proceed together. After **08**, use saved fixtures for photo work in parallel with setup. **23** is a separate performance investigation.

| Area | Deliverable | GitHub | Ticket branch | Blocked by |
| --- | --- | --- | --- | --- |
| Baseline | [01 Establish the 1.7.5 regression baseline](issues/01-baseline.md) | [#64](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/64) | `ticket/01-baseline` | — |
| SDK | [02 Run the current app on stable Expo SDK 58](issues/02-expo-58.md) | [#65](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/65) | `ticket/02-expo-58` | 01 |
| Foundation | [03 Follow device appearance across the app shell](issues/03-theme.md) | [#66](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/66) | `ticket/03-theme` | 02 |
| Components | [04 Prove Expo UI interactions on Android](issues/04-expo-ui-probe.md) | [#67](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/67) | `ticket/04-expo-ui-probe` | 03 |
| Components | [05 Build the shared controls and responsive layout](issues/05-components.md) | [#68](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/68) | `ticket/05-components` | 04 |
| Startup | [06 Protect the one-time 1.x data reset](issues/06-reset.md) | [#69](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/69) | `ticket/06-reset` | 05 |
| Entry | [07 Deliver Landing and a single launch announcement](issues/07-launch.md) | [#70](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/70) | `ticket/07-launch` | 06 |
| Entry | [08 Choose a target directly and reuse its layout](issues/08-targets.md) | [#71](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/71) | `ticket/08-targets` | 06 |
| Setup | [09 Guide screenshot import and the outer crop](issues/09-setup.md) | [#72](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/72) | `ticket/09-setup` | 08 |
| Setup | [10 Select Controls and inspect the outer area](issues/10-controls.md) | [#73](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/73) | `ticket/10-controls` | 09 |
| Setup | [11 Search, add and order individual Buttons](issues/11-buttons.md) | [#74](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/74) | `ticket/11-buttons` | 09 |
| Setup | [12 Set both required grid dimensions](issues/12-grid.md) | [#75](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/75) | `ticket/12-grid` | 09 |
| Setup | [13 Align, validate and save all three layouts](issues/13-align.md) | [#76](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/76) | `ticket/13-align` | 10, 11, 12 |
| Editor | [14 Choose, replace and position one background](issues/14-photo.md) | [#77](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/77) | `ticket/14-photo` | 08 |
| Editor | [15 Switch identifier content without moving the image](issues/15-identifiers.md) | [#78](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/78) | `ticket/15-identifiers` | 14 |
| Editor | [16 Preview and confirm Button placement](issues/16-position.md) | [#79](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/79) | `ticket/16-position` | 15 |
| Editor | [17 Edit and confirm per-part appearance](issues/17-appearance.md) | [#80](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/80) | `ticket/17-appearance` | 15 |
| Editor | [18 Match opacity and undo draft resets](issues/18-undo.md) | [#81](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/81) | `ticket/18-undo` | 17 |
| Output | [19 Report progress and recover from export failures](issues/19-export.md) | [#82](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/82) | `ticket/19-export` | 14 |
| Output | [20 Inspect ordered PNGs and open Good Lock](issues/20-result.md) | [#83](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/83) | `ticket/20-result` | 19 |
| Cleanup | [21 Remove AniUI and obsolete entry paths](issues/21-retire.md) | [#84](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/84) | `ticket/21-retire` | 07, 13, 16, 18, 20 |
| Release | [22 Verify the 2.0.0 release candidate](issues/22-release.md) | [#85](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/85) | `ticket/22-release` | 21 |
| Follow-up | [23 Profile calibration after functional parity](issues/23-calibration-profile.md) | [#86](https://github.com/MehChow/Quick-Panel-Background-Cropper/issues/86) | `ticket/23-calibration-profile` | 13 |

## Shared acceptance checks

- Compare the affected [frame pairs](coverage.md) and [legacy scenarios](../../docs/screen-inventory.md) through read-only OpenPencil MCP. No edits, saves, relinking or live experiments in the frozen document.
- Include English, Traditional Chinese and Spanish in each UI change. Check short, normal and wide layouts, regular text size, Android Back, keyboard and both navigation modes. Test loss of focus or cancellation as well as success.
- Use [focused tests](../../docs/task-map.md) and [full verification](../../docs/testing.md) for shared changes. Run the host screenshot checks with a maintained inventory. Extend screenshot journeys to Spanish and both schemes before relying on their coverage. Follow the [device runbook](../../docs/screenshot-reference.md) for isolated captures. Record the exact build, device and omissions.
- Preserve independent targets, validated gestures, shared placement, sequential readiness, URI ownership and transactional editing. Keep 2.x data intact. Update all affected Markdown and verify links in the same implementation change.
- Use the GitHub issues for progress. Share only sanitized results. Production signing and Play uploads still follow the [release workflow](../../docs/dev-release-flow.md).
