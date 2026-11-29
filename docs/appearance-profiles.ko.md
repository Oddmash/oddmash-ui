# 범위별 컨트롤 밀도

[English](appearance-profiles.md) · [日本語](appearance-profiles.ja.md) · [简体中文](appearance-profiles.zh-CN.md)

색상 테마와 모서리 스타일에 관계없이 컨트롤 밀도를 선택할 수 있습니다. 별도 설정이 없으면 기본 밀도로 렌더링합니다.

| 화면 | 설정 | 최소 높이 |
| --- | --- | --- |
| 정밀 포인터용 작업 공간 | `compact` | 28 CSS px |
| 일반 프로젝트 화면 | `default` | 36 CSS px |
| 터치 중심 작업 목록 | `touch` | 44 CSS px |

```tsx
<section data-om-theme="dark" data-om-density="compact">
  <Button>Export</Button>
  <section data-om-density="default"><Button>Save settings</Button></section>
  <section data-om-density="touch"><Button>Review next task</Button></section>
</section>
```

중첩 영역에 `data-om-density="default"`를 지정하면 기본 크기로 돌아갑니다. 실제 DOM 범위 밖의 포털을 쓰는 경우 해당 컨테이너에 밀도와 테마를 설정하세요. 작은 버튼과 아이콘 전용 버튼은 해당 변형의 크기를 따릅니다. 색상이나 `--om-profile-control-height`를 재정의한 경우 실제 대상 크기와 라이트·다크·강제 색상에서의 포커스와 대비를 확인하세요.

표준 Button, Input, Select, Textarea, Tabs, Slider, Pagination, ToggleGroup의 크기에 상속된 `--om-profile-control-height` 값이 적용됩니다.
