# Native frontends

**English** · [한국어](native-frontends.ko.md) · [日本語](native-frontends.ja.md) · [简体中文](native-frontends.zh-CN.md)

Oddmash UI has source packages for SwiftUI, Jetpack Compose, and Flutter. This first slice includes Button, Card, controlled navigation, and light and dark themes. The React package and its six mobile interaction primitives have their own [API guide](mobile-ui-api.md).

| Package | Targets | Local validation |
| --- | --- | --- |
| [SwiftUI](../packages/native-apple) | iOS/iPadOS 16+, macOS 13+ | `swift test --package-path packages/native-apple` |
| [Jetpack Compose](../packages/native-android) | Android 23+; Java 17 and SDK 36 for the build | `cd packages/native-android && ./gradlew :ui:testDebugUnitTest :sample:assembleDebug` |
| [Flutter](../packages/native-flutter) | Flutter projects with Material widgets; CI uses Flutter 3.44.6 | `cd packages/native-flutter && flutter pub get && dart analyze && flutter test` |

## Try the examples

- **macOS:** Run `swift run --package-path packages/native-apple OddmashUIDemo`. For iOS or iPadOS, create a SwiftUI app in Xcode, add the local package at `packages/native-apple`, then use the demo's [Gallery view](../packages/native-apple/Sources/OddmashUIDemo/main.swift) in the app's `WindowGroup`.
- **Android:** Open `packages/native-android` in Android Studio and run the `sample` configuration on an emulator or device. Enable the Android 36 SDK. For another app in a Gradle workspace, include the module at `packages/native-android/ui` from the consumer settings and add an `implementation(project(...))` dependency. Use compatible AGP and Kotlin Compose plugin versions.
- **Flutter:** Run `flutter run -d chrome` from `packages/native-flutter/example`. In a Flutter app, add a path dependency on `packages/native-flutter`, then import `package:oddmash_ui/oddmash_ui.dart`. Use the app's existing runner for Android, iOS, or desktop integration.

The examples let you press an enabled button, inspect its disabled state, and switch between the Gallery and About destinations. Each app owns the selected destination, state, and labels. Use your platform localization resources for those labels. SwiftUI chooses the platform-appropriate tab placement. Compose and Flutter expose bottom navigation components.

## Theme and verification

Edit the [shared DTCG JSON](../tokens), then run `pnpm run tokens`. The native output includes colors, basic spacing, corner radius, and the touch target. The native toolkits apply their touch target, text scaling, and navigation conventions. CI checks all web and native generated files with `pnpm run tokens:check`.

The CI matrix builds the Apple library for the iOS Simulator and the sample for macOS, runs the Android sample APK build and host-side tests, and checks Flutter widgets and a release web build. Device VoiceOver/TalkBack testing and production app integrations need their own evidence. The packages currently support local source consumption. Independent package releases and ports of the remaining web components are outside this first slice.
