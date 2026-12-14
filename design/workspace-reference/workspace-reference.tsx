import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { DateSelect } from '../../src/date-select';
import { Alert, AlertDialog } from '../../src/alert';
import { Badge } from '../../src/badge';
import { Button } from '../../src/button';
import { Breadcrumbs } from '../../src/breadcrumbs';
import { EmptyState } from '../../src/empty-state';
import { Field } from '../../src/field';
import { FilePicker } from '../../src/file-picker';
import { Input } from '../../src/input';
import { Select } from '../../src/select';
import { Skeleton } from '../../src/skeleton';
import { useReservedSize } from '../../src/use-reserved-size';
import { Table } from '../../src/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../src/tabs';
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from '../../src/dialog';
import { Toast } from '../../src/toast';
import { ToastProvider, useToast } from '../../src/toast-provider';
import { ToggleGroup, ToggleGroupItem } from '../../src/toggle-group';
import '../../src/styles.scss';
import './workspace-reference.css';

const labels = {
  en: ['Applications', 'Search companies', 'All statuses', 'In progress', 'Applied', 'Closed', 'Company', 'Position', 'Status', 'Edit application', 'Save changes', 'Cancel', 'Changes saved.', 'No matching applications.', 'Baseline', 'Candidate', 'Dark theme', 'Back to applications', 'Application list', 'Role details'],
  ko: ['지원 현황', '회사 검색', '모든 상태', '진행 중', '지원 완료', '종료', '회사', '직책', '상태', '지원 내역 편집', '변경 저장', '취소', '변경을 저장했어요.', '검색 결과가 없어요.', '기존 배치', '새 시안', '다크 테마', '지원 현황으로', '지원 목록', '지원 정보'],
  ja: ['応募状況', '会社を検索', 'すべての状態', '進行中', '応募済み', '終了', '会社', '職種', '状態', '応募内容を編集', '変更を保存', 'キャンセル', '変更を保存しました。', '一致する応募はありません。', '現行の配置', '新しい案', 'ダークテーマ', '応募一覧に戻る', '応募一覧', '応募の詳細'],
  'zh-CN': ['申请概览', '搜索公司', '所有状态', '进行中', '已申请', '已结束', '公司', '职位', '状态', '编辑申请', '保存更改', '取消', '更改已保存。', '没有匹配的申请。', '现有布局', '新方案', '深色主题', '返回申请列表', '申请列表', '职位详情'],
} as const;

type Locale = keyof typeof labels;
type Status = 'progress' | 'applied' | 'closed';
type RecordItem = { id: string; company: string; role: string; status: Status; date?: string };
const initialRows: RecordItem[] = [
  { id: 'mono', company: 'Mono Studio', role: 'Frontend Engineer', status: 'progress' },
  { id: 'outline', company: 'Outline', role: 'Design Engineer', status: 'applied' },
  { id: 'tessera', company: 'Tessera', role: 'UI Engineer', status: 'closed' },
];
const statusIds: Status[] = ['progress', 'applied', 'closed'];

const listScenarios = ['ready', 'loading', 'refreshing', 'empty', 'unmatched', 'error'] as const;
type ListScenario = typeof listScenarios[number];

const listStateLabels = {
  en: { preview: 'List states', long: 'Long company name', state: 'Preview state', ready: 'List ready', loading: 'First load', refreshing: 'Refreshing', empty: 'No applications', unmatched: 'No results', error: 'Load failed', finish: 'Finish loading', loadingMessage: 'Loading applications…', refreshMessage: 'Refreshing applications…', emptyTitle: 'No applications yet', emptyDetail: 'Add an application to start tracking it.', showSample: 'Show sample list', noResults: 'Try another company name or clear the filters.', clear: 'Clear filters', errorTitle: 'Couldn’t load applications', errorDetail: 'Try loading the list again.', retry: 'Try again' },
  ko: { preview: '목록 상태 미리보기', long: '긴 회사명', state: '미리보기 상태', ready: '목록', loading: '첫 로딩', refreshing: '다시 불러오는 중', empty: '공고 없음', unmatched: '검색 결과 없음', error: '불러오기 실패', finish: '로딩 완료 보기', loadingMessage: '공고를 불러오는 중이에요.', refreshMessage: '목록을 업데이트하는 중이에요.', emptyTitle: '아직 등록한 공고가 없어요', emptyDetail: '공고를 추가하면 여기서 지원 현황을 볼 수 있어요.', showSample: '샘플 목록 보기', noResults: '다른 회사명으로 검색하거나 필터를 초기화해 보세요.', clear: '필터 초기화', errorTitle: '공고를 불러오지 못했어요', errorDetail: '목록을 다시 불러올 수 있어요.', retry: '다시 시도' },
  ja: { preview: '一覧の状態', long: '長い会社名', state: 'プレビューの状態', ready: '一覧', loading: '初回読み込み', refreshing: '更新中', empty: '応募なし', unmatched: '検索結果なし', error: '読み込みエラー', finish: '読み込みを完了', loadingMessage: '応募一覧を読み込んでいます。', refreshMessage: '応募一覧を更新しています。', emptyTitle: '登録した応募がありません', emptyDetail: '応募を追加すると、ここで状況を確認できます。', showSample: 'サンプル一覧を表示', noResults: '別の会社名で検索するか、絞り込みを解除してください。', clear: '絞り込みを解除', errorTitle: '応募一覧を読み込めませんでした', errorDetail: 'もう一度読み込めます。', retry: '再試行' },
  'zh-CN': { preview: '列表状态', long: '长公司名称', state: '预览状态', ready: '列表', loading: '首次加载', refreshing: '正在刷新', empty: '暂无申请', unmatched: '无搜索结果', error: '加载失败', finish: '完成加载', loadingMessage: '正在加载申请列表。', refreshMessage: '正在刷新申请列表。', emptyTitle: '还没有添加申请', emptyDetail: '添加申请后，可以在这里跟踪进度。', showSample: '查看示例列表', noResults: '试试其他公司名称，或清除筛选条件。', clear: '清除筛选', errorTitle: '无法加载申请列表', errorDetail: '可以重新加载列表。', retry: '重试' },
} as const;

const fileLabels = {
  en: { title: 'File selection', description: 'Comparison only. Files are not uploaded.', resume: 'Résumé PDF', logo: 'Company logo', pdfHint: 'Accepts one PDF up to 10 MiB.', logoHint: 'PNG, JPEG or WebP, up to 1 MiB.', pdfError: 'Choose a PDF up to 10 MiB.', logoError: 'Choose a PNG, JPEG, or WebP up to 1 MiB.', choose: 'Choose file', replace: 'Replace file', remove: 'Remove', empty: 'No file selected', sample: 'Try sample PNG', preview: 'Company logo preview', sampleError: 'Couldn’t open the sample PNG.' },
  ko: { title: '파일 선택', description: '선택 화면만 비교해요. 파일은 업로드되지 않아요.', resume: '이력서 PDF', logo: '회사 로고', pdfHint: '10 MiB 이하 PDF 한 개를 선택할 수 있어요.', logoHint: '1 MiB 이하 PNG·JPEG·WebP를 선택할 수 있어요.', pdfError: '10 MiB 이하의 PDF를 선택해 주세요.', logoError: '1 MiB 이하의 PNG·JPEG·WebP를 선택해 주세요.', choose: '파일 선택', replace: '파일 교체', remove: '제거', empty: '선택한 파일 없음', sample: '샘플 PNG 보기', preview: '회사 로고 미리보기', sampleError: '샘플 PNG를 열지 못했어요.' },
  ja: { title: 'ファイル選択', description: '選択画面のプレビューです。ファイルはアップロードされません。', resume: '履歴書のPDF', logo: '会社ロゴ', pdfHint: '10 MiB以下のPDFを1件選択できます。', logoHint: '1 MiB以下のPNG、JPEG、WebPを選択できます。', pdfError: '10 MiB以下のPDFを選択してください。', logoError: '1 MiB以下のPNG、JPEG、WebPを選択してください。', choose: 'ファイルを選択', replace: 'ファイルを変更', remove: '削除', empty: 'ファイルが選択されていません', sample: 'サンプルPNGを試す', preview: '会社ロゴのプレビュー', sampleError: 'サンプルPNGを開けませんでした。' },
  'zh-CN': { title: '选择文件', description: '仅预览选择界面，不会上传文件。', resume: '简历 PDF', logo: '公司标志', pdfHint: '可选择一个不超过 10 MiB 的 PDF。', logoHint: '可选择不超过 1 MiB 的 PNG、JPEG 或 WebP。', pdfError: '请选择不超过 10 MiB 的 PDF。', logoError: '请选择不超过 1 MiB 的 PNG、JPEG 或 WebP。', choose: '选择文件', replace: '更换文件', remove: '移除', empty: '未选择文件', sample: '试用示例 PNG', preview: '公司标志预览', sampleError: '无法打开示例 PNG。' },
} as const;

function FileSelectionReference({ locale }: { locale: Locale }) {
  const copy = fileLabels[locale];
  const [pdfError, setPdfError] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const [sampleError, setSampleError] = useState(false);
  const [imageSource, setImageSource] = useState<string | null>(null);
  const logoInput = useRef<HTMLInputElement>(null);
  const lastObjectUrl = useRef<string | null>(null);

  useEffect(() => () => {
    if (lastObjectUrl.current) URL.revokeObjectURL(lastObjectUrl.current);
  }, []);

  const changeLogo = (file: File | null) => {
    const invalid = !!file && (!/\.(png|jpe?g|webp)$/i.test(file.name) || file.size > 1024 ** 2);
    if (lastObjectUrl.current) URL.revokeObjectURL(lastObjectUrl.current);
    lastObjectUrl.current = file && !invalid ? URL.createObjectURL(file) : null;
    setImageSource(lastObjectUrl.current);
    setLogoError(invalid);
    setSampleError(false);
  };

  const loadSampleLogo = async () => {
    try {
      const response = await fetch(new URL('./sample-company-logo.png', import.meta.url));
      if (!response.ok) throw new Error('Sample file unavailable');
      const sample = new File([await response.blob()], 'sample-company-logo.png', { type: 'image/png' });
      const input = logoInput.current;
      if (!input) return;
      const transfer = new DataTransfer();
      transfer.items.add(sample);
      input.files = transfer.files;
      input.dispatchEvent(new Event('change', { bubbles: true }));
    } catch {
      setSampleError(true);
    }
  };

  const labels = { choose: copy.choose, replace: copy.replace, remove: copy.remove, empty: copy.empty };
  return <>
    <header className="work-heading"><h1>{copy.title}</h1><p>{copy.description}</p></header>
    <section className="file-selection-reference" aria-label={copy.title}>
      <Field variant="plain" legend={copy.resume} description={copy.pdfHint} reserveErrorSpace
        error={pdfError ? copy.pdfError : undefined}>
        {control => <FilePicker {...control} labels={labels} locale={locale} name="resume" accept=".pdf,application/pdf"
          onFileChange={file => setPdfError(!!file && (!/\.pdf$/i.test(file.name) || file.size > 10 * 1024 ** 2))} />}
      </Field>
      <Field variant="plain" legend={copy.logo} description={copy.logoHint} reserveErrorSpace
        error={logoError ? copy.logoError : sampleError ? copy.sampleError : undefined}>
        {control => <div className="file-selection-logo">
          <FilePicker {...control} ref={logoInput} labels={labels} locale={locale} name="logo"
            accept=".png,.jpg,.jpeg,.webp,image/png,image/jpeg,image/webp" onFileChange={changeLogo} />
          <div className="file-selection-preview">
            {imageSource && <img src={imageSource} alt={copy.preview} />}
            <Button variant="ghost" size="sm" onClick={() => void loadSampleLogo()}>{copy.sample}</Button>
          </div>
        </div>}
      </Field>
    </section>
  </>;
}

const dateLabels = {
  en: { title: 'Application date', year: 'Year', month: 'Month', day: 'Day', clear: 'Clear date' },
  ko: { title: '지원일', year: '연도', month: '월', day: '일', clear: '날짜 지우기' },
  ja: { title: '応募日', year: '年', month: '月', day: '日', clear: '日付を消去' },
  'zh-CN': { title: '申请日期', year: '年', month: '月', day: '日', clear: '清除日期' },
} as const;

const rangeLabels = {
  en: { title: 'Date filter', start: 'Start date', end: 'End date', apply: 'Apply filter', reset: 'Reset', error: 'End date cannot be before start date.', applied: 'Applied period' },
  ko: { title: '기간 필터', start: '시작일', end: '종료일', apply: '필터 적용', reset: '초기화', error: '종료일은 시작일보다 빠를 수 없어요.', applied: '적용한 기간' },
  ja: { title: '期間フィルター', start: '開始日', end: '終了日', apply: '適用', reset: 'リセット', error: '終了日は開始日より前にできません。', applied: '適用した期間' },
  'zh-CN': { title: '日期筛选', start: '开始日期', end: '结束日期', apply: '应用筛选', reset: '重置', error: '结束日期不能早于开始日期。', applied: '已应用的日期范围' },
} as const;

function DateFilterReference({ locale, candidate }: { locale: Locale; candidate: boolean }) {
  const copy = rangeLabels[locale];
  const [error, setError] = useState(false);
  const [applied, setApplied] = useState('');
  const endField = useRef<HTMLFieldSetElement>(null);
  const clearError = () => setError(false);
  const common = {
    labels: dateLabels[locale],
    mode: 'date',
    partControl: candidate ? 'select' : 'native',
    minYear: 2020,
    maxYear: 2035,
    showClear: false,
    required: true,
    onValueChange: clearError,
  } as const;
  return <>
    <header className="work-heading"><h1>{copy.title}</h1></header>
    <section className="work-section edit-section" aria-label={copy.title}>
      <form onSubmit={event => {
        event.preventDefault();
        const values = new FormData(event.currentTarget);
        const start = String(values.get('from') ?? '');
        const end = String(values.get('to') ?? '');
        if (end < start) {
          setError(true);
          endField.current?.querySelector<HTMLElement>('button[role="combobox"], select')?.focus();
          return;
        }
        clearError();
        setApplied(start + ' – ' + end);
      }} onReset={() => { clearError(); setApplied(''); }}>
        <DateSelect {...common} name="from" label={copy.start} />
        <DateSelect {...common} name="to" label={copy.end} ref={endField}
          aria-invalid={error || undefined} aria-describedby={error ? 'date-filter-error' : undefined} />
        {error && <p className="om-date-select-error" id="date-filter-error" role="alert">{copy.error}</p>}
        <div className="om-form-actions">
          <Button type="submit">{copy.apply}</Button>
          <Button type="reset" variant="ghost">{copy.reset}</Button>
        </div>
      </form>
      <p className="notice" role="status">{applied && <>{copy.applied} <span dir="ltr">{applied}</span></>}</p>
    </section>
  </>;
}

const feedbackLabels = {
  en: { title: 'Workspace settings', general: 'General', activity: 'Activity', name: 'Workspace name', save: 'Save', reset: 'Reset settings', question: 'Reset settings?', detail: 'The workspace name will return to its default.', cancel: 'Cancel', saved: 'Settings saved', restored: 'Defaults restored', none: 'No changes yet', close: 'Dismiss notification' },
  ko: { title: '작업공간 설정', general: '일반', activity: '변경 내역', name: '작업공간 이름', save: '저장', reset: '설정 초기화', question: '설정을 초기화할까요?', detail: '작업공간 이름이 기본값으로 돌아가요.', cancel: '취소', saved: '설정을 저장했어요.', restored: '기본 설정으로 돌아갔어요.', none: '아직 변경 내역이 없어요.', close: '알림 닫기' },
  ja: { title: 'ワークスペース設定', general: '一般', activity: '変更履歴', name: 'ワークスペース名', save: '保存', reset: '設定をリセット', question: '設定をリセットしますか？', detail: 'ワークスペース名が初期値に戻ります。', cancel: 'キャンセル', saved: '設定を保存しました。', restored: '初期設定に戻しました。', none: '変更履歴はありません。', close: '通知を閉じる' },
  'zh-CN': { title: '工作区设置', general: '常规', activity: '变更记录', name: '工作区名称', save: '保存', reset: '重置设置', question: '要重置设置吗？', detail: '工作区名称将恢复为默认值。', cancel: '取消', saved: '设置已保存。', restored: '已恢复默认设置。', none: '暂无变更记录。', close: '关闭通知' },
} as const;

const confirmationLabels = {
  en: { saved: 'Saved', restored: 'Reset' },
  ko: { saved: '저장했어요', restored: '초기화했어요' },
  ja: { saved: '保存しました', restored: 'リセットしました' },
  'zh-CN': { saved: '已保存', restored: '已重置' },
} as const;

const errorLabels = {
  en: { trigger: 'Sync error example', title: 'Couldn’t sync settings', detail: 'Check your connection, then try syncing the workspace settings again.' },
  ko: { trigger: '동기화 오류 예시', title: '설정을 동기화하지 못했어요', detail: '인터넷 연결을 확인한 뒤 작업공간 설정을 다시 동기화해 주세요.' },
  ja: { trigger: '同期エラーの例', title: '設定を同期できませんでした', detail: 'インターネット接続を確認して、ワークスペース設定をもう一度同期してください。' },
  'zh-CN': { trigger: '同步错误示例', title: '无法同步设置', detail: '请检查网络连接，然后重新同步工作区设置。' },
} as const;

const deleteLabels = {
  en: { trigger: 'Delete sample', title: 'Delete the sample application?', description: 'This removes the example application and its notes. You can’t undo this action.', confirm: 'Delete sample', done: 'Sample application deleted.' },
  ko: { trigger: '샘플 공고 삭제', title: '샘플 공고를 삭제할까요?', description: '샘플 공고와 면접 메모가 함께 삭제돼요. 삭제한 내용은 되돌릴 수 없어요.', confirm: '삭제', done: '샘플 공고를 삭제했어요.' },
  ja: { trigger: 'サンプル応募を削除', title: 'サンプル応募を削除しますか？', description: 'サンプル応募と面接メモが削除されます。この操作は元に戻せません。', confirm: '削除', done: 'サンプル応募を削除しました。' },
  'zh-CN': { trigger: '删除示例申请', title: '要删除示例申请吗？', description: '示例申请和面试笔记会一起删除。此操作无法撤销。', confirm: '删除', done: '示例申请已删除。' },
} as const;

const toastModeLabels = {
  en: { label: 'Notification display', single: 'Single', stack: 'Stack', preview: 'Show 3 notifications' },
  ko: { label: '알림 표시', single: '한 개씩', stack: '쌓기', preview: '알림 3개 보기' },
  ja: { label: '通知の表示', single: '1件ずつ', stack: 'スタック', preview: '通知を3件表示' },
  'zh-CN': { label: '通知显示', single: '逐条显示', stack: '堆叠', preview: '显示三条通知' },
} as const;
const confirmationDuration = 6000;

type FeedbackKind = keyof (typeof confirmationLabels)['en'];
type FeedbackNotification = FeedbackKind | 'error';
const defaultWorkspaceName = 'Studio';

function FeedbackReference({ locale, candidate }: { locale: Locale; candidate: boolean }) {
  const copy = feedbackLabels[locale];
  const modes = toastModeLabels[locale];
  const { showToast, dismissToast } = useToast();
  const stackIds = useRef(new Set<string>());
  const sampleStackIds = useRef(new Set<string>());
  const [toastMode, setToastMode] = useState<'single' | 'stack'>('stack');
  const [toastRevision, setToastRevision] = useState(0);
  const [toastHovered, setToastHovered] = useState(false);
  const [toastFocused, setToastFocused] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteResult, setDeleteResult] = useState(false);
  const [name, setName] = useState(defaultWorkspaceName);
  const [activity, setActivity] = useState<FeedbackKind | null>(null);
  const [notification, setNotification] = useState<FeedbackNotification | null>(null);
  const [pendingNotification, setPendingNotification] = useState<FeedbackNotification | null>(null);
  const [toastOpen, setToastOpen] = useState(false);
  const saveButton = useRef<HTMLButtonElement>(null);
  const activityTab = useRef<HTMLButtonElement>(null);
  const errorButton = useRef<HTMLButtonElement>(null);
  const deleteButton = useRef<HTMLButtonElement>(null);
  const toastRegion = useRef<HTMLDivElement>(null);
  const error = errorLabels[locale];
  const deletion = deleteLabels[locale];

  useEffect(() => {
    if (!pendingNotification) return;
    const closingToast = toastRegion.current?.querySelector('.om-toast[data-state="closing"]');
    let active = true;
    void Promise.allSettled(closingToast?.getAnimations().map(animation => animation.finished) ?? []).then(() => {
      if (!active) return;
      setNotification(pendingNotification);
      setToastRevision(0);
      setPendingNotification(null);
      setToastOpen(true);
    });
    return () => { active = false; };
  }, [pendingNotification]);

  useEffect(() => {
    if (!toastOpen || pendingNotification || notification === 'error' || toastHovered || toastFocused) return;
    const timer = window.setTimeout(() => setToastOpen(false), confirmationDuration);
    return () => window.clearTimeout(timer);
  }, [notification, pendingNotification, toastFocused, toastHovered, toastOpen, toastRevision]);

  const dismissStack = (ids: Set<string>) => {
    ids.forEach(dismissToast);
    ids.clear();
  };

  const changeToastMode = (value: string) => {
    if ((value !== 'single' && value !== 'stack') || value === toastMode) return;
    dismissStack(stackIds.current);
    dismissStack(sampleStackIds.current);
    setPendingNotification(null);
    setToastOpen(false);
    setToastHovered(false);
    setToastFocused(false);
    setToastMode(value);
  };

  const showStackNotification = (kind: FeedbackNotification, duration: number | null, trigger?: HTMLElement) => {
    const id = showToast({
      dedupeKey: trigger ? `preview-${kind}` : undefined,
      title: kind === 'error' ? error.title : confirmationLabels[locale][kind],
      description: kind === 'error' ? error.detail : undefined,
      tone: kind === 'error' ? 'error' : 'success',
      duration,
      showProgress: false,
      dismissLabel: copy.close,
      restoreFocusTo: trigger,
    });
    (trigger ? sampleStackIds.current : stackIds.current).add(id);
  };

  const showNotification = (kind: FeedbackNotification) => {
    if (toastMode === 'stack') {
      dismissStack(sampleStackIds.current);
      showStackNotification(kind, kind === 'error' ? null : confirmationDuration);
      return;
    }
    if (toastOpen && notification === kind) {
      setToastRevision(previous => previous + 1);
      return;
    }
    if (toastOpen || pendingNotification || toastRegion.current?.dataset.state === 'closing') {
      setPendingNotification(kind);
      setToastOpen(false);
      return;
    }
    setNotification(kind);
    setToastRevision(0);
    setToastOpen(true);
  };

  const feedback = (kind: FeedbackKind) => {
    setActivity(kind);
    showNotification(kind);
  };
  return <>
    <header className="work-heading feedback-heading">
      <h1>{copy.title}</h1>
      <div className="feedback-preview-controls">
        <ToggleGroup type="single" value={toastMode} onValueChange={changeToastMode} aria-label={modes.label}>
          <ToggleGroupItem value="single">{modes.single}</ToggleGroupItem>
          <ToggleGroupItem value="stack">{modes.stack}</ToggleGroupItem>
        </ToggleGroup>
        {toastMode === 'stack' && <Button variant="secondary" onClick={event => {
          dismissStack(stackIds.current);
          showStackNotification('saved', null, event.currentTarget);
          showStackNotification('restored', null, event.currentTarget);
          showStackNotification('error', null, event.currentTarget);
        }}>{modes.preview}</Button>}
      </div>
    </header>
    <Tabs defaultValue="general">
      <TabsList aria-label={copy.title}>
        <TabsTrigger value="general">{copy.general}</TabsTrigger>
        <TabsTrigger value="activity" ref={activityTab}>{copy.activity}</TabsTrigger>
      </TabsList>
      <TabsContent value="general" className="feedback-panel" tabIndex={-1}>
        <form onSubmit={event => {
          event.preventDefault();
          feedback('saved');
        }}>
          <div className="om-field-stack">
            <label htmlFor="workspace-name">{copy.name}</label>
            <Input id="workspace-name" required value={name} onChange={event => setName(event.target.value)} />
          </div>
          <div className="om-form-actions">
            <Button type="submit" ref={saveButton}>{copy.save}</Button>
            <Dialog>
              <DialogTrigger asChild><Button variant="ghost">{copy.reset}</Button></DialogTrigger>
              <DialogContent data-candidate={candidate ? '' : undefined}>
                <DialogTitle>{copy.question}</DialogTitle>
                <DialogDescription>{copy.detail}</DialogDescription>
                <div className="om-dialog-actions">
                  <DialogClose asChild><Button variant="secondary">{copy.cancel}</Button></DialogClose>
                  <DialogClose asChild><Button onClick={() => {
                    setName(defaultWorkspaceName);
                    feedback('restored');
                  }}>{copy.reset}</Button></DialogClose>
                </div>
              </DialogContent>
            </Dialog>
            <Button variant="ghost" ref={deleteButton} onClick={() => {
              setDeleteResult(false);
              setDeleteOpen(true);
            }}>{deletion.trigger}</Button>
            <Button variant="ghost" ref={errorButton} onClick={() => showNotification('error')}>{error.trigger}</Button>
          </div>
        </form>
        <AlertDialog open={deleteOpen} title={deletion.title} cancelLabel={copy.cancel}
          confirmLabel={deletion.confirm} confirmTone="danger" onCloseAutoFocus={event => {
            if (deleteButton.current) {
              event.preventDefault();
              deleteButton.current.focus();
            }
          }} onCancel={() => setDeleteOpen(false)} onConfirm={() => {
            setDeleteOpen(false);
            setDeleteResult(true);
          }}>
          {deletion.description}
        </AlertDialog>
        <p className="notice" role="status">{deleteResult ? deletion.done : null}</p>
      </TabsContent>
      <TabsContent value="activity" className="feedback-panel">
        <p className="feedback-panel-copy">{activity ? copy[activity] : copy.none}</p>
      </TabsContent>
    </Tabs>
    <Toast ref={toastRegion} open={toastOpen} refreshRevision={toastRevision}
      onPointerEnter={event => { if (event.pointerType === 'mouse') setToastHovered(true); }}
      onPointerLeave={() => setToastHovered(false)}
      onFocusCapture={() => setToastFocused(true)}
      onBlurCapture={event => setToastFocused(event.currentTarget.contains(event.relatedTarget))} tone={notification === 'error' ? 'error' : 'success'}
      title={notification === 'error' ? error.title : notification ? confirmationLabels[locale][notification] : ''}
      dismissLabel={copy.close} onDismiss={() => {
        if (document.activeElement?.closest('.om-toast')) {
          ((notification === 'error' ? errorButton.current : saveButton.current) ?? activityTab.current)?.focus();
        }
        setToastHovered(false);
        setToastFocused(false);
        setToastOpen(false);
      }}>
      {notification === 'error' ? error.detail : null}
    </Toast>
  </>;
}

const getOpenApplication = () => new URLSearchParams(window.location.search).get('application');
const linkToApplication = (id: string | null) => {
  const query = new URLSearchParams(window.location.search);
  if (id) query.set('application', id);
  else query.delete('application');
  const search = query.toString();
  return window.location.pathname + (search ? '?' + search : '') + window.location.hash;
};

function StatusBadge({ status, label }: { status: Status; label: string }) {
  return <Badge className="work-status" data-status={status} tone={status === 'progress' ? 'accent' : 'neutral'}><span>{label}</span></Badge>;
}

function SearchGlyph() {
  return <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
    <circle cx="7" cy="7" r="4" />
    <path d="m10 10 3 3" />
  </svg>;
}

function WorkspaceReference() {
  const [locale, setLocale] = useState<Locale>(() => {
    const requested = new URLSearchParams(window.location.search).get('lang');
    return requested && Object.hasOwn(labels, requested) ? requested as Locale : 'en';
  });
  const example = new URLSearchParams(window.location.search).get('example');
  const dateFilterExample = example === 'date-filter';
  const feedbackExample = example === 'feedback';
  const listExample = example === 'list-states';
  const fileExample = example === 'file-selection';
  const [longCompany, setLongCompany] = useState(false);
  const [listScenario, setListScenario] = useState<ListScenario>(listExample ? 'loading' : 'ready');
  const retryTimer = useRef<number | null>(null);
  const results = useRef<HTMLDivElement>(null);
  const searchField = useRef<HTMLInputElement>(null);
  const listCopy = listStateLabels[locale];
  const [dark, setDark] = useState(false);
  const [candidate, setCandidate] = useState(true);
  const [rows, setRows] = useState(initialRows);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [editor, setEditor] = useState<RecordItem | null>(() => initialRows.find(row => row.id === getOpenApplication()) ?? null);
  const editingId = editor?.id;
  const [announcement, setAnnouncement] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const returnId = useRef('');
  const [title, search, all, progress, applied, closed, company, position, status, edit, save, cancel, saved, empty, baseline, proposed, darkTheme, back, listLabel, details] = labels[locale];
  const statusText = { progress, applied, closed };
  const options = statusIds.map(value => ({ value, label: statusText[value] }));
  const listRows = listExample && longCompany ? rows.map((row, index) => index === 0
    ? { ...row, company: `${row.company} · International Design Systems and Product Engineering Group` }
    : row) : rows;
  const visibleRows = listRows.filter(row => row.company.toLocaleLowerCase(locale).includes(query.trim().toLocaleLowerCase(locale))
    && (filter === 'all' || row.status === filter));

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dataset.omTheme = dark ? 'dark' : 'light';
  }, [locale, dark]);

  useEffect(() => {
    const restoreLocation = () => {
      setAnnouncement('');
      setEditor(rows.find(row => row.id === getOpenApplication()) ?? null);
    };
    window.addEventListener('popstate', restoreLocation);
    return () => window.removeEventListener('popstate', restoreLocation);
  }, [rows]);

  useEffect(() => () => {
    if (retryTimer.current !== null) window.clearTimeout(retryTimer.current);
  }, []);

  const selectListScenario = (value: string) => {
    const scenario = listScenarios.find(item => item === value);
    if (!scenario) return;
    if (retryTimer.current !== null) {
      window.clearTimeout(retryTimer.current);
      retryTimer.current = null;
    }
    setListScenario(scenario);
    setQuery(scenario === 'unmatched' ? 'Atlas' : '');
    setFilter('all');
  };

  const retryList = () => {
    results.current?.focus();
    selectListScenario('loading');
    retryTimer.current = window.setTimeout(() => {
      retryTimer.current = null;
      setListScenario('ready');
    }, 650);
  };

  const listIsLoading = listScenario === 'loading';
  const listIsRefreshing = listScenario === 'refreshing';
  const listIsEmpty = listScenario === 'empty';
  const listHasError = listScenario === 'error';
  const listHasRows = !listIsEmpty && !listHasError && !listIsLoading && visibleRows.length > 0;
  const tableReserve = useReservedSize<HTMLTableElement>({
    pending: listIsLoading || listIsEmpty || listHasError || visibleRows.length === 0,
    layoutKey: `${locale}:${candidate}:${longCompany}`,
  });
  const showEmptyState = !listHasError && !listIsLoading && !listHasRows;

  const openApplication = (row: RecordItem) => {
    window.history.pushState(null, '', linkToApplication(row.id));
    returnId.current = row.id;
    setAnnouncement('');
    setEditor(row);
  };
  const closeApplication = () => {
    window.history.pushState(null, '', linkToApplication(null));
    setEditor(null);
  };

  useEffect(() => {
    if (editingId) {
      returnId.current = editingId;
      heading.current?.focus();
    }
    else if (returnId.current) {
      const rowButton = document.getElementById(returnId.current);
      (rowButton ?? heading.current)?.focus();
      returnId.current = '';
    }
  }, [editingId]);

  return <>
    <header className="studio-bar" data-candidate={candidate ? '' : undefined}>
      <span className="studio-mark">Oddmash UI <span>Design reference</span></span>
      <div className="studio-controls">
        <a className="studio-example" href={dateFilterExample ? '?lang=' + locale : '?example=date-filter&lang=' + locale}>
          {dateFilterExample ? title : rangeLabels[locale].title}
        </a>
        <a className="studio-example" href={feedbackExample ? '?lang=' + locale : '?example=feedback&lang=' + locale}>
          {feedbackExample ? title : feedbackLabels[locale].title}
        </a>
        {!fileExample && <a className="studio-example" href={'?example=file-selection&lang=' + locale}>
          {fileLabels[locale].title}
        </a>}
        {!listExample && <a className="studio-example" href={'?example=list-states&lang=' + locale}>
          {listCopy.preview}
        </a>}
        <Select aria-label="Language / 언어 / 言語 / 语言" value={locale} onValueChange={value => setLocale(value as Locale)}
          options={[{ value: 'en', label: 'English' }, { value: 'ko', label: '한국어' },
            { value: 'ja', label: '日本語' }, { value: 'zh-CN', label: '简体中文' }]} />
        <Button variant="ghost" size="sm" aria-pressed={dark} onClick={() => setDark(!dark)}>{darkTheme}</Button>
        <div className="studio-segment">
          <Button size="sm" variant="ghost" aria-pressed={!candidate} onClick={() => setCandidate(false)}>{baseline}</Button>
          <Button size="sm" variant="ghost" aria-pressed={candidate} onClick={() => setCandidate(true)}>{proposed}</Button>
        </div>
      </div>
    </header>
    <main className="workspace" data-candidate={candidate ? '' : undefined}>
      {fileExample ? <FileSelectionReference locale={locale} /> : feedbackExample ? <ToastProvider maxVisible={3} stackLayout="list" overflow="replace-oldest"><FeedbackReference locale={locale} candidate={candidate} /></ToastProvider> : dateFilterExample ? <DateFilterReference locale={locale} candidate={candidate} /> : !editor ? <>
        <header className="work-heading"><h1 tabIndex={-1} ref={heading}>{title}</h1></header>
        {listExample && <div className="list-preview-controls">
          <Select aria-label={listCopy.state} value={listScenario}
            onValueChange={selectListScenario} options={listScenarios.map(value => ({ value, label: listCopy[value] }))} />
          <Button variant="secondary" aria-disabled={!listIsLoading && !listIsRefreshing} onClick={() => {
            if (listIsLoading || listIsRefreshing) selectListScenario('ready');
          }}>
            {listCopy.finish}
          </Button>
          <Button variant="ghost" aria-pressed={longCompany}
            disabled={listIsLoading || !listHasRows} onClick={() => setLongCompany(previous => !previous)}>
            {listCopy.long}
          </Button>
        </div>}
        <section className="work-section" aria-label={listLabel}>
          <div className="toolbar">
            <div className="toolbar-search">
              <Input ref={searchField} type="search" aria-label={search} placeholder={search} value={query}
                leadingIcon={candidate ? <SearchGlyph /> : null} onChange={event => {
                  if (listScenario === 'unmatched') setListScenario('ready');
                  setQuery(event.target.value);
                }} />
            </div>
            <Select className="status-filter" aria-label={status} placeholder={all} value={filter} onValueChange={value => {
              if (listScenario === 'unmatched') setListScenario('ready');
              setFilter(value);
            }} options={[{ value: 'all', label: all }, ...options]} />
          </div>
          <p className="list-request-status" role="status">
            {listIsLoading ? listCopy.loadingMessage : listIsRefreshing ? listCopy.refreshMessage : ''}
          </p>
          <div className="work-list-results" ref={results} role="group" tabIndex={-1} aria-label={listLabel}
            aria-busy={listIsLoading || listIsRefreshing}
            style={listIsLoading ? { minBlockSize: tableReserve.minBlockSize } : undefined}>
            <Table className="work-list-table" ref={tableReserve.ref}>
              <colgroup><col className="work-list-company" /><col /></colgroup>
              <thead><tr><th scope="col">{company}</th><th scope="col">{status}</th></tr></thead>
              <tbody aria-hidden={listIsLoading || undefined}>
                {listIsLoading ? initialRows.map(row => <tr key={row.id} className="work-skeleton-row">
                  <th scope="row">
                    <div className="work-row-copy">
                      <span className="work-skeleton-primary"><Skeleton /></span>
                      <span className="row-secondary work-skeleton-secondary"><Skeleton /></span>
                    </div>
                  </th>
                  <td><Skeleton className="work-skeleton-status" /></td>
                </tr>) : listHasRows && visibleRows.map(row => <tr key={row.id}>
                  <th scope="row">
                    <div className="work-row-copy">
                      {candidate
                        ? <a id={row.id} className="row-action" data-om-row-link="" href={linkToApplication(row.id)} onClick={event => {
                          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                          event.preventDefault();
                          openApplication(rows.find(item => item.id === row.id) ?? row);
                        }}>{row.company}</a>
                        : <Button id={row.id} className="row-action" variant="ghost" size="sm" onClick={() => openApplication(rows.find(item => item.id === row.id) ?? row)}>{row.company}</Button>}
                      <span className="row-secondary">{row.role}</span>
                    </div>
                  </th>
                  <td><StatusBadge status={row.status} label={statusText[row.status]} /></td>
                </tr>)}
              </tbody>
            </Table>
            {showEmptyState && <EmptyState className="list-message">
              <div role="status">
                <h2>{listIsEmpty ? listCopy.emptyTitle : empty}</h2>
                <p>{listIsEmpty ? listCopy.emptyDetail : listCopy.noResults}</p>
              </div>
              <Button size="sm" variant="secondary" onClick={() => {
                selectListScenario('ready');
                searchField.current?.focus();
              }}>
                {listIsEmpty ? listCopy.showSample : listCopy.clear}
              </Button>
            </EmptyState>}
            {listHasError && <Alert className="list-message list-failure" tone="danger">
              <div role="alert"><h2>{listCopy.errorTitle}</h2><p>{listCopy.errorDetail}</p></div>
              <Button size="sm" variant="secondary" onClick={retryList}>{listCopy.retry}</Button>
            </Alert>}
          </div>
        </section>
      </> : <>
        {candidate ? <Breadcrumbs aria-label={listLabel} className="editor-path">
          <li><a href={linkToApplication(null)} onClick={event => {
            if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            closeApplication();
          }}>
            <svg className="back-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M13 8H3m4-4-4 4 4 4" />
            </svg>{title}
          </a></li>
        </Breadcrumbs> : <Button size="sm" variant="ghost" className="back" onClick={closeApplication}>← {back}</Button>}
        <header className="work-heading">
          <h1 ref={heading} tabIndex={-1}>{editor.company}</h1>
          <p>{editor.role}</p>
        </header>
        <section className="work-section edit-section" aria-labelledby="edit-title">
          <h2 id="edit-title">{details}</h2>
          <form aria-label={edit} onSubmit={event => {
            event.preventDefault();
            setRows(rows.map(row => row.id === editor.id ? editor : row));
            closeApplication();
            setAnnouncement(saved);
          }}>
            <div className={candidate ? "field om-field-stack" : "field"}><label htmlFor="edit-company">{company}</label>
              <Input id="edit-company" required value={editor.company} onChange={event => setEditor({ ...editor, company: event.target.value })} /></div>
            <div className={candidate ? "field om-field-stack" : "field"}><label htmlFor="edit-position">{position}</label>
              <Input id="edit-position" value={editor.role} onChange={event => setEditor({ ...editor, role: event.target.value })} /></div>
            <div className={candidate ? "field om-field-stack" : "field"}><span id="edit-status" data-om-field-label="">{status}</span>
              <Select aria-labelledby="edit-status" value={editor.status} onValueChange={value => setEditor({ ...editor, status: value as Status })} options={options}
                renderOption={candidate ? ({ value, label }) => <StatusBadge status={value as Status} label={label} /> : undefined} /></div>
            {candidate && <DateSelect label={dateLabels[locale].title} labels={dateLabels[locale]} mode="date" partControl="select"
              minYear={2020} maxYear={2035} value={editor.date ?? ''} onValueChange={date => setEditor({ ...editor, date })} />}
            <div className={candidate ? "om-form-actions" : "form-actions"}><Button type="submit">{save}</Button><Button variant="ghost" onClick={closeApplication}>{cancel}</Button></div>
          </form>
        </section>
      </>}
      {!dateFilterExample && !feedbackExample && <p className="notice" role="status">{announcement}</p>}
    </main>
  </>;
}

createRoot(document.getElementById('root')!).render(<WorkspaceReference />);
