# 모션 의미 토큰

[English](semantic-motion.md) · [日本語](semantic-motion.ja.md) · [简体中文](semantic-motion.zh-CN.md)

`@oddmash/ui/styles.css`의 생성 변수 또는 `@oddmash/ui/tokens`의 타입이 지정된 참조를 사용하세요. 라이트와 다크에서 시간 값은 같습니다. 기존 범용 시간·이징 변수도 계속 사용할 수 있습니다.

| 용도 | 시간 | 사용 방식 |
| --- | --- | --- |
| `instant` | 0 ms | 기능 상태를 즉시 반영합니다. |
| `press` | 120 ms | 누름 이징을 사용하고 최대 1 px 이동합니다. |
| `reveal` | 160 ms | 표시 이징을 사용하고 최대 5 px 이동합니다. |
| `exit` | 220 ms | 기능 상태가 끝난 뒤에도 안전하게 남길 수 있는 시각 요소에 사용합니다. |
| `reflow` | 240 ms | 배치 간 이동을 측정한 경우에 사용합니다. |

`prefers-reduced-motion: no-preference`에서 전환을 켜세요. 레이아웃이 필요 없는 움직임에는 transform과 opacity를 사용하세요. 방향을 바꿀 수 있는 전환은 현재 렌더링 위치에서 되돌아가도록 CSS 상태에 끝점을 연결하세요. 체크·열림 상태, 접근 가능한 이름, 포커스는 즉시 갱신하세요. 동작을 교체하거나 컴포넌트를 제거할 때 이전 애니메이션 작업을 취소하세요. 좌표 측정이 필요하면 레이아웃 단계에서 한 번 읽고 쓰기를 묶으세요.

섹션에 `data-om-motion="none"`을 지정하면 그 안의 공유 CSS 모션이 꺼집니다. 포털로 렌더링되는 Dialog는 실제 포털 컨테이너에도 지정하세요. 알림 만료 같은 기능상의 시간은 시각 전환 시간과 별개입니다.

```css
.editor {
  --om-semantic-motion-press-duration: var(--om-semantic-motion-instant-duration);
}
```

실제 DOM 조상에 값을 설정하고 두 테마에서 검증하세요. 가까운 범위에서 상속된 값을 재정의할 수 있습니다. 레이아웃 애니메이션을 도입하기 전 [기준선 측정](https://github.com/Oddmash/oddmash-ui/issues/186)으로 반복 동작을 비교하세요.

Toast는 범위가 지정된 기존 지속 시간 및 이징 재정의를 유지합니다. Toast에만 적용하려면 뷰포트나 상위 요소에 `--om-toast-reflow-duration`, `--om-toast-reflow-ease`, `--om-toast-exit-duration`, `--om-toast-exit-ease`를 설정하세요.

## Oddmash Fold

패키지 스타일시트를 불러온 뒤 Switch, ClipboardButton 또는 공통 상위 요소에 `data-om-motion="fold"`를 설정하세요. 스위치 손잡이는 누를 때 살짝 눌리고 선택 상태가 바뀌는 방향으로 움직입니다. 기본 ClipboardButton 레이블에는 실제 복사가 완료된 뒤에만 확인 표시가 나타납니다. 자식을 직접 렌더링한다면 아이콘도 직접 지정하세요. 모션 줄이기 설정이나 중첩된 `data-om-motion="none"` 영역에서는 상태를 그대로 표시하고 움직임을 생략합니다.

[모션 갤러리](https://oddmash.github.io/oddmash-ui/?lang=ko#/motion-gallery)에서 두 컨트롤을 써 보고 예제 코드를 복사할 수 있습니다. 0.12.0에는 Fold가 포함되어 있지 않습니다.
