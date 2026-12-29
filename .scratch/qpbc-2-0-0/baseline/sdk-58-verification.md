# QPBC Expo SDK 58 Runtime Verification (Ticket 02)

Sanitized verification record for upgrading the 1.7.5 runtime from Expo SDK 57 to stable Expo SDK 58 on `ticket/02-expo-58` (integrated into `ui/revamp`), keeping the existing 1.7.5 UI and 1.x storage behavior intact.

The [Ticket 10 preview](../issues/10-controls.md) keeps the SDK 58
`ViewInstance` ref on the shared Peek action and the crop surface.

## 1. Runtime, Toolchain, and Design Identity

| Field | Value |
| --- | --- |
| Base baseline | Ticket 01 (`4276fd9`) |
| Frozen OpenPencil file | `design/openpencil/qpbc-ui-revamp.fig` (`aa150e0`, SHA-256 `C9E8F9A326D3C54D8CD59B9EEC0A0996E18A3CFA2280E29B1E2BBBDD641BA57F`, verified unchanged) |
| App version / `versionCode` | `1.7.5` / `30000051` |
| Expo SDK / `@expo/ui` / `expo-router` | `58.1.5` / `~58.2.1` / `~58.1.2` |
| React Native / React | `0.88.2` / `19.3.0` |
| Gesture Handler / Reanimated / Worklets | `~3.3.0` / `4.7.1` / `0.13.3` |
| View-Shot / MMKV / Nitro / Uniwind | `6.1.1` / `^4.3.2` / `^0.37.2` / `^1.14.1` |
| Jest / `jest-expo` / RNTL / Renderer / Override | `~30.5.2` / `~58.0.18` / `^14.1.1` / `test-renderer@^1.3.4` / `@react-native/jest-preset@0.88.2` |
| Host toolchain | Node `v24.14.0`, npm `11.9.0`, OpenJDK `17.0.18` |
| Android build toolchain | Gradle `9.4.1`, AGP `9.2.1`, Kotlin `2.2.0`, Build Tools `37.0.0`, NDK `27.1.12297006` |
| Android SDK pins (`app.json`) | `minSdkVersion 36`, `targetSdkVersion 36`, `compileSdkVersion 37` |
| Device (sanitized) | Samsung Galaxy S25+ (`SM-S9360`), Android `16`, One UI `8.5` |

## 2. Diagnostics and Fixes Applied

- **Strict React Native 0.88 instance ref types:** Updated capture and overlay refs from `View` to `ViewInstance` across `ExportSurface`, `ExportSurfaceHost`, `useSequentialExportLifecycle`, `export-files`, `CalibrationAreaPreview*`, `screenshots/runtime/exports.ts`, and affected tests.
- **RNGH v3 modal root requirement:** Wrapped the native `<Modal>` body in `<GestureHandlerRootView className="flex-1" unstable_forceActive>` inside `ButtonLabelAppearanceDialogFrame.tsx` so RNGH v3 `ScrollView` and `reanimated-color-picker` work safely inside the dialog window on Android and under Jest.
- **Android `compileSdkVersion` pin:** Updated `compileSdkVersion` from `36` to `37` in `app.json` to satisfy Jetpack Compose `1.12.1` / Material 3 `1.5.0-beta01` shipped by `@expo/ui@58.2.1`, while preserving `minSdkVersion 36`, `targetSdkVersion 36`, package IDs, R8 (`proguard-android-optimize.txt`), and narrow media permissions.
- **Uniwind RN 0.88 compatibility:** Upgraded `uniwind` to `^1.14.1` to include the RN 0.88 `AssetRegistry` fix.
- **Test stack alignment:** Upgraded to Jest 30, `jest-expo@~58.0.18`, `@testing-library/react-native@^14.1.1`, and `test-renderer@^1.3.4` (required by `expo-router@58.1.2`); migrated 51 test files to async RNTL v14 APIs and host-tree queries; added a lazy Jest-only stub in `jest.setup.ts` for Reanimated 4.7.1's `JSReanimated.setCSSEventHandler` mock initialization error.
- **Windows Gradle runner path:** Updated `scripts/run-android-task.cjs` to invoke `path.join(androidDir, "gradlew.bat")` on Windows.
- **Observed visual note:** On Android 16 under React Native 0.88, the legacy AniUI `AlertDialog` `<Modal>` (without `navigationBarTranslucent`) shifts vertically by half the navigation bar height compared to RN 0.86; it remains readable and interactive and will be replaced during the 2.0 UI migration.

## 3. Automated Host Verification

| Command | Result | Details |
| --- | --- | --- |
| `npx expo install --check` | Pass | Dependencies are up to date |
| `npx expo-doctor@latest` | Pass | 20/20 checks passed |
| `npm run verify` | Pass | 86/86 suites (600/600 tests), `tsc --noEmit`, `expo lint`, `git diff --check` |
| `npm run screenshots:inventory` | Pass | 243 scenarios and 8 journeys |
| `npm run screenshots:test` | Pass | 6/6 host tests passed |
| `npm run screenshots:validate -- --run sdk-58-samples --partial --journeys sdk-58-journeys` | Pass | 18 captures and 8 journeys verified, 0 differences for review |

## 4. Device Verification (Samsung Galaxy S25+)

Production `com.meh_chow.quickpanelbackgroundcropper` (`1.7.5`) remained untouched throughout.

- **Isolated QPBC Dev (`com.meh_chow.quickpanelbackgroundcropper.dev`, `1.7.5-dev`, debuggable):**
  - Clean prebuilt and assembled across all 4 ABIs (`app:assembleDebug`).
  - **8/8 representative journeys (`sdk-58-journeys`):** Passed on first attempt (83 taps, 0 retries, 0 failures); `journeys.json` is byte-identical to `baseline-1-7-5-journeys`, including Good Lock order (`buttonBox`, `mediaPlayer`, `brightness`, `volume`) and Button selection order (`button-1`, `button-2`).
  - **18/18 representative captures (`sdk-58-samples` vs `baseline-1-7-5-samples`):** All positioned previews and exported PNG result tiles (`controls-result`, `buttons-result`, `combined-result`) match the SDK 57 baseline; color picker (`combined-appearance-dark`, `combined-appearance-invalid`), gestures, haptics, Reanimated/Worklets, and `react-native-view-shot@6.1.1` verified.
- **Minified signed test variant (`com.meh_chow.quickpanelbackgroundcropper.apk`, `1.7.5-apk`, R8 + resource shrinking + Firebase):**
  - Assembled (`app:assembleRelease`) with R8 optimization (`proguard-android-optimize.txt`) and Crashlytics mapping upload; narrow media permissions preserved.
  - Verified live on device: clean cold start, Firebase App + Crashlytics initialization (`status: activated`), MMKV/Nitro C++ loading and durable persistence across force-stop + restart (no 1.x reset), native `PlayUpdate` module create/check, native Android Photo Picker launch/cancel, real Gallery write (`Quick Panel Exports` ordered 1024×1024 PNGs), and live Good Lock handoff.
