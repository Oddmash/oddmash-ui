# 지원 범위 및 제한 사항

소스 알파는 여섯 컴포넌트를 공개합니다. API는 알파 중에 변경될 수 있습니다. npm 등록이 확인될 때까지 로컬에서 패킹한 tarball을 설치하세요. 설치 방법은 [빠른 시작(영문)](quickstart.md), 기존 앱에 연결하는 방법은 [조합 예제(영문)](composition.md)에 있습니다.

<!-- example -->

[바텀 시트](components/bottom-sheet.md), [적응형 대화상자](components/adaptive-dialog.md), [스와이프 동작](components/swipe-action.md), [당겨서 새로고침](components/pull-to-refresh.md), [동작 시트](components/action-sheet.md), [하단 탐색](components/bottom-navigation.md)의 속성과 구현 방법을 확인하세요.

끌기 대신 동작 버튼을 사용할 수 있습니다. 스와이프만으로 삭제를 실행하지 않으며, 새로고침과 시트 크기 조절 제스처는 각 손잡이에서 시작합니다. 비모달 시트, 복합 API, 중첩 스크롤 전환, 라우터 통합 및 기기별 개선은 아직 지원 범위에 포함되지 않습니다. 전역 CSS 초기화 없이 `--om-surface`, `--om-text`, `--om-focus`로 스타일을 지정할 수 있습니다.

## 검증 범위

Chromium, Firefox, WebKit 및 React 18.3.1과 19.3.1의 패키지 설치를 검증했습니다. Chromium 터치는 에뮬레이션이며, 실기기와 스크린 리더 증거는 [실기기 검증](device-verification.md)에 구분해 기록합니다. 전체 범위는 [알파 검증 기록(영문)](alpha-verification.md)을 참고하세요.
