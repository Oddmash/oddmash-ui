# 原生前端

[English](native-frontends.md) · [한국어](native-frontends.ko.md) · [日本語](native-frontends.ja.md) · **简体中文**

Oddmash UI 提供 SwiftUI、Jetpack Compose 和 Flutter 源码包。首批功能包括 Button、Card、由应用管理选中状态的导航组件，以及浅色与深色主题。React 的六个移动交互组件另有 [API 指南](mobile-ui-api.zh-CN.md)。

| 软件包 | 目标 | 本地验证 |
| --- | --- | --- |
| [SwiftUI](../packages/native-apple) | iOS/iPadOS 16 及以上，macOS 13 及以上 | `swift test --package-path packages/native-apple` |
| [Jetpack Compose](../packages/native-android) | Android API 23 及以上。构建需要 Java 17 和 SDK 36 | `cd packages/native-android && ./gradlew :ui:testDebugUnitTest :sample:assembleDebug` |
| [Flutter](../packages/native-flutter) | 使用 Material 组件的 Flutter 项目。CI 使用 Flutter 3.44.6 | `cd packages/native-flutter && flutter pub get && dart analyze && flutter test` |

## 运行示例

- **macOS** 运行 `swift run --package-path packages/native-apple OddmashUIDemo`。对于 iOS/iPadOS，请在 Xcode 中创建 SwiftUI 应用，将 `packages/native-apple` 添加为本地软件包，然后在应用的 `WindowGroup` 中使用[示例的 Gallery 视图](../packages/native-apple/Sources/OddmashUIDemo/main.swift)。
- **Android** 在 Android Studio 中打开 `packages/native-android`，安装 SDK 36，然后在模拟器或真机上运行 `sample`。如果要在其他 Gradle 应用中使用，请在设置中包含 `packages/native-android/ui` 模块，并添加 `implementation(project(...))` 依赖。请选择兼容的 AGP 和 Kotlin Compose 插件。
- **Flutter** 在 `packages/native-flutter/example` 内运行 `flutter run -d chrome`。在已有 Flutter 应用中，将 `packages/native-flutter` 添加为路径依赖，然后导入 `package:oddmash_ui/oddmash_ui.dart`。在 Android、iOS 或桌面端使用应用现有的运行器。

示例可以检查按钮的启用和禁用状态，并在 Gallery 与 About 之间切换。选中状态及需要翻译的标签由应用维护。SwiftUI 根据平台决定标签栏位置，Compose 和 Flutter 提供底部导航。

## 主题与验证

修改[共享 DTCG JSON](../tokens)，然后运行 `pnpm run tokens`。生成内容包括颜色、基础间距、圆角和触控区域。触控区域、文字缩放和导航遵循各平台工具包的惯例。CI 使用 `pnpm run tokens:check` 检查 Web 和原生生成文件。

CI 构建 iOS 模拟器库和 macOS 示例，验证 Android APK 和宿主机测试，并检查 Flutter 组件测试及 Web 发布构建。VoiceOver、TalkBack 真机测试和生产应用集成仍需单独验证。目前可通过源码使用这些包。单独发布各包和移植其余 Web 组件属于后续工作。
