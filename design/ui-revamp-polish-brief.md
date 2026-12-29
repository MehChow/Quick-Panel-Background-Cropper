# Brief: Polish the QPBC revamp design system and Phase 1 screens

Historical design notes. For the implemented T1–T4 carousel and Help, see the [frozen target references](ui-revamp-progress.md#panel-grid) and [current workflow](../docs/product-behavior.md#workflow).

## Scope of this earlier brief

This brief records the first dark design pass. Use the
[current screen index](ui-revamp-progress.md) for the two galleries and
the [Customize 3 rows](ui-revamp-progress.md#customize-3) for editor behavior.
Foundation holds sections 01–05 and Components holds the reusable examples
and sections 06–10. Each theme has its own pair. The component inventory
and tasks below describe the starting point of the earlier pass.
The current [Foundation · Dark](openpencil/foundation-dark.png) board
is 1440 × 1734 and includes the mixed opacity swatch in section 05.
The [Dark](openpencil/quick-panel-card-dark.png) and
[Light](openpencil/quick-panel-card-light.png) Quick Panel cards each
supply the center and side cards on their theme’s T1–T4 screens. Selected panels show
the sunset from Customize A1. The Mini in Help keeps its solid highlights.

## Goal

In OpenPencil, fix every issue listed below in `design/openpencil/qpbc-ui-revamp.fig` (dark gallery and its design system), so that:

- the design system is a complete, stateful component library;
- every Phase 1 screen is built from instances of it.

Then verify the result and record it in the progress tracker.

You are done only when every item in [Completion criteria](#completion-criteria) is true and you have verified it with OpenPencil MCP (`export_image`, `lint`, `get_page_tree`). Do not stop at a partial pass. If a step fails, fix it and verify it again.

## Read first

Read these in order, before you edit anything:

1. `AGENTS.md`: the project rules. They are binding.
2. `docs/ui-revamp-workflow.md`: the design authority and the verification loop.
3. `design/ui-revamp-progress.md`: the locked UX decisions and the critique tracker.
4. `.agents/skills/open-pencil/GUIDE.md` (the MCP workflow section) and `.agents/skills/open-pencil/references/design-authoring.md` (the JSX, `ComponentSet`, `Instance`, `property()` and slot rules).
5. `.agents/skills/impeccable/reference/craft-floor.md` and `.agents/skills/impeccable/reference/android.md`: visual quality and Android platform rules.

## Decisions already made by the user (do not revisit)

- This pass covers Dark theme. [Caramel cream](ui-revamp-progress.md#light-theme) has its own gallery and design system.
- **Keep the violet / plum theme.** You may adjust individual colors to fix the issues below. The charcoal-to-plum canvas, tonal plum surfaces, ivory primary CTA and lavender highlight stay.
- **The Mode selection carousel is final.** Keep the one-at-a-time looping carousel with side peeks, page dots and previous/next controls. Do not turn it into a list or a grid. You may change its arrows, tap areas and vertical spacing, as described below.
- All other locked decisions in `design/ui-revamp-progress.md` still apply. In particular: three targets only, Controls only preselected, the unified "Controls + Buttons" label, and no "Default" mode.

## Hard constraints

- Work only through the **OpenPencil MCP** server, in the document already open in the OpenPencil app. Call `list_documents` first and use the `id` of the `qpbc-ui-revamp` tab. Pass `document_id` and `page_id` explicitly on every call.
- Use **Dark theme**, **Foundation · Dark** and **Components · Dark** for this pass. Do not edit these pages: `Legacy UI · Screenshots & flows`, `Carousel perspective components`, `Mode selection header explorations` and `Mode selection status explorations`. You may read them and use their components as instances.
- Do not edit application code under `src/`. This is a design-only task.
- Do not use a web browser. Do not start subagents.
- Do not `undo` changes made by the user. Use `undo` only for your own steps.
- Do not commit, push or delete files. Leave the changes for the user to review.
- A backup of the file from before this task is kept outside the repo. You do not need to make another one. Call `save_document` after each step in the [Work order](#work-order) once its verification passes.
- If OpenPencil reports that the app is not connected, stop and tell the user. Do not try to start the app.

## Node and variable reference (as of 2026-12-13)

The IDs below may have changed. Before you rely on one, confirm it by name with `get_page_tree` (use `depth` or `root_id` to keep output small) or `find_nodes`.

`Dark theme` id: `912032460:1098`

| Frame (390×844 unless noted) | ID |
|---|---|
| `Foundation · Dark` (1440×1648) | `912032460:1693` |
| `Components · Dark` (3732×2376) | `1328288152:1` |
| `Landing · Single preview` | `912032460:1119` |
| `Mode selection · Controls only` | `912032460:2043` |
| `Mode selection · Buttons only` | `912032460:5256` |
| `Mode selection · Controls + Buttons` | `912032460:5661` |
| `Mode selection · Help sheet (O02)` | `1765598499:744` |
| `Landing · Release announcement (O01)` | `1765598499:2745` |
| `App update · Available (O15)` | `1765598499:2793` |
| `App update · Downloading 50% (O15)` | `1765598499:2825` |
| `App update · Failed (O15)` | `1765598499:2856` |
| `App update · Complete (O15)` | `1765598499:2888` |

Design system board sections: `Foundations` `912032460:1698`, `Typography` `912032460:1727`, `Components and layout` `912032460:1736` (it holds `Action / Primary`), `Usage and coverage` `912032460:1753`, `Quick Panel card and target examples` `912032460:3273`, `Navigation and help` `1280387785:1700`, `Surfaces and semantic roles` `1765598499:222`, `Actions and feedback` `1765598499:292`, `Workflow controls` `1765598499:347`, `Sheets and extended scale` `1765598499:438`.

Existing components (22). Each is a separate `COMPONENT`, with no variants or states:
`Action / Primary`, `Action / Secondary`, `Action / Disabled`, `Action / Destructive`, `Action / Footer pair`, `Caption / Highlight`, `Metadata / Build`, `Navigation / Quiet toolbar` (44 tall, Back 44×44, Help 70×44, boolean `Show Help`), `Control / Segmented bar`, `Control / Slider`, `Control / Stepper`, `Control / Search input`, `Control / Toggle row`, `Chip / Selected button` (44 tall), `Feedback / Notice error`, `Feedback / Notice success`, `Surface / Bottom sheet`, `Quick Panel card` (booleans `Front view`, `Left perspective` and `Right perspective`), and four `Quick Panel / … perspective` components on another page.

Variable collections:
- `QPBC Revamp` has one mode. It holds the color, spacing, type and radius tokens.
- Secondary actions use `ActionSecondary` (`#332C40`) and `ActionSecondaryBorder` (`#534861`) for Default and Focused. The `Secondary` token is for text.
- Customize 3 uses `ConfigurationRow` and `ConfigurationBorder` for tappable settings. They match the secondary action colors but can change independently. Reserve `Highlight` for the selected outline in choice groups.
- `Quick Panel targets` has the modes `Controls + Buttons`, `Controls only`, `Buttons only` and `Neutral`. They drive which regions of the Quick Panel diagrams are highlighted.

Key colors: Canvas `#14141A`, CanvasEnd `#251A31`, Ink `#F6F0FC`, Secondary `#CFCAD2`, Muted `#A59DAF`, Highlight `#D5BDF7`, Action `#F7F4F0`, OnAction `#2E1C45`, Surface `#1B1822`, SurfaceElevated `#252030`, SurfaceActive `#332B45`, Border `#342C44`, BorderStrong `#51446A`, Scrim `#0A0810`, Success `#7AD4A8` on `#172E25`, Warning `#F0C37A` on `#302619`, Error `#F28B9A` on `#381C26`, Calibration Control `#C88BFF`, Button `#6EB5FF`, Completed `#F59E56`, Outer `#6EE7A8`, Overlap `#FF6B81`. Size tokens: ControlHeight 48, ActionHeight 56, ActionRadius 16, RadiusSmall 10, RadiusLarge 24, RadiusSheet 28, RadiusFull 999.

The legacy app colors for calibration boxes are active Control `#c084fc`, completed `#f97316` and Button `#38bdf8`. Returning users already know "purple = active Control".

## Issues to fix

Each issue gives what is wrong and what done looks like. Where a value is suggested, you may use a better one if you verify it, but keep the intent.

### 1. The screens don't use the components (P1)

On the screens, the only instance of a component is `Navigation / Quiet toolbar`. The primary CTAs, help sheet, dialogs, dialog buttons and chips are all hand-built frames.

**Done when:** every reusable element on all 10 screens is an `INSTANCE` of a design system component. That covers the toolbar, primary and secondary actions, footer pairs, bottom sheet, dialogs, the build metadata, the highlight caption and the Mode selection status cue (if you turn it into a component). Screen-specific artwork may stay as frames: the Landing preview, the carousel diagrams, the status bar, the gesture handle and the canvas gradient. Apart from the deliberate fixes in this brief, every screen must look the same as before (check with `diff_pixels`).

### 2. The components have no states (P1)

Turn the components into component sets with variants, with properties exposed through `property()`:

- **`Action`**: `Variant` = Primary | Secondary | Destructive; `Size` = Large (56) | Compact (48); `State` = Default | Pressed | Focused | Disabled. Add a text property `Label` and a boolean `Trailing arrow`. Replace the separate `Action / Disabled` component with the Disabled state, which must keep the label readable and must not drop below the visual weight the current 45% opacity gives. Replace `Action / Footer pair` with a component that holds two nested `Action` instances (Secondary and Primary, both Compact), with their labels exposed.
- **`Control / Toggle row`**: `State` = On | Off; also a Disabled state, or a boolean for it.
- **`Control / Segmented bar`**: `Selected` = 1 | 2 | 3, with the three option labels kept as text properties.
- **`Control / Stepper`**: `Limit` = None | Minimum | Maximum. At Minimum (value 1) the − button shows disabled; at Maximum (value 8) the + button does. The same limits apply to the circular controls in `Control / Compact stepper` in [Dark Q6 and Q7](ui-revamp-progress.md#snapping-grid), where Rows shows the maximum of 8 below the cropped outer area. Keep `1 - 8` in the header and Help. Show numbered columns and rows on matching Quick Panel crops in Q7.
- **`Chip / Selected button`**: `State` = Default | Pressed. Make it 48 tall (see issue 4). The second example chip on the board ("Bluetooth") must be an instance. Follow [Dark Q1–Q5](ui-revamp-progress.md#button-selection) for the icon, label and ×. Show four built-in Buttons and the custom Shazam chip with a music icon in Q1b. Keep the chip × separate from the [header Back arrow](ui-revamp-progress.md#calibration-navigation). The header requests exit after the crop, while footer Back revisits selection or alignment.
- **`Navigation / Quiet toolbar`**: keep `Show Help`. Resize it as described in issue 4.

Pressed and focused states need tokens. Add them to `QPBC Revamp` and bind them. Suggested values: `ActionPressed` ≈ `#E4DCEC`; `SurfacePressed` ≈ `#2C2539` (between SurfaceElevated and SurfaceActive); `ErrorSurfacePressed` ≈ `#45212E`; `Focus` as an alias of `Highlight`, used as a 2px ring offset 2px. Every color on these components must be bound to a variable.

Delete or replace the old standalone components only after every instance and board example points at the new sets. Lay the variant sets out on the board in their current sections, with a short spec line beside each, as the board does now.

### 3. Add a Dialog component (P1)

Five screens contain dialogs, but there is no dialog component. Create `Surface / Dialog`:

- 342 wide, `Surface` fill, `Border` stroke, `RadiusSheet` corners, 24 padding, 20 gap.
- `Tone` = Neutral | Highlight | Error | Success. This sets the icon well's fill and icon color: SurfaceActive with Highlight, ErrorSurface with Error, SuccessSurface with Success.
- Properties: an icon swap, `Title`, `Body`, a boolean `Show badge` with a `Badge` text property (for the `v1.7.5` pill), a `Content` slot (for the changelog list or the progress bar) and an `Actions` slot (holding nested `Action` instances: one, a pair, or none).

Rebuild all 5 dialog screens with it. Put it on the board in section 08, or in a new section.

Also refactor `Surface / Bottom sheet` so it can be the help sheet:

- full width (390), with only the top corners rounded (`RadiusSheet`);
- the grab handle, the `Title` and `Body` properties, a `Content` slot, and a nested Large Primary `Action` for the CTA.

Rebuild `Mode selection · Help sheet (O02)` with it.

### 4. Tap areas below the 48dp rule (P2)

The board states "48dp minimum touch targets", but some interactive elements are smaller:

- **`Navigation / Quiet toolbar`**: make it 48 tall, with Back 48×48 and Help 48 tall. Keep the Back arrow and Help icon visually where they are; only the tap area grows. Then check the headline spacing on every screen that uses the toolbar.
- **Mode selection `Previous choice` / `Next choice`**: they are 44×44 frames containing text glyphs `‹ ›`. Make them 48×48 and replace the glyphs with `lucide:chevron-left` / `lucide:chevron-right` icons, using the same icon set as the rest of the UI. Do this on all three Mode selection screens.
- **`Chip / Selected button`**: make it 48 tall.

The `lint` accessibility preset reports touch-target and text-size errors on the decorative Quick Panel mockups inside the Landing preview and the board's Quick Panel card. Those are illustrations, not controls. Leave them as they are and record them as accepted false positives in the tracker.

### 5. Calibration colors that collide (P2)

- **Control vs. Highlight:** `Calibration / Control` `#C88BFF` is too close to the UI accent `Highlight` `#D5BDF7`. Keep Control violet, since returning users know it, but make it clearly more saturated and darker than Highlight. A starting point is ≈ `#A879FF`. Check it side by side with Highlight, Button `#6EB5FF` and Completed `#F59E56` on Canvas and on a mid-tone photo. It must keep ≥ 3:1 contrast against Canvas as a 2–3px outline.
- **Overlap vs. Error:** `Calibration / Overlap` `#FF6B81` and `Error` `#F28B9A` are almost the same pink. Overlap is an error state, so make `Calibration / Overlap` an alias of `Error`. Then add a non-color cue so the meaning doesn't depend on color alone: a dashed 2px outline plus the `lucide:alert-circle` icon. Show this rule on the board in the calibration geometry row. Compare the dashed active box with all five confirmed orange rectangles in [Dark R3](ui-revamp-progress.md#panel-alignment).
- Update the swatches and labels in `Surfaces and semantic roles` to show the new values.
- If another color needs to change for contrast or harmony, you may change it. List every change in your final report.

### 6. Fidelity of the dimmed backgrounds (P3)

- The dimmed landing behind the 5 dialog screens shows the primary CTA as an empty pill without its label. Put an `Action` instance ("Start customizing", with the trailing arrow) in the dimmed layer, and use the real Landing preview, or a faithful simplified copy, in place of the four empty bars.
- The dimmed background behind the help sheet shows three empty silhouettes instead of the carousel. Show the real Controls only carousel content there, cloned from `Mode selection · Controls only`.

### 7. Help sheet icons don't match the carousel (P3)

The help sheet rows use generic icons (`sliders-horizontal`, `grid-2x2`, `layers`), while the carousel uses Quick Panel diagrams. Replace each icon well with a small `Quick Panel card` instance (about 32–36 wide) set to the matching `Quick Panel targets` mode, as the three examples under the board's Quick Panel card do. Keep the row height and the 48dp tappable row.

### 8. Copy (P3)

- **`App update · Complete`**: replace "QPBC has been updated successfully." with "Quick Panel Background Cropper has been updated." Users may not recognize the abbreviation.
- **`App update · Downloading 50%`**: keep it **without** a dismiss button. This is intentional. The app restarts automatically when the download finishes (see `src/features/quick-panel/home/play-update/usePlayUpdate.ts`), so letting users keep editing would end in a surprise restart. Change the body to: "Keep the app open. It restarts automatically when the download finishes."
- The designs are English only. Add a Phase 5 note to the tracker that the copy changed here must be synchronized in `en`, `zh-TW` and `es` during implementation.

### 9. Token hygiene (P3)

- Bind the 7 hardcoded colors that `lint` reports under `no-hardcoded-colors` (on the Landing screen and the board's `Foundations` section). Use `lint_fix`, then check the result.
- The color swatches in `Foundations` use a 14px corner radius, which is not on the scale. Use 16.
- Ignore the radius findings inside the scaled Quick Panel mockups. They come from proportional scaling of the illustration.

### 10. Mode selection vertical rhythm (P3)

On all three Mode selection screens, the empty gap between the page dots and `Continue` dominates the lower half. Rebalance the vertical spacing so it no longer does. You may move the content block down, give the carousel slightly more height, or both. Keep `Continue` docked at the bottom (in the thumb zone, 24 from the sides, above the gesture handle) and keep the carousel behavior unchanged. Keep the same spacing on all three screens, so that switching targets doesn't make anything jump.

## Work order

Do the steps in this order. Run each step's verification before starting the next.

1. **Inspect.** Run `list_documents`, then `get_page_tree` (depth 1) on the three dark pages. Export both boards and all 10 screens with `export_image` as "before" references, and keep their node IDs.
2. **Tokens.** Make the color changes (issue 5), add the state tokens (issue 2) and fix the hygiene items (issue 9). Verify with `list_variables` and a board export.
3. **Components.** Build the variant sets (issues 2 and 4), then `Surface / Dialog` and the refactored `Surface / Bottom sheet` (issue 3). Verify each with `get_node` or `get_jsx` (check the properties and variants), with `export_image` of the board sections, and with `lint` (accessibility preset) on the board.
4. **Screens.** Rebuild the 10 screens from instances (issue 1) and apply issues 4, 6, 7, 8 and 10. Verify with `get_page_tree` using `node_types: ["INSTANCE"]`, `export_image` of each screen next to its "before" export, and `diff_pixels`. Any change must be one of the intended fixes.
5. **Board copy.** Update the board text to describe the new system: the variant sets and their states, the Dialog component, the new tokens, the Overlap rule, the 48dp rule and the dark palette. Update the `Usage and coverage` text if anything in it is now stale.
6. **Final checks.** See [Completion criteria](#completion-criteria).
7. **Static previews.** Regenerate `design/openpencil/design-system.png` and `design/openpencil/foundation-dark.png` (the dark boards) and `design/openpencil/single-preview-landing.png` (the Landing screen). `export_image` writes to a path only if `OPENPENCIL_MCP_ROOT` allows it. If it doesn't, run the app-mode CLI: `openpencil export --node <id> -s 2 -o <path>`. If neither works, report it; do not work around it.
8. **Tracker.** Update `design/ui-revamp-progress.md`:
   - add a "Phase 0/1 polish" entry listing what changed;
   - mark the relevant Phase 0 and Phase 1 items as verified again;
   - record the new locked decisions: the carousel is final; Overlap = Error + dashed outline + icon; the Downloading dialog has no dismiss button, and why; the new Control color;
   - list the accepted lint false positives;
   - add the Phase 5 localization note.

   Keep the file's existing structure and status legend.

## Completion criteria

All of these must be true:

- [ ] Every reusable element on the 10 screens is an `INSTANCE` (confirmed with `get_page_tree` and `node_types: ["INSTANCE"]`). No hand-built CTA, sheet or dialog frames remain.
- [ ] `Action`, `Control / Toggle row`, `Control / Segmented bar`, `Control / Stepper` and `Chip / Selected button` are component sets with the variants listed in issue 2. `Surface / Dialog` exists, and `Surface / Bottom sheet` has the refactored structure.
- [ ] No old standalone component that the sets replace is still in use. Any unused ones have been removed.
- [ ] Every interactive element on the screens and components is at least 48×48 (the decorative mockups are excluded).
- [ ] `Calibration / Overlap` is an alias of `Error` and has the dashed and icon cue on the board. `Calibration / Control` is clearly distinct from `Highlight`.
- [ ] `lint` with the `accessibility` preset on `Dark theme` reports no errors except the accepted false positives on the decorative mockups. `lint` with the `no-hardcoded-colors` rule reports 0 findings.
- [ ] All 10 screens and the board have been exported and visually checked against the "before" exports. Text doesn't overflow, nothing overlaps or is clipped, the spacing on the three Mode selection screens matches, and the violet theme is unchanged in character.
- [ ] The copy changes in issue 8 are applied, and the Downloading dialog still has no dismiss button.
- [ ] The document is saved (`save_document`), and the two static PNG previews have been regenerated, or the failure to regenerate them is reported.
- [ ] `design/ui-revamp-progress.md` is updated as described in step 8 of the work order.

## Final report

When you finish, reply with:

1. A short list of the changes, grouped by tokens, components, screens, copy and docs.
2. Every color value you changed, written as old → new.
3. The final `lint` summary, with the accepted false positives named.
4. The paths of the regenerated previews, or the reason they could not be regenerated.
5. Anything you could not verify, and any intentional departure from this brief with its reason.
