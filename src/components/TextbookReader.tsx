import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  Check,
  Copy,
  Download,
  FileText,
  Presentation,
  Printer,
  Search,
  X,
} from 'lucide-react';
import type {
  ContextDrawerTarget,
  CorpusRecord,
  KnowledgeCard,
  NotesCorpusRecord,
  PptCorpusRecord,
  Problem,
  UserAnnotationState,
} from '../types';
import { HighlightedText } from './VerbatimLocatorBar';
import { isCircuitOrFigureBlock } from './CircuitBlockView';
import { RichInline } from './RichExamContent';
import { PPT_PDF_MAP } from './ContextDrawer';
import { EmptyState, ScrollStrip, SkeletonCards } from './UiPrimitives';
import { expandSearchQuery, pickHighlightTerm, scoreSmartText } from '../utils/smartSearch';

type PdfOpenTarget = Extract<ContextDrawerTarget, { kind: 'pdf' }>;

interface Props {
  corpus: CorpusRecord[] | null;
  loading: boolean;
  error: string | null;
  pptCorpus: PptCorpusRecord[] | null;
  pptLoading: boolean;
  pptError: string | null;
  notesCorpus: NotesCorpusRecord[] | null;
  notesLoading: boolean;
  notesError: string | null;
  cards: KnowledgeCard[];
  problems: Problem[];
  userState: UserAnnotationState;
  initialQuery?: string;
  initialSubTab?: 'search' | 'ppt' | 'notesPdf' | 'notes';
  initialDocFilter?: string;
  focusSearchNonce?: number;
  onRetryLoad: () => void;
  onRetryPptLoad: () => void;
  onRetryNotesLoad: () => void;
  onToggleChecked: (key: string) => void;
  onOpenContext: (corpusId: string, highlight?: string) => void;
  onOpenPptRef: (docFile: string, slideNum: number, highlight?: string) => void;
  onOpenPdf: (target: PdfOpenTarget) => void;
  onExportNotesMd: () => void;
  onPrintNotes: () => void;
}

/** Slice preview text without splitting an open $...$ or $$...$$ LaTeX expression. */
function safeMathSlice(text: string, maxLen: number): string {
  if (text.length <= maxLen) return text;
  let inMath: null | '$' | '$$' = null;
  let mathStart = -1;
  let i = 0;
  while (i < text.length) {
    if (text[i] === '\\') {
      i += 2;
      continue;
    }
    if (text[i] === '$') {
      const isDouble = text[i + 1] === '$';
      const delim: '$' | '$$' = isDouble ? '$$' : '$';
      if (inMath === null) {
        inMath = delim;
        mathStart = i;
        i += delim.length;
        continue;
      }
      if (inMath === delim) {
        const end = i + delim.length;
        const start = mathStart;
        inMath = null;
        mathStart = -1;
        i = end;
        if (i >= maxLen) {
          return i - maxLen <= 60 ? text.slice(0, i) : text.slice(0, start).trimEnd();
        }
        continue;
      }
    }
    i += 1;
    if (i >= maxLen && inMath === null) {
      return text.slice(0, i);
    }
  }
  if (inMath !== null && mathStart >= 0) {
    return text.slice(0, mathStart).trimEnd();
  }
  return text.slice(0, maxLen);
}

const HOT_KEYWORDS = [
  '静态工作点',
  '微变等效',
  '饱和失真',
  '共集放大',
  '场效应管',
  '转移特性',
  '差分放大',
  '共模抑制比',
  '瞬时极性法',
  '深度负反馈',
  '电压串联',
  '积分运算',
  '滞回比较器',
  'RC桥式',
  '三点式',
  '交越失真',
  '桥式整流',
  '串联稳压',
];

export function TextbookReader({
  corpus,
  loading,
  error,
  pptCorpus,
  pptLoading,
  pptError,
  notesCorpus,
  notesLoading,
  notesError,
  cards,
  problems,
  userState,
  initialQuery,
  initialSubTab,
  initialDocFilter,
  focusSearchNonce,
  onRetryLoad,
  onRetryPptLoad,
  onRetryNotesLoad,
  onToggleChecked,
  onOpenContext,
  onOpenPptRef,
  onOpenPdf,
  onExportNotesMd,
  onPrintNotes,
}: Props) {
  const [subTab, setSubTab] = useState<'search' | 'ppt' | 'notesPdf' | 'notes'>(
    initialSubTab ?? 'search',
  );
  const [query, setQuery] = useState(initialQuery ?? '');
  const [exactOnly, setExactOnly] = useState(false);
  const [docFilter, setDocFilter] = useState(initialDocFilter ?? 'all');
  const [pptDocFilter, setPptDocFilter] = useState('all');
  const [pdfDocFilter, setPdfDocFilter] = useState('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const baseUrl = import.meta.env.BASE_URL;

  useEffect(() => {
    if (initialSubTab) setSubTab(initialSubTab);
    if (initialQuery !== undefined && initialQuery !== '') setQuery(initialQuery);
    if (initialDocFilter) {
      if (initialSubTab === 'ppt') setPptDocFilter(initialDocFilter);
      else setDocFilter(initialDocFilter);
    }
  }, [initialQuery, initialSubTab, initialDocFilter]);

  useEffect(() => {
    if (!focusSearchNonce) return;
    if (subTab === 'notes') setSubTab('search');
    window.setTimeout(() => {
      searchInputRef.current?.focus();
      searchInputRef.current?.select();
    }, 30);
  }, [focusSearchNonce, subTab]);

  const textbookDocs = useMemo(() => {
    if (!corpus) return [];
    const seen = new Set<string>();
    corpus.forEach((r) => seen.add(r.docFile));
    return Array.from(seen);
  }, [corpus]);

  const pptDocs = useMemo(() => {
    if (!pptCorpus) return [];
    const seen = new Set<string>();
    pptCorpus.forEach((r) => seen.add(r.docFile));
    return Array.from(seen);
  }, [pptCorpus]);

  const expandedQuery = useMemo(() => expandSearchQuery(query, { exactOnly }), [query, exactOnly]);

  const tbResultsAll = useMemo(() => {
    if (!corpus) return [];
    const tier3: CorpusRecord[] = [];
    const tier2: CorpusRecord[] = [];
    const tier1: CorpusRecord[] = [];
    for (const r of corpus) {
      if (docFilter !== 'all' && r.docFile !== docFilter) continue;
      const sc = scoreSmartText(`${r.text} ${r.chapter} ${r.section}`, expandedQuery);
      if (sc === 3) tier3.push(r);
      else if (sc === 2) tier2.push(r);
      else if (sc === 1) tier1.push(r);
    }
    return [...tier3, ...tier2, ...tier1];
  }, [corpus, docFilter, expandedQuery]);
  const tbResults = useMemo(() => tbResultsAll.slice(0, 80), [tbResultsAll]);

  const pptResultsAll = useMemo(() => {
    if (!pptCorpus) return [];
    const tier3: PptCorpusRecord[] = [];
    const tier2: PptCorpusRecord[] = [];
    const tier1: PptCorpusRecord[] = [];
    for (const r of pptCorpus) {
      if (pptDocFilter !== 'all' && r.docFile !== pptDocFilter) continue;
      const sc = scoreSmartText(`${r.text} ${r.title} ${r.chapter}`, expandedQuery);
      if (sc === 3) tier3.push(r);
      else if (sc === 2) tier2.push(r);
      else if (sc === 1) tier1.push(r);
    }
    return [...tier3, ...tier2, ...tier1];
  }, [pptCorpus, pptDocFilter, expandedQuery]);
  const pptResults = useMemo(() => pptResultsAll.slice(0, 80), [pptResultsAll]);

  const pdfResultsAll = useMemo(() => {
    if (!notesCorpus) return [];
    const tier3: NotesCorpusRecord[] = [];
    const tier2: NotesCorpusRecord[] = [];
    const tier1: NotesCorpusRecord[] = [];
    for (const r of notesCorpus) {
      if (pdfDocFilter === 'notes_md') {
        if (!r.docKey.startsWith('note-')) continue;
      } else if (pdfDocFilter !== 'all' && r.docKey !== pdfDocFilter) {
        continue;
      }
      const sc = scoreSmartText(`${r.text} ${r.title} ${r.chapter}`, expandedQuery);
      if (sc === 3) tier3.push(r);
      else if (sc === 2) tier2.push(r);
      else if (sc === 1) tier1.push(r);
    }
    return [...tier3, ...tier2, ...tier1];
  }, [notesCorpus, pdfDocFilter, expandedQuery]);
  const pdfResults = useMemo(() => pdfResultsAll.slice(0, 80), [pdfResultsAll]);

  const allChecklist = useMemo(() => {
    const items: Array<{ id: string; source: string; text: string; checked: boolean; custom: string }> = [];
    cards.forEach((c) => {
      c.anchors.forEach((a, i) => {
        const id = `${c.id}-a-${i}`;
        items.push({
          id,
          source: `考纲卡 · ${c.title}`,
          text: a.marginNote,
          checked: Boolean(userState.checkedIds[id]),
          custom: userState.customNotes[id] ?? '',
        });
      });
    });
    problems.forEach((p) => {
      p.annotationBundle.forEach((b) => {
        items.push({
          id: b.id,
          source: `真题精讲 · ${p.title}`,
          text: b.note,
          checked: Boolean(userState.checkedIds[b.id]),
          custom: userState.customNotes[b.id] ?? '',
        });
      });
    });
    return items;
  }, [cards, problems, userState]);

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId(null), 1600);
  };

  const isMac =
    typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);

  const renderSuggestedEmpty = (corpusName: string) => (
    <EmptyState
      icon={<Search size={24} />}
      title={`在${corpusName}中未找到「${query}」`}
      description="试试切换上方其他语料标签，或点击下方高频关键词快速定位。"
      action={
        <div className="btn-group" style={{ justifyContent: 'center', flexWrap: 'wrap' }}>
          {HOT_KEYWORDS.slice(0, 6).map((kw) => (
            <button key={kw} type="button" className="chip chip--sm" onClick={() => setQuery(kw)}>
              {kw}
            </button>
          ))}
        </div>
      }
    />
  );

  return (
    <div className="reader-page">
      {/* Large Top Search Bar */}
      {subTab !== 'notes' && (
        <div className="reader-hero-search">
          <div className="search-field search-field--lg">
            <Search size={18} className="search-field__icon" aria-hidden="true" />
            <label htmlFor="global-reader-search" className="visually-hidden">
              全文检索教材、课件与讲义
            </label>
            <input
              ref={searchInputRef}
              id="global-reader-search"
              type="search"
              className="search-field__input"
              placeholder="输入模拟电子技术术语、公式或器件名（如 静态工作点、rbe、MOSFET、差分、深度负反馈、滞回比较器）…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query ? (
              <button
                type="button"
                className="icon-btn icon-btn--xs"
                aria-label="清空检索词"
                onClick={() => setQuery('')}
              >
                <X size={15} aria-hidden="true" />
              </button>
            ) : (
              <kbd className="kbd-hint">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
            )}
          </div>

          {expandedQuery.availableAliases.length > 0 && (
            <div className="smart-alias-hint">
              {exactOnly ? (
                <span>已开启「仅搜原词」，未展开同义词（可用扩展：{expandedQuery.availableAliases.slice(0, 3).join(' / ')}）</span>
              ) : (
                <>
                  <span>已启用同义词扩展（优先匹配全称）：</span>
                  {expandedQuery.expandedAliases.slice(0, 5).map((al) => (
                    <span key={al} className="badge badge--accent badge--xs">
                      {al}
                    </span>
                  ))}
                </>
              )}
              <button
                type="button"
                className={exactOnly ? 'chip chip--active chip--sm' : 'chip chip--sm'}
                aria-pressed={exactOnly}
                onClick={() => setExactOnly((v) => !v)}
              >
                {exactOnly ? '恢复同义词扩展' : '仅搜原词'}
              </button>
            </div>
          )}

          <ScrollStrip role="group" ariaLabel="高频快搜关键词" className="hot-kw-strip">
            <span className="hot-kw-strip__label">高频词：</span>
            {HOT_KEYWORDS.map((kw) => (
              <button
                key={kw}
                type="button"
                className={query === kw ? 'chip chip--active chip--sm' : 'chip chip--sm'}
                aria-pressed={query === kw}
                onClick={() => setQuery(kw)}
              >
                {kw}
              </button>
            ))}
          </ScrollStrip>
        </div>
      )}

      {/* Corpus Underline Tabs */}
      <div className="subtabs-bar">
        <ScrollStrip role="tablist" ariaLabel="资料定位子视图" className="underline-tabs-strip">
          <button
            type="button"
            role="tab"
            className="underline-tab"
            aria-selected={subTab === 'search'}
            onClick={() => setSubTab('search')}
          >
            <span>教材 Word</span>
            <span className="underline-tab__count num">
              {(corpus?.length ?? 16824).toLocaleString()} 段
            </span>
          </button>
          <button
            type="button"
            role="tab"
            className="underline-tab"
            aria-selected={subTab === 'ppt'}
            onClick={() => setSubTab('ppt')}
          >
            <span>原版 PPT</span>
            <span className="underline-tab__count num">{pptCorpus?.length ?? 477} 页</span>
          </button>
          <button
            type="button"
            role="tab"
            className="underline-tab"
            aria-selected={subTab === 'notesPdf'}
            onClick={() => setSubTab('notesPdf')}
          >
            <span>真题·笔记·实验 PDF</span>
            <span className="underline-tab__count num">{notesCorpus?.length ?? 375} 页</span>
          </button>
          <button
            type="button"
            role="tab"
            className="underline-tab"
            aria-selected={subTab === 'notes'}
            onClick={() => setSubTab('notes')}
          >
            <span>我的批注打卡</span>
            <span className="underline-tab__count num">
              {allChecklist.filter((x) => x.checked).length}/{allChecklist.length}
            </span>
          </button>
        </ScrollStrip>
      </div>

      {/* SubTab 1: Textbook Word Search */}
      {subTab === 'search' && (
        <div className="reader-pane">
          <ScrollStrip role="group" ariaLabel="按教材分册筛选" className="book-filter-strip">
            <button
              type="button"
              className={docFilter === 'all' ? 'chip chip--active' : 'chip'}
              aria-pressed={docFilter === 'all'}
              onClick={() => setDocFilter('all')}
            >
              全部 9 册教材 Word
            </button>
            {textbookDocs.map((d) => (
              <button
                key={d}
                type="button"
                className={docFilter === d ? 'chip chip--active' : 'chip'}
                aria-pressed={docFilter === d}
                onClick={() => setDocFilter(d)}
              >
                {d.replace('AE_textbook_', '').replace('.docx', '')}
              </button>
            ))}
          </ScrollStrip>

          {loading && <SkeletonCards count={5} label="正在加载教材 Word 语料库" />}
          {error && (
            <div className="callout callout--error">
              <AlertTriangle size={16} className="callout__icon" aria-hidden="true" />
              <div className="callout__body">
                <p>教材语料加载失败：{error}</p>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  style={{ marginTop: '8px' }}
                  onClick={onRetryLoad}
                >
                  重试
                </button>
              </div>
            </div>
          )}

          {corpus && (
            <>
              <div className="results-summary-bar">
                <span className="badge badge--accent num">
                  教材 Word · 命中 {tbResultsAll.length.toLocaleString()} 段
                  {tbResultsAll.length > 80 ? '（显示前 80 条）' : ''}
                </span>
              </div>

              {tbResults.length === 0 ? (
                renderSuggestedEmpty('教材 Word')
              ) : (
                <div className="result-stack">
                  {tbResults.map((r) => (
                    <article key={r.id} className="result-card">
                      <div className="badge-row">
                        <span className="ft-badge ft-badge--docx">DOCX</span>
                        <span className="badge badge--accent">
                          {r.docFile.replace('AE_textbook_', '')}
                        </span>
                        <span className="badge">{r.chapter}</span>
                        <span className="badge num">{r.page}</span>
                        <span className="badge num">第 {r.paraIndex} 段</span>
                      </div>
                      <div className="result-card__snippet">
                        <HighlightedText
                          text={isCircuitOrFigureBlock(r.text) ? r.text : safeMathSlice(r.text, 380)}
                          highlight={pickHighlightTerm(r.text, expandedQuery)}
                          cleanBoxDrawing
                          compactCircuit
                        />
                      </div>
                      <div className="result-card__actions">
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          onClick={() => onOpenContext(r.id, query.trim() || undefined)}
                        >
                          <BookOpen size={14} aria-hidden="true" />
                          <span>打开上下文段落</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn--ghost btn--sm"
                          onClick={() => handleCopy(r.id, r.searchPrefix)}
                        >
                          {copiedId === r.id ? <Check size={14} /> : <Copy size={14} />}
                          <span>{copiedId === r.id ? '已复制段首' : '复制 Word 搜索段首'}</span>
                        </button>
                        <a
                          className="btn btn--ghost btn--sm"
                          href={`${baseUrl}materials/textbook/${r.docFile}`}
                          download={r.docFile}
                        >
                          <Download size={14} aria-hidden="true" />
                          <span>下载 Word</span>
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* SubTab 2: Original PPT Search */}
      {subTab === 'ppt' && (
        <div className="reader-pane">
          <ScrollStrip role="group" ariaLabel="按课件筛选" className="book-filter-strip">
            <button
              type="button"
              className={pptDocFilter === 'all' ? 'chip chip--active' : 'chip'}
              aria-pressed={pptDocFilter === 'all'}
              onClick={() => setPptDocFilter('all')}
            >
              全部 {pptDocs.length || 26} 套课件 · {pptCorpus?.length ?? 477} 页
            </button>
            {pptDocs.map((d) => (
              <button
                key={d}
                type="button"
                className={pptDocFilter === d ? 'chip chip--active' : 'chip'}
                aria-pressed={pptDocFilter === d}
                onClick={() => setPptDocFilter(d)}
              >
                {PPT_PDF_MAP[d]?.displayName ?? d}
              </button>
            ))}
          </ScrollStrip>

          {pptLoading && <SkeletonCards count={5} label="正在加载原版 PPT 索引" />}
          {pptError && (
            <div className="callout callout--error">
              <AlertTriangle size={16} className="callout__icon" aria-hidden="true" />
              <div className="callout__body">
                <p>课件索引加载失败：{pptError}</p>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  style={{ marginTop: '8px' }}
                  onClick={onRetryPptLoad}
                >
                  重试
                </button>
              </div>
            </div>
          )}

          {pptCorpus && (
            <>
              <div className="results-summary-bar">
                <span className="badge badge--accent num">
                  原版 PPT · 命中 {pptResultsAll.length} 页
                  {pptResultsAll.length > 80 ? '（显示前 80 页）' : ''}
                </span>
              </div>

              {pptResults.length === 0 ? (
                renderSuggestedEmpty('原版 PPT')
              ) : (
                <div className="result-stack">
                  {pptResults.map((r) => (
                    <article key={r.id} className="result-card">
                      <div className="badge-row">
                        <span className="ft-badge ft-badge--ppt">PPT</span>
                        <span className="badge badge--accent">
                          {PPT_PDF_MAP[r.docFile]?.displayName ?? r.docFile}
                        </span>
                        <span className="badge num">第 {r.slideNum} 页</span>
                        <span className="badge">{r.chapter}</span>
                      </div>
                      <h3 className="result-card__title">
                        <RichInline text={r.title} />
                      </h3>
                      <p className="result-card__snippet">
                        <HighlightedText
                          text={safeMathSlice(r.text, 320)}
                          highlight={pickHighlightTerm(r.text, expandedQuery)}
                          cleanBoxDrawing
                        />
                      </p>
                      <div className="result-card__actions">
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={() => onOpenPptRef(r.docFile, r.slideNum, query.trim() || undefined)}
                        >
                          <Presentation size={14} aria-hidden="true" />
                          <span>打开第 {r.slideNum} 页幻灯片</span>
                        </button>
                        <a
                          className="btn btn--secondary btn--sm"
                          href={`${baseUrl}${r.materialUrl}`}
                          download={r.docFile}
                        >
                          <Download size={14} aria-hidden="true" />
                          <span>下载原版 PPT</span>
                        </a>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* SubTab 3: Exam, Key Points, Lab Manual & Lecture Notes Search */}
      {subTab === 'notesPdf' && (
        <div className="reader-pane">
          <ScrollStrip role="group" ariaLabel="按文档筛选" className="book-filter-strip">
            {[
              ['all', `全部真题与笔记（${notesCorpus?.length ?? 211} 页/节）`],
              ['exam-final', '期末真题卷'],
              ['exam-paper1', 'A卷九大题'],
              ['exam-q40', '40页试题汇总'],
              ['classic-ex', '经典图解习题'],
              ['key-points', '核心考点12页'],
              ['fund-sum', '基础速览6页'],
              ['lab-manual', '实验指导39页'],
              ['mistakes-log', '个人错题日志'],
              ['notes_md', '课堂录音与板书笔记'],
            ].map(([k, lb]) => (
              <button
                key={k}
                type="button"
                className={pdfDocFilter === k ? 'chip chip--active' : 'chip'}
                aria-pressed={pdfDocFilter === k}
                onClick={() => setPdfDocFilter(k)}
              >
                {lb}
              </button>
            ))}
          </ScrollStrip>

          {notesLoading && <SkeletonCards count={5} label="正在加载真题、实验指导与课堂笔记索引" />}
          {notesError && (
            <div className="callout callout--error">
              <AlertTriangle size={16} className="callout__icon" aria-hidden="true" />
              <div className="callout__body">
                <p>PDF 索引加载失败：{notesError}</p>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  style={{ marginTop: '8px' }}
                  onClick={onRetryNotesLoad}
                >
                  重试
                </button>
              </div>
            </div>
          )}

          {notesCorpus && (
            <>
              <div className="results-summary-bar">
                <span className="badge badge--accent num">
                  PDF 语料 · 命中 {pdfResultsAll.length} 页
                  {pdfResultsAll.length > 80 ? '（显示前 80 页）' : ''}
                </span>
              </div>

              {pdfResults.length === 0 ? (
                renderSuggestedEmpty('PDF 资料')
              ) : (
                <div className="result-stack">
                  {pdfResults.map((r) => (
                    <article key={r.id} className="result-card">
                      <div className="badge-row">
                        <span className="ft-badge ft-badge--pdf">PDF</span>
                        <span className="badge badge--accent">{r.docLabel}</span>
                        <span className="badge num">
                          第 {r.pageNum} / {r.totalPages} 页
                        </span>
                        <span className="badge">{r.chapter}</span>
                      </div>
                      <p className="result-card__snippet">
                        <HighlightedText
                          text={safeMathSlice(r.text, 320)}
                          highlight={pickHighlightTerm(r.text, expandedQuery)}
                          cleanBoxDrawing
                        />
                      </p>
                      <div className="result-card__actions">
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={() =>
                            onOpenPdf({
                              kind: 'pdf',
                              pdfUrl: r.pdfUrl,
                              title: r.docLabel,
                              subtitle: r.docFile,
                              pageNum: r.pageNum,
                              totalPages: r.totalPages,
                              docKey: r.docKey,
                              highlight: query.trim() || undefined,
                            })
                          }
                        >
                          <FileText size={14} aria-hidden="true" />
                          <span>高清查看第 {r.pageNum} 页</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* SubTab 4: Personal Annotation Checklist */}
      {subTab === 'notes' && (
        <div className="result-stack">
          <div className="results-summary-bar">
            <span className="badge badge--accent num">
              共 {allChecklist.length} 项打卡点 · 已掌握 {allChecklist.filter((i) => i.checked).length} 项
            </span>
            <div className="btn-group">
              <button type="button" className="btn btn--secondary btn--sm" onClick={onExportNotesMd}>
                <Download size={14} aria-hidden="true" />
                <span>导出我的笔记（MD）</span>
              </button>
              <button type="button" className="btn btn--ghost btn--sm" onClick={onPrintNotes}>
                <Printer size={14} aria-hidden="true" />
                <span>打印笔记汇总</span>
              </button>
            </div>
          </div>
          {allChecklist.map((item) => (
            <article key={item.id} className="result-card">
              <div className="badge-row" style={{ justifyContent: 'space-between' }}>
                <span className="badge badge--accent">
                  <RichInline text={item.source} />
                </span>
                <label className={item.checked ? 'check-pill check-pill--checked' : 'check-pill'}>
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={() => onToggleChecked(item.id)}
                  />
                  <span className="check-pill__box" aria-hidden="true">
                    {item.checked && <Check size={12} />}
                  </span>
                  <span>{item.checked ? '已掌握' : '待复习'}</span>
                </label>
              </div>
              <p className="result-card__snippet">
                <RichInline text={item.text} />
              </p>
              {item.custom && (
                <div className="callout callout--warning">
                  <div className="callout__body">
                    <strong>我的笔记：</strong>
                    {item.custom}
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
