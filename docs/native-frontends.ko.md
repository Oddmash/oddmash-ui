# 네이티브 프론트엔드

[English](native-frontends.md) · **한국어** · [日本語](native-frontends.ja.md) · [简体中文](native-frontends.zh-CN.md)

Oddmash UI는 SwiftUI, Jetpack Compose, Flutter에서 가져다 쓸 수 있는 소스 패키지를 제공합니다. Button, Card, TextField, Switch, 앱이 상태를 관리하는 탐색, 라이트·다크 테마를 제공합니다. React의 모바일 인터랙션 6종은 [별도 API 가이드](mobile-ui-api.ko.md)에서 확인할 수 있습니다.

| 패키지 | 대상 | 로컬 검증 |
| --- | --- | --- |
| [SwiftUI](../packages/native-apple) | iOS/iPadOS 16 이상, macOS 13 이상 | `swift test --package-path packages/native-apple` |
| [Jetpack Compose](../packages/native-android) | Android API 23 이상. 빌드에는 Java 17 및 SDK 36 필요 | `cd packages/native-android && ./gradlew :ui:testDebugUnitTest :sample:assembleDebug` |
| [Flutter](../packages/native-flutter) | Material 위젯을 사용하는 Flutter 프로젝트. CI는 Flutter 3.44.6 사용 | `cd packages/native-flutter && flutter pub get && dart analyze && flutter test` |

## 예제 실행

- **macOS**에서는 `swift run --package-path packages/native-apple OddmashUIDemo`를 실행합니다. iOS/iPadOS에서는 Xcode에 `packages/native-apple`을 로컬 Swift 패키지로 추가하고 앱 타깃에 `OddmashUI` 제품을 연결합니다. `OddmashUI`를 임포트하고 공개 뷰를 사용하거나, [예제의 `Gallery` 뷰](../packages/native-apple/Sources/OddmashUIDemo/main.swift)를 앱의 `WindowGroup`이 있는 Swift 파일에 복사합니다. 기존 `@main`은 유지하고 `WindowGroup` 안에서 `Gallery()`를 호출합니다.
- **Android**에서는 Android Studio로 `packages/native-android`를 열고 SDK 36을 설치한 뒤 에뮬레이터나 기기에서 `sample`을 실행합니다.
- **Flutter**에서는 `packages/native-flutter/example`에서 `flutter run -d chrome`을 실행합니다. 기존 Flutter 앱에는 `packages/native-flutter`를 경로 의존성으로 추가하고 `package:oddmash_ui/oddmash_ui.dart`를 가져옵니다. Android, iOS, 데스크톱에서는 앱에 있는 플랫폼 러너를 사용합니다.

예제에서 버튼의 활성·비활성 상태를 비교하고 Gallery와 About 탭을 전환할 수 있습니다. 탭 선택, 상태, 번역 문자열은 앱이 관리합니다. SwiftUI는 플랫폼에 맞게 탭 위치를 정하고, Compose와 Flutter는 하단 탐색을 제공합니다.

### 텍스트 입력과 스위치

`OddmashTextField`는 라벨이 있는 한 줄 입력, `OddmashSwitch`는 켜고 끄는 설정입니다. Gallery에서 프로젝트 이름을 편집하고 About에서 테마를 전환할 수 있습니다. 값과 번역 라벨은 앱이 관리합니다. SwiftUI는 바인딩과 `.disabled(true)`를, Compose는 값·콜백과 `enabled`를 사용합니다. Flutter는 앱이 `TextEditingController`를 생성하고 해제하며, 입력은 `enabled: false`, 스위치는 null 콜백으로 비활성화합니다.

### 기존 Android 앱에 Compose 모듈 연결

Oddmash UI 저장소와 Android Gradle 프로젝트를 같은 상위 디렉터리에 둡니다. 앱의 `settings.gradle.kts`에 모듈을 추가합니다. 저장소 위치가 다르면 경로를 변경합니다.

```kotlin
include(":oddmash-ui")
project(":oddmash-ui").projectDir = file("../oddmash-ui/packages/native-android/ui")
```

앱의 `build.gradle.kts`에 프로젝트 의존성을 추가합니다.

```kotlin
dependencies {
    implementation(project(":oddmash-ui"))
}
```

예제는 JDK 17, 컴파일 SDK 36, AGP 8.13.2, Kotlin 및 Compose 컴파일러 플러그인 2.2.21을 사용합니다. 앱의 빌드에서도 해당 플러그인을 사용할 수 있게 구성하고 Google Maven 저장소와 Maven Central을 포함합니다.

## 테마와 검증

[공통 DTCG JSON](../tokens)을 수정한 뒤 `pnpm run tokens`를 실행합니다. 색상, 기본 간격, 모서리 반경, 터치 영역을 각 플랫폼용으로 생성합니다. 각 UI 도구가 플랫폼의 터치 영역, 텍스트 크기 조절, 탐색 관례를 적용합니다. CI는 `pnpm run tokens:check`로 웹과 네이티브 생성물을 검사합니다.

CI에서 iOS 시뮬레이터용 라이브러리와 macOS 샘플을 빌드하고, Android APK와 호스트 테스트, Flutter 위젯과 웹 릴리스 빌드를 검증합니다. 실기기 VoiceOver·TalkBack 및 실제 서비스 통합은 별도로 검증해야 합니다. 현재 소스 패키지 사용을 지원하며, 독립 패키지 배포와 나머지 웹 컴포넌트 이식은 후속 범위입니다.
