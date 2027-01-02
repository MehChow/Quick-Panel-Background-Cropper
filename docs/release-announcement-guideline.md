# Release Announcement Guideline

Use this guide when a future app update needs to explain important changes to users the first time they open the updated app.

## What this feature does

The app has a reusable startup announcement dialog built on `@/components/ui`
(`AppDialog` with `tone="highlight"`, an unframed `sparkles` icon, frameless
bold diagonal-gradient runtime version label via `DialogVersionBadge`, bounded
scrollable sectioned changelog list with recessed `1.x upgrade notes` card, and
one full-width compact primary `ActionButton`) adapting automatically to both
Dark and Light themes:

- surface, border, and highlight tokens from `@/theme`;
- a title between the sparkles icon and version badge, with bulleted notes below;
- one primary acknowledgement action (`Got it` / `知道了` / `Entendido`).

The dialog is mounted globally from `src/app/_layout.tsx` via
`UpdateDialogCoordinator` (inside `StartupResetGate`), so it runs only after the
1.x → 2.x reset gate completes and is not tied to the landing screen or any
individual route. When an announcement is queued at launch,
`UpdateDialogCoordinator` shows **What's new** once, suppresses **Update
complete** (`L6`), and consumes any verified completed-update flag so users never
see two sequential launch gates. **Update complete** appears only as a fallback
for a verified Play update completion when no announcement is queued.
The OpenPencil example shows the announcement over the dimmed [Landing preview](../design/ui-revamp-progress.md#panel-grid).

Acknowledgement is stored separately from calibration and preferences. Showing an announcement must never clear MMKV or modify calibration data.

## When to use it

Use a release announcement when an update has user-visible changes that need explanation, such as:

- a required one-time recalibration;
- a new workflow or export type;
- a changed setting or permission requirement;
- a migration with an important user action;
- a behavior change that could otherwise look like a regression.

Do not use it for every small bug fix or patch release. If the update requires data transformation or invalidation, implement that migration separately. The announcement only informs the user; its acknowledgement button should not perform unrelated navigation.

## Files involved

| Purpose                        | File                                                                   |
| ------------------------------ | ---------------------------------------------------------------------- |
| Persistent acknowledgement API | `src/features/quick-panel/store/launch-storage.ts`                     |
| Active release ID & descriptor | `src/features/quick-panel/release/ReleaseAnnouncementContent.ts`       |
| Reusable dialog shell          | `src/features/quick-panel/release/ReleaseAnnouncementDialog.tsx`       |
| Startup host and navigation    | `src/features/quick-panel/release/ReleaseAnnouncementHost.tsx`, `src/features/quick-panel/home/play-update/UpdateDialogCoordinator.tsx` |
| Root startup mounting          | `src/app/_layout.tsx`                                                  |
| English copy                   | `i18next/locales/en.ts`                                                |
| Traditional Chinese copy       | `i18next/locales/zh.ts`                                                |
| Spanish copy                   | `i18next/locales/es.ts`                                                |
| English Google Play notes      | `docs/release-notes/play-en-US.txt`                                    |
| Storage and behavior tests     | `src/features/quick-panel/store/__tests__/storage.test.ts`, `__tests__/release-announcement.test.tsx` |

## Preparing a future announcement

### Direct upgrades from 1.x

Follow the [upgrade decision](adr/0002-qpbc-2-upgrade-notice.md). Keep the [localized 1.x note](../.scratch/qpbc-2-0-0/spec.md#first-launch-and-updates)
separate from the release highlights. Include it once for everyone seeing the
2.0 announcement. When replacing that announcement, include it only for
users with a pending 1.x upgrade note.

Test a direct upgrade from 1.x to the new release and a relaunch after the
highlights change before acknowledgement. Both should show one **What’s new**
dialog with the current highlights and the note. After **Got it**, change the
announcement ID again and verify that only the new highlights appear.

### Release-specific decisions

Before editing code, prepare these decisions:

1. Define the audience: fresh installs, users updating from a specific release, or every user who has not seen this announcement.
2. Define the stable announcement ID. Use a descriptive ID such as `v4-permission-gate` or `v4-export-migration`, not `1.2.1` or the Android `versionCode`.
3. Decide the single acknowledgement CTA label.
4. Prepare English, Traditional Chinese, and Spanish copy before implementation.
5. Decide whether a real data migration is also required. Keep that logic in storage/domain code, not in the announcement component.

## Adding a new announcement

### 1. Change the active ID

In `src/features/quick-panel/release/ReleaseAnnouncementContent.ts`, replace the active ID only when the new announcement should be shown:

```ts
export const activeReleaseAnnouncementId = "v4-permission-gate";
```

Leave `guidedRevampAnnouncementId` fixed so only the original 2.0 announcement shows the 1.x note to clean installs. Keep `resetUpgrade.note` in all three locales. Do not delete the acknowledgement key. The new ID will naturally differ from the previous one, so existing users see the new announcement once. Fresh installs have no acknowledgement and also see it.

If a future announcement must be shown to the same users again for a materially different reason, use a new reason-specific ID rather than silently reusing an old ID.

### 2. Add localized copy

Add matching keys in all three locale files:

```ts
releaseAnnouncement: {
  v4: {
    title: "...",
    body: "...",
    gotIt: "Got it",
  },
},
```

Keep the body concise. State what changed, who is affected, what the user needs to do, and what data remains preserved. Do not promise that data is preserved if a separate migration does not actually preserve it.

### 3. Update the descriptor

Update `src/features/quick-panel/release/ReleaseAnnouncementContent.ts` to point to the new ID and translation keys:

```ts
export const activeReleaseAnnouncement: ReleaseAnnouncementDescriptor = {
  id: activeReleaseAnnouncementId,
  actionKey: "releaseAnnouncement.v4.action",
  bodyKey: "releaseAnnouncement.v4.body",
  titleKey: "releaseAnnouncement.v4.title",
};
```

The dialog component should normally not change. If a future release needs a different layout, create a separate dialog variant rather than adding release-specific conditionals to the shared shell.

For an announcement with supporting media, add optional media metadata to the
descriptor. Static bundled GIFs remain animated when rendered through
`expo-image`:

```ts
mediaAccessibilityKey: "releaseAnnouncement.v4.mediaAccessibilityLabel",
mediaSource: require("path/to/announcement.gif"),
```

The shared shell renders descriptor media after the body and before the footer.
Keep it compact, use `contentFit="contain"`, and provide a localized
accessibility label. Announcements without media omit both fields.

### 4. Update the acknowledgement CTA

The standard behavior is to acknowledge and close the panel without navigation:

```ts
const acknowledge = () => {
  acknowledgeReleaseAnnouncement(activeReleaseAnnouncement.id);
  setIsOpen(false);
};
```

If a future release genuinely needs an action beyond dismissal, document that decision and add a dedicated handler. For a simple informational announcement, the current behavior acknowledges on the CTA or platform dismissal.

### 5. Sync the English Google Play release notes

Every time a new release announcement is created, update
`docs/release-notes/play-en-US.txt` in the same change. For normal releases,
mirror the English announcement body from `i18next/locales/en.ts` using actual
line breaks in place of `\n` and omit the dialog title and acknowledgement CTA.
For the **2.0.0** breaking upgrade ([ADR-0002](adr/0002-qpbc-2-upgrade-notice.md)),
`docs/release-notes/play-en-US.txt` intentionally carries an explicit upfront
1.x → 2.0 automatic reset notice alongside the 2.0 summary (within Google Play's
500-character limit including `Build version: <versionCode>`) because Play
Store notes are read *before* updating, whereas the in-app **What's new**
dialog appears *after* `StartupResetGate`.

## Testing checklist

Update or add tests for all applicable cases:

- no acknowledgement shows the active announcement;
- the active ID is persisted after tapping the CTA;
- Android/platform dismissal persists the ID;
- an already acknowledged active ID does not show;
- announcement acknowledgement does not change calibration, language, help, or last-mode keys;
- changing the active ID makes the new announcement show once;
- English, Traditional Chinese, and Spanish translation keys exist.
- `docs/release-notes/play-en-US.txt` matches the active English announcement body (or, for `2.0.0`, passes the 500-character Play limit with explicit automatic 1.x cleanup and Gallery preservation copy).

Run:

```bash
npx jest src/features/quick-panel/store/__tests__/storage.test.ts __tests__/release-announcement.test.tsx --runInBand
npm run lint
npx tsc --noEmit
```

For a release candidate, also test manually with a clean app data state and an upgraded installation:

1. Fresh install: announcement appears on first launch.
2. Tap `Got it`: announcement closes and does not reappear after restart.
3. Reinstall/update with no acknowledgement key: announcement appears.
4. Tap `Got it`: no navigation occurs.
5. Verify existing calibration/preferences remain unchanged unless a separate migration intentionally changes them.
6. Relaunch after acknowledgement: announcement does not reappear.

## Common mistakes

- Do not clear the complete MMKV store to make the dialog appear.
- Do not use the Expo semantic version or Android `versionCode` as the acknowledgement value; patch releases would replay the message.
- Do not mount the dialog only in `LandingScreen`; global startup behavior belongs in the root layout.
- Do not put release copy directly inside the dialog component.
- Do not add navigation to the standard acknowledgement CTA.
- Do not assume an announcement performs a calibration migration. Validate calibration compatibility independently.
- Do not remove old acknowledgement IDs from the storage format; changing the active ID is enough.

## Current reference

The current announcement ID is
`v2.0-guided-revamp-announcement`. It groups 2.0 highlights under **New**,
**Removed**, and **Enhancements** (redesigned Light/Dark UI, Settings, together
or apart Button icon & label placement, per-part Button appearance, Default
mode removal, faster calibration & preview rendering, smoother motion, and
live export progress). A recessed **1.x upgrade notes** card below the sections
explains in plain prose that saved 1.x layouts, custom Buttons, and settings do
not carry over. It appears once for every user who has not acknowledged this ID
(after `StartupResetGate` completes), suppresses `Update complete` while
consuming any verified completed-update flag, has no supporting media, and uses
a localized acknowledgement CTA with no navigation.
Its acknowledgement is stored independently in the 2.x MMKV instance (`quick-panel-v2`).
`docs/release-notes/play-en-US.txt` carries the matching upfront 2.0.0 Play Store
note (under 500 characters including `Build version: <versionCode>`). It explains that
the first launch automatically removes 1.x layouts, custom Buttons and settings
while keeping photos and exported PNGs in Gallery.
