# Development clients

Use the existing QPBC Dev build when compatible. Native module or config plugin changes may require rebuilding. Follow the project's Android scripts and paired-device safeguards. Confirm any paid build, credential change or external distribution unless already authorized.

## Optional EAS configuration

For projects using EAS, a development profile can set `developmentClient: true`. Check the existing eas.json. Preserve QPBC's app.json release metadata, versioning and signing workflow. Remote version management and automatic increments are separate release decisions.

## TestFlight

The following command both builds in the cloud and submits to App Store Connect. Use it only for explicitly authorized iOS distribution with the appropriate profile, signing and payment arrangements.

```bash
eas build -p ios --profile development --submit
```

## Building Locally

Build a development client on your machine:

```bash
# iOS (requires Xcode)
eas build -p ios --profile development --local

# Android
eas build -p android --profile development --local
```

Local builds output:

- iOS: `.ipa` file
- Android: `.apk` or `.aab` file

## Installing Local Builds

Install iOS build on simulator:

```bash
# Find the .app in the .tar.gz output
tar -xzf build-*.tar.gz
xcrun simctl install booted ./path/to/App.app
```

Install iOS build on device (requires signing):

```bash
# Use Xcode Devices window or ideviceinstaller
ideviceinstaller -i build.ipa
```

Install Android build:

```bash
adb install build.apk
```

## Cloud build examples

Use these only for authorized cloud builds.

```bash
# iOS only
eas build -p ios --profile development

# Android only
eas build -p android --profile development

# Both platforms
eas build --profile development
```

## Checking Build Status

```bash
# List recent builds
eas build:list

# View build details
eas build:view
```

## Using the Dev Client

Once installed, the dev client provides:

- **Development server connection** - Enter your Metro bundler URL or scan QR
- **Build information** - View native build details
- **Launcher UI** - Switch between development servers

Connect to local development:

```bash
# Start Metro bundler
npx expo start --dev-client

# Scan QR code with dev client or enter URL manually
```

## Troubleshooting

Check the installed CLI with `eas --version`. For signing errors, inspect the selected profile and credential configuration privately. A cloud rebuild with `--clear-cache` may consume build minutes. An EAS update publishes application content and requires separate authorization.

Report relevant documentation discrepancies to the user. Send feedback externally only when explicitly authorized.
