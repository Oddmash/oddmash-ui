# Workspace appearance

Use the workspace appearance when the primary task is working through rows, notes, or schedules. It pairs quiet neutral surfaces with clearly actionable controls. It is opt-in so other consumers can adopt it without a surprise change in their current layouts.

```html
<html data-om-theme="light" data-om-appearance="workspace">
```

Load the usual `@oddmash/ui/styles.css`. Apply the attribute at the app root (or a whole preview boundary) so portaled UI inherits the appearance. Choose `light` or `dark` through the existing theme attribute. Use existing control sizes and density overrides, with larger targets on coarse pointers.

- Use one high-emphasis action per task area. Add icons to repeated or recognizable actions and always provide an accessible name for icon-only controls.
- Give surfaces an identifiable job. Use a single border per boundary and keep tables, routine status and agenda entries quiet. Use color for a meaningful difference and include text or shape.
- Preserve established control focus and input boundaries. Visually quiet is not visually ambiguous. Group controls without shrinking their touch targets.
- Prove a shared change on a real screen with populated, empty and error states. Compare light and dark at narrow and wide sizes. Keep product navigation, event colors and layout out of the package.

## 한국어

표·노트·일정을 다루는 앱에는 `data-om-appearance="workspace"`를 앱 루트에 적용합니다. 중립적인 표면과 명확한 컨트롤로 내용을 먼저 읽게 합니다. 영역마다 주 행동 하나를 강조하고, 아이콘 전용 버튼에는 접근 가능한 이름을 제공합니다. 테두리와 상태색은 의미가 있을 때만 사용하되, 입력 경계·키보드 포커스·터치 영역은 유지합니다. 입력·탭·팝업·피드백·표·문서 컨트롤에서 공용 기준을 사용합니다. 좁은 화면과 넓은 화면에서 라이트·다크 및 실제 데이터·빈 상태·오류를 검증합니다.

## 日本語

表・ノート・予定を扱うアプリのルートに `data-om-appearance="workspace"` を指定します。無彩色の画面と明確な操作部で内容を優先します。領域を区切る線は重ねず、状態色にはテキストや形を組み合わせます。アイコンだけの操作には名前を付け、フォーカスやタッチターゲットを維持します。入力・タブ・ポップアップ・フィードバック・表・文書の操作で共通の外観を使います。狭い画面と広い画面で、ライト・ダークと通常・空・エラー状態を確認します。

## 简体中文

在主要处理表格、笔记和日程的应用根元素上设置 `data-om-appearance="workspace"`。以中性色呈现内容，同时让操作清晰可见。每个区域突出一个主要操作，为纯图标控件提供可访问名称，并用文字或形状辅助表达状态。保留输入边界、键盘焦点和触摸目标。输入、选项卡、弹层、反馈、表格和文档控件统一使用此样式。在宽屏和窄屏验证亮暗主题及正常、空白和错误状态。

## Component details

The profile styles inputs, text areas, choice fields, tabs, popovers, dialogs, feedback, tables, document controls, and web overlays. Form boundaries, error and focus indicators, progress meaning, and disabled states remain intact. Pointer hover uses a steady surface rather than the showcase edge pulse. Use tabs for views of the same content scope, such as active and archived items. Use links for navigation between separate pages. The native renderer packages and their platform-specific motion are unchanged.

Text inputs, text areas, and select triggers share a quieter border and corner radius. Keep the boundary for editing fields, and use a compact trigger for filters whose settings do not need to be visible at all times. Hover and keyboard focus do not change field dimensions or hide errors.

텍스트 입력, 여러 줄 입력, 셀렉트에 같은 테두리와 모서리 기준을 적용합니다. 편집 필드에는 경계를 남기고, 늘 펼쳐 둘 필요가 없는 필터는 작은 버튼으로 열게 합니다. テキスト入力、テキストエリア、選択欄で枠線と角の丸みをそろえます。編集欄の枠は残し、常時表示しなくてよい絞り込みは小さなボタンから開きます。文本输入框、多行文本框和选择触发器使用一致的边框和圆角。编辑字段保留边界，无需始终显示的筛选条件可通过紧凑按钮打开。

For date-only filters that should not expose a calendar popup, use `DateSelect` with `mode="date"`. Its value is `YYYY-MM-DD`; the existing default remains second-precision date-time. Use `showClear={false}` when a form owns a shared reset for several fields.

여러 날짜 필터의 공통 초기화가 필요하면 `DateSelect`에서 `mode="date"`와 `showClear={false}`를 사용할 수 있습니다. 日付だけの条件には `mode="date"` を指定し、フォーム側の一括リセットを使う場合は `showClear={false}` を指定します。仅选择日期时使用 `mode="date"`，由表单统一重置时使用 `showClear={false}`。
