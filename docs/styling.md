# QPBC 2.0 styling

Use [shared QPBC controls](../src/components/ui) for interface elements and
preserve [product behavior](product-behavior.md) and
[geometry and artwork](architecture.md).

## Approved design authority and handoff

Inspect `Foundation · Dark`, `Foundation · Light`, `Components · Dark`, and
`Components · Light` in [qpbc-ui-revamp.fig](../design/openpencil/qpbc-ui-revamp.fig)
via OpenPencil MCP ([lookup and sync guide](ui-revamp-workflow.md)) for exact
colors, typography, radii, spacing, and component states. Check
[ui-revamp-progress.md](../design/ui-revamp-progress.md) for locked UX
decisions and Phase 6 status.

The T1–T3 carousel keeps its glow, shadow and footer fixed while the cards
move. Tap areas follow the moving cards and leave the gaps inactive.
At design width, each card grows from 104 × 208 dp on the side to
140 × 248 dp in the center. Scale the artwork uniformly to keep its crop
and rounded panels aligned throughout the slide.

## 2.0 Foundation tokens and system appearance (`src/theme`)

- `src/theme/tokens.ts` and `global.css` map both 2.0 palettes (`QPBC Revamp`
  Dark and `QPBC · Caramel cream` Light) into one typed semantic contract
  (colors, states, spacing, radii, `48 dp` touch targets, `430`/`460`/`520` max
  widths, Inter `400`–`700` with system CJK fallback, and theme-invariant
  artwork constants `#FFFFFF` / `#666666`).
- `actionSecondary` / `actionSecondaryBorder` stay distinct from
  `configurationRow` / `configurationBorder`. Light's `Quick Panel / Track` and
  `Quick Panel / IdleStroke` map explicitly to `CanvasEnd` and `Border` in Dark.
- `ThemeProvider` defaults to `"system"` (following system appearance at launch,
  runtime updates, and foreground resume with `"light"` fallback when unset) and
  supports persisted `"system" | "light" | "dark"` overrides wired from
  `AppPreferencesProvider`, syncing `AppGradientBackground` (280 ms ease-out
  crossfade driven by `themeProgress`, snapping immediately under reduced
  motion), `expo-system-ui`, `expo-splash-screen`, `expo-status-bar`,
  `expo-navigation-bar`, and `NativeSurfaceHost`.
- Use `/theme-reference`, `/expo-ui-probe` and `/component-gallery` in QPBC Dev
  to inspect tokens, Android controls and shared components. Keep examples in
  [`src/dev`](../src/dev) alongside the reset and update inspectors. ESLint
  prevents features, shared UI and theme foundations from importing them.
- **Android Expo UI adoption choices** (from
  [Ticket 04 findings](../.scratch/qpbc-2-0-0/expo-ui-probe-findings.md)):
  Jetpack Compose `Button`, `Switch`, `ModalBottomSheet`, and `BasicAlertDialog`
  behind typed QPBC interfaces; universal `TextInput` and `List.ForEach` where
  native lists fit; React Native fallbacks for custom sliders, Lucide-heavy
  icon/catalog grids with scroll fades, IME-pinned Appearance sheet (`D1`–`E7`),
  and all gesture/export capture surfaces.

## Shared 2.0 UI library (`src/components/ui`) and component gallery

Shared primitives have zero workflow, store, storage, or router dependencies
(enforced by `eslint.config.js`):

- **Shell & overlays:** `ScreenShell` (anchored header/footer, centered content
  with scroll fallback, `48 dp` bottom clearance + navigation insets collapsing
  to `16 dp` above IME, Android Back ownership), `QuietToolbar`, `AppDialog`
  (Compose `BasicAlertDialog`, supports dismissible / non-dismissible /
  Back-only exit), `AppBottomSheet` (Compose `ModalBottomSheet` for Help sheets,
  or `dragDismissZone="header"` via `HeaderDraggableBottomSheet` for interactive
  sheets like Q5 and Position so only the top drag handle and title/subtitle
  header drag to dismiss while lists and sliders never trigger sheet movement;
  bounded scroll or `scrollable={false}` for inner viewports).
- **ProgressFill** animates the highlighted width over 250 ms with quadratic
  ease-out in both directions. Calibration uses a 4 dp track and F5 uses an
  8 dp track with a rounded fill. Reduced motion skips the transition.
- **Sheet actions** use `primaryAction` and an optional `secondaryAction`
  for a full-width button or a large pair. The footer moves down with the
  sheet as the backdrop fades before invoking the action callback (Compose
  controls Help sheet timing; Reanimated drives header-draggable sheets and
  snaps under reduced motion).
- **Dialog headers** center the icon, flexible title and optional trailing
  version label (`DialogVersionBadge`, frameless `16 dp` bold text with a
  theme-specific diagonal gradient: `#F7F0AC → #ACF7F0 → #F0ACF7` in Dark and
  `#C96414 → #C93B6B → #6D3FA8` in Light) vertically in one row with `8 dp`
  gaps. The `20 dp` icon sits directly on the dialog surface without a
  background or border. Long titles wrap beside the icon. Body copy spans the
  full width below the row.
- **What’s new (L2)** uses a highlight dialog with the frameless gradient
  version label, a scrollable sectioned list (`New`, `Removed`, `Enhancements`),
  a recessed `1.x upgrade notes` card (plain paragraph, no bullets), and one
  full-width **Got it** button. Reserve the error treatment and paired actions
  for storage recovery (O16).
- **Controls:** `AppText`, `ActionButton` (Compose on Android for standard
  actions; RN fallback for custom slots/states/native-overlay hosting),
  `PairedActionFooter` (50/50 split; Compose for single-line pairs, RN flex
  stretch when wrapped), `IconAction`, `ToggleRow`, `CompactStepper`,
  `SearchInput`, `SegmentedControl`, `PercentageSlider`, `InlineNotice`,
  `ScrollFadeOverlay` (`useScrollFade`, reduced-motion cross-fade).
- **Adding a shared variant:**
  1. Keep single-screen layouts and specialized artwork inside the owning feature.
  2. Inspect `Components · Dark` and `Components · Light` in OpenPencil MCP first.
  3. Add a typed prop/primitive under `src/components/ui` only when reused or
     implementing a shared OpenPencil component (and sync `Components · Dark`
     and `Components · Light` in `.fig` once the user confirms the change).
  4. Exercise it in `/component-gallery` across Dark/Light, `en`/`zh-TW`/`es`,
     and `320`/`390`/short/wide viewports, then verify with
     `__tests__/ui-components.test.tsx` and `npm run verify`.

## Shared layout

- **Vertical centering:** Center each content group vertically within available
  space after safe areas, keyboard, fixed headers, and footers. Keep internal
  spacing intact; when content overflows, align to top and scroll so first and
  last items stay reachable. Opening an overlay must not shift underlying layout.
- **Responsive rules:** Preserve normal phone layout first (`ScreenShell`
  centered column). Keep bottom actions outside scroll content when workflow
  depends on a stable footer. On Fold/tablet widths, prefer a centered column
  unless wide layout adds task value. On short screens, shrink previews with
  measured height before shrinking text or hiding actions. Interactive and static
  Customize previews use [the same sizing hook](../src/features/quick-panel/customize/components/useQuickPanelPreviewLayout.ts)
  to fit the container and height limit. The default limit is 46% of window height.
- **Functional calibration colors (not decorative):** Outer crop = green;
  active Controls = purple; active Buttons = blue; completed panels = orange;
  reported overlap and out-of-bounds errors use red paired with a `2 px` dashed outline and
  alert icon. In alignment the error replaces the instruction below the title.
  Reserve the same height for either message (20 dp, or 40 dp below 360 dp)
  so the preview stays fixed. Never reuse calibration geometry colors for generic chrome, and
  keep exported artwork/identifier settings independent of the app palette.
- **Token guidance:** Maintain typed roles in `src/theme` and `qpbc-` utilities
  in `global.css`. Check both palettes and Uniwind output when adding a role.
