import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Badge } from '../../src/badge';
import { Button } from '../../src/button';
import { Input } from '../../src/input';
import { Select } from '../../src/select';
import { Table } from '../../src/table';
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
type RecordItem = { id: string; company: string; role: string; status: Status };
const initialRows: RecordItem[] = [
  { id: 'mono', company: 'Mono Studio', role: 'Frontend Engineer', status: 'progress' },
  { id: 'outline', company: 'Outline', role: 'Design Engineer', status: 'applied' },
  { id: 'tessera', company: 'Tessera', role: 'UI Engineer', status: 'closed' },
];
const statusIds: Status[] = ['progress', 'applied', 'closed'];

function SearchGlyph() {
  return <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
    <circle cx="7" cy="7" r="4" />
    <path d="m10 10 3 3" />
  </svg>;
}

function WorkspaceReference() {
  const [locale, setLocale] = useState<Locale>('en');
  const [dark, setDark] = useState(false);
  const [candidate, setCandidate] = useState(true);
  const [rows, setRows] = useState(initialRows);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [editor, setEditor] = useState<RecordItem | null>(null);
  const editingId = editor?.id;
  const [announcement, setAnnouncement] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const returnId = useRef('');
  const [title, search, all, progress, applied, closed, company, position, status, edit, save, cancel, saved, empty, baseline, proposed, darkTheme, back, listLabel, details] = labels[locale];
  const statusText = { progress, applied, closed };
  const options = statusIds.map(value => ({ value, label: statusText[value] }));
  const visibleRows = rows.filter(row => row.company.toLocaleLowerCase(locale).includes(query.trim().toLocaleLowerCase(locale))
    && (filter === 'all' || row.status === filter));

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dataset.omTheme = dark ? 'dark' : 'light';
  }, [locale, dark]);

  useEffect(() => {
    if (editingId) heading.current?.focus();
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
      {!editor ? <>
        <header className="work-heading"><h1 tabIndex={-1} ref={heading}>{title}</h1></header>
        <section className="work-section" aria-label={listLabel}>
          <div className="toolbar">
            <div className="toolbar-search">
              <Input type="search" aria-label={search} placeholder={search} value={query}
                leadingIcon={candidate ? <SearchGlyph /> : null} onChange={event => setQuery(event.target.value)} />
            </div>
            <Select aria-label={status} value={filter} onValueChange={setFilter} options={[{ value: 'all', label: all }, ...options]} />
          </div>
          {visibleRows.length > 0 ? <Table>
            <thead><tr><th scope="col">{company}</th><th scope="col">{status}</th></tr></thead>
            <tbody>{visibleRows.map(row => <tr key={row.id}>
              <th scope="row"><Button id={row.id} className="row-action" variant="ghost" size="sm" onClick={() => {
                returnId.current = row.id;
                setAnnouncement('');
                setEditor(row);
              }}>{row.company}</Button><span className="row-secondary">{row.role}</span></th>
              <td><Badge className="work-status" data-status={row.status} tone={row.status === 'progress' ? 'accent' : 'neutral'}><span>{statusText[row.status]}</span></Badge></td>
            </tr>)}</tbody>
          </Table> : <p className="empty-state" role="status">{empty}</p>}
        </section>
      </> : <>
        <Button size="sm" variant="ghost" className="back" onClick={() => setEditor(null)}>
          {candidate ? <svg className="back-icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M13 8H3m4-4-4 4 4 4" />
          </svg> : '←'}<span>{back}</span>
        </Button>
        <header className="work-heading">
          <h1 ref={heading} tabIndex={-1}>{editor.company}</h1>
          <p>{editor.role}</p>
        </header>
        <section className="work-section edit-section" aria-labelledby="edit-title">
          <h2 id="edit-title">{details}</h2>
          <form aria-label={edit} onSubmit={event => {
            event.preventDefault();
            setRows(rows.map(row => row.id === editor.id ? editor : row));
            setEditor(null);
            setAnnouncement(saved);
          }}>
            <div className="field"><label htmlFor="edit-company">{company}</label>
              <Input id="edit-company" required value={editor.company} onChange={event => setEditor({ ...editor, company: event.target.value })} /></div>
            <div className="field"><label htmlFor="edit-position">{position}</label>
              <Input id="edit-position" value={editor.role} onChange={event => setEditor({ ...editor, role: event.target.value })} /></div>
            <div className="field"><span id="edit-status">{status}</span>
              <Select aria-labelledby="edit-status" value={editor.status} onValueChange={value => setEditor({ ...editor, status: value as Status })} options={options} /></div>
            <div className="form-actions"><Button type="submit">{save}</Button><Button size="sm" variant="ghost" onClick={() => setEditor(null)}>{cancel}</Button></div>
          </form>
        </section>
      </>}
      <p className="notice" role="status">{announcement}</p>
    </main>
  </>;
}

createRoot(document.getElementById('root')!).render(<WorkspaceReference />);
