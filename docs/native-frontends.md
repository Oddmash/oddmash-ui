# Native frontends

**English** · [한국어](native-frontends.ko.md) · [日本語](native-frontends.ja.md) · [简体中文](native-frontends.zh-CN.md)

Oddmash UI has source packages for SwiftUI, Jetpack Compose, and Flutter. These include Button, Card, TextField, Switch, controlled navigation, and light and dark themes. The React package and its six mobile interaction primitives have their own [API guide](mobile-ui-api.md).

| Package | Targets | Local validation |
| --- | --- | --- |
| [SwiftUI](../packages/native-apple) | iOS/iPadOS 16+, macOS 13+ | `swift test --package-path packages/native-apple` |
| [Jetpack Compose](../packages/native-android) | Android 23+; Java 17 and SDK 36 for the build | `cd packages/native-android && ./gradlew :ui:testDebugUnitTest :sample:assembleDebug` |
| [Flutter](../packages/native-flutter) | Flutter projects with Material widgets; CI uses Flutter 3.44.6 | `cd packages/native-flutter && flutter pub get && dart analyze && flutter test` |

## Try the examples

- **macOS:** Run `swift run --package-path packages/native-apple OddmashUIDemo`. For iOS or iPadOS, add `packages/native-apple` as a local Swift package in Xcode and link the `OddmashUI` product to the app target. Import `OddmashUI` and use its public views, or copy the [sample's `Gallery` view](../packages/native-apple/Sources/OddmashUIDemo/main.swift) into your app's Swift file containing `WindowGroup`. Keep the app's existing `@main` and use `Gallery()` inside that group.
- **Android:** Open `packages/native-android` in Android Studio, install SDK 36, and run `sample` on an emulator or device.
- **Flutter:** Run `flutter run -d chrome` from `packages/native-flutter/example`. In a Flutter app, add a path dependency on `packages/native-flutter`, then import `package:oddmash_ui/oddmash_ui.dart`. Use the app's existing runner for Android, iOS, or desktop integration.

The examples let you press an enabled button, inspect its disabled state, and switch between the Gallery and About destinations. Each app owns the selected destination, state, and labels. Use your platform localization resources for those labels. SwiftUI chooses the platform-appropriate tab placement. Compose and Flutter expose bottom navigation components.

### Text fields and switches

Use `OddmashTextField` for labeled single-line editing and `OddmashSwitch` for a Boolean setting. Edit the project name in Gallery and toggle the theme in About. Apps own the values and translated labels. SwiftUI uses bindings and `.disabled(true)`. Compose takes values, callbacks, and `enabled`. Flutter apps own and dispose their `TextEditingController`, disable input with `enabled: false`, and disable the switch with a null callback.

### Add the Compose module to an existing Android app

Place the Oddmash UI checkout beside your Android Gradle project. In the consumer's `settings.gradle.kts`, add the module path below. Adjust the path if your checkout lives elsewhere.

```kotlin
include(":oddmash-ui")
project(":oddmash-ui").projectDir = file("../oddmash-ui/packages/native-android/ui")
```

In the app's `build.gradle.kts`, add the project dependency.

```kotlin
dependencies {
    implementation(project(":oddmash-ui"))
}
```

The sample uses JDK 17, compile SDK 36, AGP 8.13.2 and Kotlin plus the Compose compiler plugin 2.2.21. Make those plugins available in the consumer build and include Google's Maven repository and Maven Central.

## Theme and verification

Edit the [shared DTCG JSON](../tokens), then run `pnpm run tokens`. The native output includes colors, basic spacing, corner radius, and the touch target. The native toolkits apply their touch target, text scaling, and navigation conventions. CI checks all web and native generated files with `pnpm run tokens:check`.

The CI matrix builds the Apple library for the iOS Simulator and the sample for macOS, runs the Android sample APK build and host-side tests, and checks Flutter widgets and a release web build. Device VoiceOver/TalkBack testing and production app integrations need their own evidence. The packages currently support local source consumption. Independent package releases and ports of the remaining web components are outside this first slice.
