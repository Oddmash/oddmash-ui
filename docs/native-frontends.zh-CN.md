# 原生前端

[English](native-frontends.md) · [한국어](native-frontends.ko.md) · [日本語](native-frontends.ja.md) · **简体中文**

Oddmash UI 提供 SwiftUI、Jetpack Compose 和 Flutter 源码包。这些包包含 Button、Card、TextField、Switch、由应用管理选中状态的导航组件，以及浅色与深色主题。React 的六个移动交互组件另有 [API 指南](mobile-ui-api.zh-CN.md)。

| 软件包 | 目标 | 本地验证 |
| --- | --- | --- |
| [SwiftUI](../packages/native-apple) | iOS/iPadOS 16 及以上，macOS 13 及以上 | `swift test --package-path packages/native-apple` |
| [Jetpack Compose](../packages/native-android) | Android API 23 及以上。构建需要 Java 17 和 SDK 36 | `cd packages/native-android && ./gradlew :ui:testDebugUnitTest :sample:assembleDebug` |
| [Flutter](../packages/native-flutter) | 使用 Material 组件的 Flutter 项目。CI 使用 Flutter 3.44.6 | `cd packages/native-flutter && flutter pub get && dart analyze && flutter test` |

## 运行示例

- **macOS** 运行 `swift run --package-path packages/native-apple OddmashUIDemo`。对于 iOS/iPadOS，请在 Xcode 中将 `packages/native-apple` 添加为本地 Swift 软件包，并将 `OddmashUI` 产品链接到应用目标。导入 `OddmashUI` 后使用它的公开视图，或将[示例的 `Gallery` 视图](../packages/native-apple/Sources/OddmashUIDemo/main.swift)复制到包含应用 `WindowGroup` 的 Swift 文件中。保留应用现有的 `@main`，并在 `WindowGroup` 中使用 `Gallery()`。
- **Android** 在 Android Studio 中打开 `packages/native-android`，安装 SDK 36，然后在模拟器或真机上运行 `sample`。
- **Flutter** 在 `packages/native-flutter/example` 内运行 `flutter run -d chrome`。在已有 Flutter 应用中，将 `packages/native-flutter` 添加为路径依赖，然后导入 `package:oddmash_ui/oddmash_ui.dart`。在 Android、iOS 或桌面端使用应用现有的运行器。

示例可以检查按钮的启用和禁用状态，并在 Gallery 与 About 之间切换。选中状态及需要翻译的标签由应用维护。SwiftUI 根据平台决定标签栏位置，Compose 和 Flutter 提供底部导航。

### 文本输入与开关

`OddmashTextField` 提供带标签的单行输入，`OddmashSwitch` 用于布尔设置。可在 Gallery 编辑项目名称，并在 About 切换主题。值和本地化标签由应用管理。SwiftUI 使用绑定和 `.disabled(true)`，Compose 使用值、回调和 `enabled`。Flutter 应用负责管理并释放 `TextEditingController`，通过 `enabled: false` 禁用输入，通过 null 回调禁用开关。

### 将 Compose 模块添加到现有 Android 应用

将 Oddmash UI 仓库和 Android Gradle 项目放在同一个父目录下。在应用的 `settings.gradle.kts` 中添加下列配置。若仓库放在其他位置，请调整路径。

```kotlin
include(":oddmash-ui")
project(":oddmash-ui").projectDir = file("../oddmash-ui/packages/native-android/ui")
```

在应用的 `build.gradle.kts` 中添加项目依赖。

```kotlin
dependencies {
    implementation(project(":oddmash-ui"))
}
```

示例使用 JDK 17、编译 SDK 36、AGP 8.13.2，以及 Kotlin 和 Compose 编译器插件 2.2.21。请在使用方的构建中配置这些插件，并加入 Google Maven 仓库与 Maven Central。

## 主题与验证

修改[共享 DTCG JSON](../tokens)，然后运行 `pnpm run tokens`。生成内容包括颜色、基础间距、圆角和触控区域。触控区域、文字缩放和导航遵循各平台工具包的惯例。CI 使用 `pnpm run tokens:check` 检查 Web 和原生生成文件。

CI 构建 iOS 模拟器库和 macOS 示例，验证 Android APK 和宿主机测试，并检查 Flutter 组件测试及 Web 发布构建。VoiceOver、TalkBack 真机测试和生产应用集成仍需单独验证。目前可通过源码使用这些包。单独发布各包和移植其余 Web 组件属于后续工作。
