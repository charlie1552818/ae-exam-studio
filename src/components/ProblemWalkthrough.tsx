import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Eye,
  EyeOff,
  History,
  ListFilter,
  Presentation,
  RotateCcw,
  Search,
  Shuffle,
  Sparkles,
  StepForward,
  X,
  XCircle,
} from 'lucide-react';
import type { Chapter, Problem, UserAnnotationState } from '../types';
import { DiagramRenderer } from './InteractiveDiagrams';
import { QuestionVisualStudio } from './QuestionVisualStudio';
import { problemToVisualInput } from '../utils/questionVisualAnalyzer';
import { LocatorBar, VerbatimCitationBlock } from './VerbatimLocatorBar';
import { TextbookMarginCardGroup, type TextbookMarginAnchorData } from './TextbookMarginCard';
import { RichExamContent, RichInline, stripMarkdownPlain } from './RichExamContent';
import { parsePptRefChips } from '../utils/pptRefParser';
import { buildShuffledOptions, getSessionShuffleSalt } from '../utils/optionShuffle';
import { copyQuestionScreenshotToClipboard } from '../utils/questionScreenshot';
import { EmptyState, MobileSheet, ScrollStrip } from './UiPrimitives';

type SelfRating = 'mastered' | 'fuzzy' | 'missed';
const RATING_LABELS: Record<SelfRating, string> = {
  mastered: '已掌握',
  fuzzy: '有点模糊',
  missed: '不会（需重刷）',
};

function formatTime(ts: number): string {
  const d = new Date(ts);
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${mm}/${dd} ${hh}:${mi}`;
}

interface Props {
  chapters: Chapter[];
  problems: Problem[];
  selectedChapter: string;
  selectedProblemId: string;
  studyMode: 'practice' | 'guided' | 'blind';
  userState: UserAnnotationState;
  onSelectChapter: (chId: string) => void;
  onSelectProblem: (pid: string) => void;
  onChangeStudyMode: (mode: 'practice' | 'guided' | 'blind') => void;
  onToggleChecked: (key: string, aliasKey?: string) => void;
  onUpdateCustomNote: (key: string, note: string, aliasKey?: string) => void;
  onToggleSolved: (pid: string) => void;
  onPracticeMcqPick: (pid: string, label: string, isCorrect: boolean) => void;
  onPracticeDraftChange: (pid: string, draft: string) => void;
  onPracticeRate: (pid: string, rating: SelfRating) => void;
  onPracticeReset: (pid: string) => void;
  onOpenContext: (corpusId: string, highlight?: string) => void;
  onOpenPptRef: (docFile: string, slideNum: number, highlight?: string) => void;
}

type TypeFilter = 'all' | 'mcq' | 'short_answer' | 'calculation' | 'comprehensive' | 'final' | 'paperA';

async function copyText(str: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(str);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = str;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  }
  return true;
}

export function ProblemWalkthrough({
  chapters,
  problems,
  selectedChapter,
  selectedProblemId,
  studyMode,
  userState,
  onSelectChapter,
  onSelectProblem,
  onChangeStudyMode,
  onToggleChecked,
  onUpdateCustomNote,
  onToggleSolved,
  onPracticeMcqPick,
  onPracticeDraftChange,
  onPracticeRate,
  onPracticeReset,
  onOpenContext,
  onOpenPptRef,
}: Props) {
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [revealedCount, setRevealedCount] = useState<number>(99);
  const [showAnswerInBlind, setShowAnswerInBlind] = useState(false);
  const [practiceSubmittedMap, setPracticeSubmittedMap] = useState<Record<string, boolean>>({});
  const [practiceShowFullMap, setPracticeShowFullMap] = useState<Record<string, boolean>>({});
  const [historyOpenMap, setHistoryOpenMap] = useState<Record<string, boolean>>({});
  const [sessionSalt] = useState<number>(() => getSessionShuffleSalt());
  const [retryNonceMap, setRetryNonceMap] = useState<Record<string, number>>({});
  const [copiedWhich, setCopiedWhich] = useState<string | null>(null);
  const [mobileRailOpen, setMobileRailOpen] = useState(false);
  const [capturingShot, setCapturingShot] = useState(false);
  const [shotToast, setShotToast] = useState<string | null>(null);
  const questionCardRef = useRef<HTMLElement | null>(null);
  const practiceAreaRef = useRef<HTMLElement | null>(null);

  const handleCaptureProblem = () => {
    if (!activeProblem || !questionCardRef.current) return;
    const isMcq = activeProblem.type === 'mcq' && Boolean(activeProblem.options?.length);
    const pickedOrig = userState.problemMcqPicks[activeProblem.id];
    const draft = userState.problemDrafts[activeProblem.id] ?? '';

    let userAnswerSummary: string | undefined;
    if (isMcq && activeProblem.options) {
      if (studyMode === 'practice' && pickedOrig) {
        const shuffled = buildShuffledOptions(
          activeProblem.options,
          (o) => o.label,
          (o) => o.optionText,
          `prob:${activeProblem.id}`,
          1,
          retryNonceMap[activeProblem.id] ?? 0,
          sessionSalt,
          '单选题',
        );
        userAnswerSummary = shuffled.origToDisplay[pickedOrig] ?? pickedOrig;
      } else {
        userAnswerSummary = pickedOrig || '尚未选择';
      }
    }

    const sources: Array<HTMLElement | null> = [questionCardRef.current];
    if (studyMode === 'practice' && practiceAreaRef.current) {
      sources.push(practiceAreaRef.current);
    }

    setCapturingShot(true);
    void copyQuestionScreenshotToClipboard({
      sourceElements: sources,
      headerMeta: [activeProblem.sourceBadge, activeProblem.typeLabel, activeProblem.title]
        .filter(Boolean)
        .join(' · '),
      fileName: `模电真题_${activeProblem.id}_题目与作答`,
      userAnswerSummary,
      userDraftText: isMcq ? undefined : draft,
    })
      .then((res) => {
        setCopiedWhich('shot');
        const msg =
          res.mode === 'clipboard'
            ? '已复制题目与作答截图到剪贴板，直接 Ctrl+V 即可粘贴'
            : '当前环境限制剪贴板写入，已自动下载高清 PNG 截图';
        setShotToast(msg);
        window.setTimeout(() => {
          setCopiedWhich((c) => (c === 'shot' ? null : c));
          setShotToast(null);
        }, 2400);
      })
      .catch(() => {
        setShotToast('截图生成失败，请稍后重试');
        window.setTimeout(() => setShotToast(null), 2200);
      })
      .finally(() => setCapturingShot(false));
  };

  // Step-by-step walkthrough player state (guided mode)
  const [activeStepIdx, setActiveStepIdx] = useState<number>(0);
  const [stepPlayerFocused, setStepPlayerFocused] = useState<boolean>(false);

  const visibleProblems = useMemo(() => {
    return problems.filter((p) => {
      if (selectedChapter !== 'all' && p.chapterId !== selectedChapter) return false;
      if (typeFilter === 'mcq' && p.type !== 'mcq') return false;
      if (typeFilter === 'short_answer' && p.type !== 'short_answer') return false;
      if (typeFilter === 'calculation' && p.type !== 'calculation') return false;
      if (typeFilter === 'comprehensive' && p.type !== 'comprehensive') return false;
      if (typeFilter === 'final' && !p.sourceBadge.includes('期末')) return false;
      if (typeFilter === 'paperA' && !p.sourceBadge.includes('A卷')) return false;
      if (!searchTerm.trim()) return true;
      const q = searchTerm.trim().toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.stem.toLowerCase().includes(q) ||
        p.sourceBadge.toLowerCase().includes(q) ||
        p.typeLabel.toLowerCase().includes(q)
      );
    });
  }, [problems, selectedChapter, typeFilter, searchTerm]);

  const activeIndex = useMemo(() => {
    const idx = visibleProblems.findIndex((p) => p.id === selectedProblemId);
    return idx >= 0 ? idx : 0;
  }, [visibleProblems, selectedProblemId]);

  const activeProblem = visibleProblems[activeIndex] ?? null;

  const totalUnits = activeProblem
    ? activeProblem.type === 'mcq'
      ? activeProblem.options?.length ?? 0
      : activeProblem.steps.length
    : 0;

  useEffect(() => {
    setCopiedWhich(null);
    setActiveStepIdx(0);
    setStepPlayerFocused(false);
    if (studyMode === 'blind') {
      setRevealedCount(0);
      setShowAnswerInBlind(false);
    } else {
      setRevealedCount(99);
      setShowAnswerInBlind(true);
    }
  }, [activeProblem?.id, studyMode]);

  const handleCopyBlock = async (id: string, text: string) => {
    await copyText(text);
    setCopiedWhich(id);
    window.setTimeout(() => setCopiedWhich(null), 1800);
  };

  const renderDirectLocateBar = (prob: Problem) => {
    const pptChips = parsePptRefChips(prob.pptRef, prob.chapterId);
    const tbLocators = prob.triggers.slice(0, 2).map((t) => t.locator);
    if (pptChips.length === 0 && tbLocators.length === 0) return null;

    return (
      <div className="source-chip-row" aria-label="本题直达 PPT 与教材定位">
        <span className="source-chip-row__label">直达原件：</span>
        {pptChips.map((chip) => (
          <button
            key={`${chip.docFile}-${chip.slideNum}`}
            type="button"
            className="source-chip"
            onClick={() => onOpenPptRef(chip.docFile, chip.slideNum)}
          >
            <Presentation size={13} aria-hidden="true" />
            <span>PPT {chip.label}</span>
          </button>
        ))}
        {tbLocators.map((loc, idx) => (
          <button
            key={`${loc.corpusId}-${idx}`}
            type="button"
            className="source-chip source-chip--muted"
            onClick={() => onOpenContext(loc.corpusId)}
          >
            <BookOpen size={13} aria-hidden="true" />
            <span>
              教材 {loc.section || loc.chapter} {loc.page}
            </span>
          </button>
        ))}
      </div>
    );
  };

  const renderProblemHistory = (prob: Problem) => {
    const attempts = userState.problemAttempts[prob.id] ?? [];
    const isOpen = Boolean(historyOpenMap[prob.id]);
    if (attempts.length === 0) return null;

    return (
      <div className="history-box">
        <button
          type="button"
          className="btn btn--ghost btn--xs"
          onClick={() =>
            setHistoryOpenMap((prev) => ({ ...prev, [prob.id]: !prev[prob.id] }))
          }
        >
          <History size={13} aria-hidden="true" />
          <span>{isOpen ? '收起历史作答' : `历史作答（${attempts.length} 次）`}</span>
        </button>

        {isOpen && (
          <ul className="attempt-list">
            {attempts.map((a, idx) => (
              <li key={`${a.ts}-${idx}`} className="attempt-list__row">
                <span className="attempt-list__time num">{formatTime(a.ts)}</span>
                {a.selected && (
                  <span className={a.isCorrect ? 'badge badge--success' : 'badge badge--error'}>
                    选 {a.selected} · {a.isCorrect ? '正确 ✓' : '错误 ✕'}
                  </span>
                )}
                {a.selfRating && (
                  <span className="badge">自评：{RATING_LABELS[a.selfRating]}</span>
                )}
                {a.draft && <span className="attempt-list__draft">草稿：{a.draft}</span>}
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  const renderSidebarBody = (onPicked?: () => void) => (
    <>
      <div className="rail-search">
        <div className="search-field">
          <Search size={14} className="search-field__icon" aria-hidden="true" />
          <label htmlFor="prob-search" className="visually-hidden">
            筛选真题标题或题干
          </label>
          <input
            id="prob-search"
            type="search"
            className="search-field__input"
            placeholder="搜真题（微变等效、差分、负反馈、滞回、OCL）…"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              type="button"
              className="icon-btn icon-btn--xs"
              aria-label="清空真题搜索"
              onClick={() => setSearchTerm('')}
            >
              <X size={13} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {visibleProblems.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck size={20} />}
          title="无匹配真题"
          description="试试重置题型、试卷或章节筛选。"
          action={
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => {
                setTypeFilter('all');
                setSearchTerm('');
                onSelectChapter('all');
              }}
            >
              重置筛选
            </button>
          }
        />
      ) : (
        <ul className="rail-list">
          {visibleProblems.map((p) => {
            const solved = Boolean(userState.solvedProblems[p.id]);
            const active = activeProblem?.id === p.id;
            const paperTag = p.sourceBadge.split(' ')[0];
            return (
              <li key={p.id} className="rail-item">
                <button
                  type="button"
                  className={active ? 'rail-item__btn rail-item__btn--active' : 'rail-item__btn'}
                  aria-current={active ? 'true' : undefined}
                  onClick={() => {
                    onSelectProblem(p.id);
                    onPicked?.();
                  }}
                >
                  <div className="rail-item__badges">
                    <span className="badge badge--xs">{p.typeLabel}</span>
                    <span className="badge badge--xs badge--accent">{paperTag}</span>
                    {solved && (
                      <CheckCircle2
                        size={14}
                        className="rail-item__check"
                        aria-label="已掌握"
                      />
                    )}
                  </div>
                  <span className="rail-item__title">
                    <RichInline text={p.title} />
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );

  const showWalkthrough =
    studyMode === 'guided' ||
    (studyMode === 'practice' &&
      activeProblem &&
      (Boolean(userState.problemMcqPicks[activeProblem.id]) ||
        Boolean(practiceSubmittedMap[activeProblem.id]) ||
        Boolean(practiceShowFullMap[activeProblem.id]))) ||
    studyMode === 'blind';

  const isBlindMasked = studyMode === 'blind' && !showAnswerInBlind && revealedCount === 0;

  return (
    <div className="problems-page">
      {/* Single-row Toolbar: Type/Paper Chips + Chapter Select + Mode Segmented */}
      <div className="toolbar-row toolbar-row--problems">
        <button
          type="button"
          className="btn btn--secondary btn--sm mobile-only-btn"
          onClick={() => setMobileRailOpen(true)}
        >
          <ListFilter size={15} aria-hidden="true" />
          <span>目录（{visibleProblems.length}）</span>
        </button>

        <ScrollStrip role="group" ariaLabel="按题型与试卷筛选" className="toolbar-row__strip">
          {(
            [
              ['all', `全部 ${problems.length}`],
              ['mcq', '选择题'],
              ['short_answer', '概念与简答'],
              ['calculation', '分析计算'],
              ['comprehensive', '综合大题'],
              ['final', '期末真题'],
              ['paperA', 'A卷真题'],
            ] as Array<[TypeFilter, string]>
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={typeFilter === id ? 'chip chip--active' : 'chip'}
              aria-pressed={typeFilter === id}
              onClick={() => setTypeFilter(id)}
            >
              {label}
            </button>
          ))}
        </ScrollStrip>

        <div className="toolbar-row__right">
          <label htmlFor="prob-chapter-select" className="visually-hidden">
            按章节筛选真题
          </label>
          <select
            id="prob-chapter-select"
            className="select-input"
            value={selectedChapter}
            onChange={(e) => onSelectChapter(e.target.value)}
          >
            <option value="all">全部章节</option>
            {chapters
              .filter((ch) => problems.some((p) => p.chapterId === ch.id))
              .map((ch) => (
                <option key={ch.id} value={ch.id}>
                  第{ch.num}章 {ch.title}
                </option>
              ))}
          </select>

          <div className="segmented segmented--mode-row" role="group" aria-label="真题复习模式">
            <button
              type="button"
              className="segmented__btn"
              aria-pressed={studyMode === 'practice'}
              onClick={() => onChangeStudyMode('practice')}
            >
              实战自测
            </button>
            <button
              type="button"
              className="segmented__btn"
              aria-pressed={studyMode === 'guided'}
              onClick={() => onChangeStudyMode('guided')}
            >
              完整精讲
            </button>
            <button
              type="button"
              className="segmented__btn"
              aria-pressed={studyMode === 'blind'}
              onClick={() => onChangeStudyMode('blind')}
            >
              盲测遮挡
            </button>
          </div>
        </div>
      </div>

      <div className="two-pane">
        <aside className="sticky-rail desktop-only-rail" aria-label="真题精讲目录">
          {renderSidebarBody()}
        </aside>

        <section className="pane-main" aria-label="真题精讲主工作区">
          {!activeProblem ? (
            <EmptyState
              icon={<ClipboardCheck size={24} />}
              title="请选择一道真题"
              description="从左侧目录挑选真题，支持分步演练、实战自测与盲测遮挡。"
            />
          ) : (
            <div className="reading-flow">
              {/* Problem Header */}
              <header className="detail-card-head">
                <div className="detail-card-head__row">
                  <div className="badge-row">
                    <span className="badge badge--accent">{activeProblem.sourceBadge}</span>
                    <span className="badge">{activeProblem.typeLabel}</span>
                    {activeProblem.diagramType && (
                      <span className="badge badge--info">含交互图解</span>
                    )}
                  </div>

                  <div className="btn-group">
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      disabled={activeIndex <= 0}
                      onClick={() => onSelectProblem(visibleProblems[activeIndex - 1].id)}
                    >
                      <ArrowLeft size={14} aria-hidden="true" />
                      <span>上一题</span>
                    </button>
                    <span className="pager-count num">
                      {activeIndex + 1} / {visibleProblems.length}
                    </span>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      disabled={activeIndex >= visibleProblems.length - 1}
                      onClick={() => onSelectProblem(visibleProblems[activeIndex + 1].id)}
                    >
                      <span>下一题</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className={
                        userState.solvedProblems[activeProblem.id]
                          ? 'btn btn--success btn--sm'
                          : 'btn btn--secondary btn--sm'
                      }
                      aria-pressed={Boolean(userState.solvedProblems[activeProblem.id])}
                      onClick={() => onToggleSolved(activeProblem.id)}
                    >
                      <CheckCircle2 size={15} aria-hidden="true" />
                      <span>{userState.solvedProblems[activeProblem.id] ? '已掌握' : '标记掌握'}</span>
                    </button>
                  </div>
                </div>
                <h2 className="detail-card-head__title">
                  <RichInline text={activeProblem.title} />
                </h2>
              </header>

              {/* Original Question Card (原题 role) */}
              {shotToast && (
                <div className="toast-notice no-print" role="status" aria-live="polite">
                  {shotToast}
                </div>
              )}
              <section
                ref={questionCardRef}
                className="role-card role-card--question"
                aria-label="真题原题题面"
              >
                <div className="role-card__meta">
                  <span className="badge badge--ink">原题</span>
                  <div className="btn-group" data-shot-exclude="true">
                    <button
                      type="button"
                      className="btn btn--secondary btn--xs"
                      disabled={capturingShot}
                      title="截取题干、配图、选项及你的作答，不含答案与解析，直接写入剪贴板"
                      onClick={handleCaptureProblem}
                    >
                      {copiedWhich === 'shot' ? <Check size={13} /> : <Camera size={13} />}
                      <span>
                        {capturingShot ? '截图中…' : copiedWhich === 'shot' ? '已复制截图' : '截图题目'}
                      </span>
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost btn--xs"
                      onClick={() =>
                        handleCopyBlock('stem', `${activeProblem.title}\n\n${activeProblem.stem}`)
                      }
                    >
                      {copiedWhich === 'stem' ? <Check size={13} /> : <Copy size={13} />}
                      <span>{copiedWhich === 'stem' ? '已复制题面' : '复制题面'}</span>
                    </button>
                  </div>
                </div>

                <RichExamContent markdown={activeProblem.stem} />
                {studyMode !== 'practice' && activeProblem.type === 'mcq' && activeProblem.options && (
                  <div className="option-list walkthrough-opt-preview" aria-label="选择题选项">
                    {activeProblem.options.map((opt) => {
                      const picked = userState.problemMcqPicks[activeProblem.id] === opt.label;
                      return (
                        <div
                          key={opt.label}
                          className={picked ? 'option-card option-card--selected' : 'option-card'}
                          data-user-picked={picked ? 'true' : 'false'}
                        >
                          <span className="option-card__bubble">{opt.label}</span>
                          <span className="option-card__text">
                            <RichInline text={opt.optionText} />
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
                {renderDirectLocateBar(activeProblem)}
                <DiagramRenderer type={activeProblem.diagramType} />
              </section>

              {/* Practice Mode Interactive Area */}
              {studyMode === 'practice' && (
                <section ref={practiceAreaRef} className="surface-card" aria-label="实战自测区">
                  <div className="content-section__head" data-shot-exclude="true">
                    <div className="badge-row">
                      <h3>实战自测</h3>
                      {activeProblem.type === 'mcq' && activeProblem.options && (
                        <span className="badge">
                          <Shuffle size={12} aria-hidden="true" />
                          每次乱序
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => {
                        onPracticeReset(activeProblem.id);
                        setRetryNonceMap((m) => ({
                          ...m,
                          [activeProblem.id]: (m[activeProblem.id] ?? 0) + 1,
                        }));
                        setPracticeSubmittedMap((m) => ({ ...m, [activeProblem.id]: false }));
                        setPracticeShowFullMap((m) => ({ ...m, [activeProblem.id]: false }));
                      }}
                    >
                      <RotateCcw size={14} aria-hidden="true" />
                      <span>重置重刷（重新乱序）</span>
                    </button>
                  </div>

                  {activeProblem.type === 'mcq' && activeProblem.options ? (() => {
                    const shuffled = buildShuffledOptions(
                      activeProblem.options,
                      (o) => o.label,
                      (o) => o.optionText,
                      `prob:${activeProblem.id}`,
                      1,
                      retryNonceMap[activeProblem.id] ?? 0,
                      sessionSalt,
                      '单选题',
                    );
                    const picked = userState.problemMcqPicks[activeProblem.id];
                    const isAnswered = Boolean(picked);
                    const pickedCorrect =
                      isAnswered &&
                      Boolean(activeProblem.options.find((o) => o.label === picked)?.isCorrect);
                    const correctEntry = shuffled.entries.find((e) => e.item.isCorrect);
                    const pickedDisplay = picked ? shuffled.origToDisplay[picked] ?? picked : '';

                    return (
                      <div className="option-list">
                        {shuffled.entries.map(({ item: opt, originalKey, displayKey }) => {
                          const isPicked = picked === originalKey;
                          let cls = 'option-card';
                          if (isAnswered) cls += ' option-card--locked';
                          if (isAnswered && opt.isCorrect) cls += ' option-card--correct';
                          else if (isAnswered && isPicked && !opt.isCorrect) cls += ' option-card--wrong';
                          return (
                            <button
                              key={`${originalKey}-${displayKey}`}
                              type="button"
                              className={cls}
                              disabled={isAnswered}
                              data-user-picked={isPicked ? 'true' : 'false'}
                              onClick={() =>
                                onPracticeMcqPick(activeProblem.id, originalKey, opt.isCorrect)
                              }
                            >
                              <span className="option-card__bubble">{displayKey}</span>
                              <span className="option-card__text">
                                <RichInline text={opt.optionText} />
                              </span>
                              {isAnswered && opt.isCorrect && (
                                <span className="option-card__status option-card__status--ok">
                                  <CheckCircle2 size={18} aria-hidden="true" />
                                </span>
                              )}
                              {isAnswered && isPicked && !opt.isCorrect && (
                                <span className="option-card__status option-card__status--err">
                                  <XCircle size={18} aria-hidden="true" />
                                </span>
                              )}
                            </button>
                          );
                        })}

                        {isAnswered && (
                          <div className="option-lock-bar" role="status">
                            <span
                              className={
                                pickedCorrect ? 'badge badge--success' : 'badge badge--error'
                              }
                            >
                              {pickedCorrect
                                ? `本题已判对锁定（本轮选 ${pickedDisplay}${
                                    shuffled.isShuffled && correctEntry
                                      ? ` · 原卷 ${correctEntry.originalKey}`
                                      : ''
                                  }）`
                                : `本题已判错锁定（你选 ${pickedDisplay} · 正确为本轮 ${
                                    correctEntry?.displayKey ?? ''
                                  }${
                                    shuffled.isShuffled && correctEntry
                                      ? ` / 原卷 ${correctEntry.originalKey}`
                                      : ''
                                  }）`}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })() : (
                    <div className="practice-draft-wrap">
                      <label htmlFor={`draft-${activeProblem.id}`} className="visually-hidden">
                        写下你的解题草稿或伪代码
                      </label>
                      <textarea
                        id={`draft-${activeProblem.id}`}
                        className="textarea"
                        rows={5}
                        placeholder="先在这里写出关键公式、填空代码、栈状态表或伪代码思路，再点「提交核对标准答案」…"
                        value={userState.problemDrafts[activeProblem.id] ?? ''}
                        onChange={(e) => onPracticeDraftChange(activeProblem.id, e.target.value)}
                      />
                      <div className="practice-draft-actions">
                        <button
                          type="button"
                          className="btn btn--primary btn--sm"
                          onClick={() => {
                            setPracticeSubmittedMap((m) => ({ ...m, [activeProblem.id]: true }));
                            setPracticeShowFullMap((m) => ({ ...m, [activeProblem.id]: true }));
                          }}
                        >
                          <Eye size={14} aria-hidden="true" />
                          <span>提交并核对标准解答</span>
                        </button>
                        <div className="btn-group">
                          <span className="section-hint">自评：</span>
                          {(['mastered', 'fuzzy', 'missed'] as SelfRating[]).map((r) => (
                            <button
                              key={r}
                              type="button"
                              className={
                                userState.problemRatings[activeProblem.id] === r
                                  ? 'chip chip--active chip--sm'
                                  : 'chip chip--sm'
                              }
                              onClick={() => onPracticeRate(activeProblem.id, r)}
                            >
                              {RATING_LABELS[r]}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {renderProblemHistory(activeProblem)}
                </section>
              )}

              {/* Blind Mode Controls */}
              {studyMode === 'blind' && (
                <div className="blind-bar" role="region" aria-label="盲测揭晓控制">
                  <div className="btn-group">
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      disabled={revealedCount >= totalUnits}
                      onClick={() => setRevealedCount((c) => Math.min(totalUnits, c + 1))}
                    >
                      <StepForward size={14} aria-hidden="true" />
                      <span>
                        逐步揭晓（{Math.min(revealedCount, totalUnits)}/{totalUnits}）
                      </span>
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() => {
                        setRevealedCount(99);
                        setShowAnswerInBlind(true);
                      }}
                    >
                      <Eye size={14} aria-hidden="true" />
                      <span>全部显示</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost btn--sm"
                      onClick={() => {
                        setRevealedCount(0);
                        setShowAnswerInBlind(false);
                      }}
                    >
                      <EyeOff size={14} aria-hidden="true" />
                      <span>重新遮挡</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Walkthrough & Answers */}
              {showWalkthrough && (
                <div className={isBlindMasked ? 'blind-shell blind-shell--masked' : 'blind-shell'}>
                  {isBlindMasked && (
                    <div className="blind-overlay">
                      <button
                        type="button"
                        className="btn btn--primary"
                        onClick={() => {
                          setRevealedCount(1);
                          setShowAnswerInBlind(false);
                        }}
                      >
                        <Eye size={16} aria-hidden="true" />
                        <span>点击显示解析与答案</span>
                      </button>
                    </div>
                  )}

                  <div className={isBlindMasked ? 'blind-content blind-content--blur' : 'blind-content'}>
                    {/* 0. Per-Problem Interactive Visualization Suite */}
                    <QuestionVisualStudio
                      key={`pw-qviz-${activeProblem.id}`}
                      question={problemToVisualInput(activeProblem)}
                    />

                    {/* 1. Triggers */}
                    {activeProblem.triggers.length > 0 && (
                      <section className="content-section" aria-label="审题触发信号">
                        <div className="content-section__head">
                          <h3>审题触发信号</h3>
                        </div>
                        <div className="trigger-grid">
                          {activeProblem.triggers.map((t, idx) => (
                            <div key={idx} className="trigger-card">
                              <div className="trigger-pair">
                                <span className="trigger-pair__cue">「{t.stemClause}」</span>
                                <ArrowRight size={13} className="trigger-pair__arrow" aria-hidden="true" />
                                <span className="badge badge--accent">{t.knowledgePoint}</span>
                              </div>
                              <p className="trigger-card__why">
                                <RichInline text={t.why} />
                              </p>
                              <LocatorBar locator={t.locator} onOpenContext={onOpenContext} />
                            </div>
                          ))}
                        </div>
                      </section>
                    )}

                    {/* 2. Option-by-option Elimination (MCQ) */}
                    {activeProblem.type === 'mcq' && activeProblem.options && (
                      <section className="content-section" aria-label="逐项排除与考点拆解">
                        <div className="content-section__head">
                          <h3>逐项排除</h3>
                        </div>
                        <div className="elim-stack">
                          {activeProblem.options
                            .slice(0, Math.max(1, revealedCount))
                            .map((opt) => (
                              <article
                                key={opt.label}
                                className={
                                  opt.isCorrect ? 'elim-card elim-card--correct' : 'elim-card'
                                }
                              >
                                <header className="elim-card__head">
                                  <div className="elim-card__title">
                                    <span className="option-card__bubble option-card__bubble--sm">
                                      {opt.label}
                                    </span>
                                    <strong>
                                      <RichInline text={opt.optionText} />
                                    </strong>
                                  </div>
                                  <span
                                    className={
                                      opt.isCorrect ? 'badge badge--success' : 'badge badge--error'
                                    }
                                  >
                                    {opt.isCorrect ? '正确 ✓' : '排除 ✕'} · {opt.examReadyVerdict}
                                  </span>
                                </header>
                                <p className="elim-card__body">
                                  <RichInline text={opt.teacherWalkthrough} />
                                </p>
                                <div className="margin-callout">
                                  <strong>旁批：</strong>
                                  <RichInline text={opt.marginNote} />
                                </div>
                                {opt.citations.map((c, ci) => (
                                  <VerbatimCitationBlock
                                    key={ci}
                                    citation={c}
                                    onOpenContext={onOpenContext}
                                  />
                                ))}
                              </article>
                            ))}
                        </div>
                      </section>
                    )}

                    {/* 3. Step-by-step Walkthrough with Interactive Step Player */}
                    {activeProblem.steps.length > 0 && (
                      <section className="content-section" aria-label="分步解题精讲">
                        <div className="stepper-bar">
                          <div className="stepper-bar__left">
                            <span className="badge badge--accent">辅导精讲</span>
                            <h3>{activeProblem.type === 'mcq' ? '核心推导逻辑' : '分步解题精讲'}</h3>
                            {activeProblem.steps.length > 1 && (
                              <div className="stepper-dots" role="tablist" aria-label="步骤进度指示">
                                {activeProblem.steps.map((s, idx) => (
                                  <button
                                    key={idx}
                                    type="button"
                                    role="tab"
                                    aria-selected={stepPlayerFocused && activeStepIdx === idx}
                                    aria-label={`跳至第 ${idx + 1} 步：${stripMarkdownPlain(s.title)}`}
                                    title={`第 ${idx + 1} 步：${stripMarkdownPlain(s.title)}`}
                                    className={
                                      stepPlayerFocused
                                        ? idx === activeStepIdx
                                          ? 'stepper-dot stepper-dot--active'
                                          : idx < activeStepIdx
                                            ? 'stepper-dot stepper-dot--done'
                                            : 'stepper-dot'
                                        : 'stepper-dot stepper-dot--done'
                                    }
                                    onClick={() => {
                                      setStepPlayerFocused(true);
                                      setActiveStepIdx(idx);
                                    }}
                                  />
                                ))}
                              </div>
                            )}
                          </div>

                          {activeProblem.steps.length > 1 && (
                            <div className="btn-group">
                              <span className="pager-count num">
                                步骤 {stepPlayerFocused ? activeStepIdx + 1 : activeProblem.steps.length} /{' '}
                                {activeProblem.steps.length}
                              </span>
                              <button
                                type="button"
                                className="btn btn--secondary btn--xs"
                                disabled={!stepPlayerFocused || activeStepIdx <= 0}
                                onClick={() => setActiveStepIdx((i) => Math.max(0, i - 1))}
                              >
                                <ArrowLeft size={13} aria-hidden="true" />
                                <span>上一步</span>
                              </button>
                              <button
                                type="button"
                                className="btn btn--secondary btn--xs"
                                disabled={
                                  stepPlayerFocused && activeStepIdx >= activeProblem.steps.length - 1
                                }
                                onClick={() => {
                                  if (!stepPlayerFocused) {
                                    setStepPlayerFocused(true);
                                    setActiveStepIdx(0);
                                  } else {
                                    setActiveStepIdx((i) =>
                                      Math.min(activeProblem.steps.length - 1, i + 1),
                                    );
                                  }
                                }}
                              >
                                <span>下一步</span>
                                <ArrowRight size={13} aria-hidden="true" />
                              </button>
                              <button
                                type="button"
                                className="btn btn--ghost btn--xs"
                                onClick={() => {
                                  if (stepPlayerFocused && activeStepIdx === 0) {
                                    setStepPlayerFocused(false);
                                  } else {
                                    setStepPlayerFocused(true);
                                    setActiveStepIdx(0);
                                  }
                                }}
                              >
                                <RotateCcw size={13} aria-hidden="true" />
                                <span>{stepPlayerFocused ? '显示全部' : '从头演练'}</span>
                              </button>
                            </div>
                          )}
                        </div>

                        <div className="step-stack">
                          {activeProblem.steps
                            .slice(0, studyMode === 'blind' ? Math.max(1, revealedCount) : activeProblem.steps.length)
                            .map((st, idx) => {
                              const isCurrent = stepPlayerFocused && idx === activeStepIdx;
                              const isFinished = stepPlayerFocused && idx < activeStepIdx;
                              const isFuture = stepPlayerFocused && idx > activeStepIdx;
                              return (
                                <article
                                  key={idx}
                                  className={[
                                    'role-card role-card--guide step-card',
                                    isCurrent ? 'step-card--current' : '',
                                    isFinished ? 'step-card--done' : '',
                                    isFuture ? 'step-card--upcoming' : '',
                                  ]
                                    .filter(Boolean)
                                    .join(' ')}
                                  onClick={() => {
                                    if (stepPlayerFocused) setActiveStepIdx(idx);
                                  }}
                                >
                                  <header className="step-card__head">
                                    <div className="step-card__title-wrap">
                                      <span className="step-index num">{idx + 1}</span>
                                      <strong>
                                        <RichInline text={st.title} />
                                      </strong>
                                    </div>
                                    <span className="badge">
                                      {st.kind === 'textbook'
                                        ? '教材原话'
                                        : st.kind === 'ppt_priority'
                                          ? 'PPT 核心'
                                          : st.derivedFromDefinition ?? '严格推导'}
                                    </span>
                                  </header>
                                  <div className="step-card__body">
                                    <RichExamContent markdown={st.teacherWalkthrough} />
                                  </div>
                                  <div className="margin-callout">
                                    <Sparkles size={13} aria-hidden="true" />
                                    <span>
                                      <strong>考场速记：</strong>
                                      <RichInline text={st.marginNote} />
                                    </span>
                                  </div>
                                  {st.citations.map((c, ci) => (
                                    <VerbatimCitationBlock
                                      key={ci}
                                      citation={c}
                                      onOpenContext={onOpenContext}
                                    />
                                  ))}
                                </article>
                              );
                            })}
                        </div>
                      </section>
                    )}

                    {/* 4. Exam-Ready Model Answer (Success-Soft Card) */}
                    {(studyMode !== 'blind' || showAnswerInBlind || revealedCount >= totalUnits) && (
                      <section className="content-section" aria-label="考场标准满分答案">
                        <div className="role-card role-card--answer">
                          <div className="role-card__meta">
                            <span className="badge badge--success">标准答案 · 考场满分模板</span>
                            <button
                              type="button"
                              className="btn btn--ghost btn--xs"
                              onClick={() => handleCopyBlock('ans', activeProblem.examReadyAnswer)}
                            >
                              {copiedWhich === 'ans' ? <Check size={13} /> : <Copy size={13} />}
                              <span>{copiedWhich === 'ans' ? '已复制答案' : '复制标准答案'}</span>
                            </button>
                          </div>

                          <RichExamContent markdown={activeProblem.examReadyAnswer} />
                        </div>

                        {/* Verbatim Textbook Golden-Amber Highlight & [批] Margin Note Cards (Un-truncated Multi-Concept Group) */}
                        {(() => {
                          let pairs: TextbookMarginAnchorData[] = [];
                          if (activeProblem.marginCards && activeProblem.marginCards.length > 0) {
                            pairs = activeProblem.marginCards.map((mc) => ({
                              corpusId: mc.corpusId,
                              page: mc.page,
                              paraIndex: mc.paraIndex,
                              section: mc.section,
                              chapter: mc.chapter,
                              searchPrefix: mc.searchPrefix,
                              fullText: mc.fullText,
                              highlight: mc.highlight || mc.searchPrefix,
                              marginNote: mc.marginNote,
                              priorityTag: mc.priorityTag,
                              focusTag: mc.focusTag,
                              generalNote: mc.generalNote,
                              optionKey: mc.optionKey,
                              optionVerdict: mc.optionVerdict,
                            }));
                          } else {
                            const seen = new Set<string>();
                            for (const st of activeProblem.steps) {
                              for (const c of st.citations) {
                                if (!c.corpusId || seen.has(c.corpusId) || !c.fullText) continue;
                                seen.add(c.corpusId);
                                pairs.push({
                                  corpusId: c.corpusId,
                                  page: c.page,
                                  paraIndex: c.paraIndex,
                                  section: c.section,
                                  chapter: c.chapter,
                                  searchPrefix: c.searchPrefix,
                                  fullText: c.fullText,
                                  highlight: c.quote || c.searchPrefix,
                                  marginNote: st.marginNote,
                                });
                              }
                            }
                            if (pairs.length === 0 && activeProblem.options) {
                              for (const opt of activeProblem.options) {
                                for (const c of opt.citations) {
                                  if (!c.corpusId || seen.has(c.corpusId) || !c.fullText) continue;
                                  seen.add(c.corpusId);
                                  pairs.push({
                                    corpusId: c.corpusId,
                                    page: c.page,
                                    paraIndex: c.paraIndex,
                                    section: c.section,
                                    chapter: c.chapter,
                                    searchPrefix: c.searchPrefix,
                                    fullText: c.fullText,
                                    highlight: c.quote || c.searchPrefix,
                                    marginNote: opt.marginNote,
                                  });
                                }
                              }
                            }
                          }
                          if (pairs.length === 0) return null;
                          const hasNextProb = activeIndex < visibleProblems.length - 1;
                          return (
                            <TextbookMarginCardGroup
                              key={activeProblem.id}
                              anchors={pairs}
                              idPrefix={`prob-${activeProblem.id}`}
                              userState={userState}
                              onToggleChecked={onToggleChecked}
                              onUpdateCustomNote={onUpdateCustomNote}
                              onOpenContext={onOpenContext}
                              finishNextLabel="勾完跳下一题"
                              onFinishGroupNext={
                                hasNextProb
                                  ? () => {
                                      onSelectProblem(visibleProblems[activeIndex + 1].id);
                                      window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }
                                  : undefined
                              }
                            />
                          );
                        })()}

                        <div className="recap-grid">
                          <div className="recap-item">
                            <span className="recap-item__label">一句话核心</span>
                            <p>
                              <RichInline text={activeProblem.closingRecap.oneSentenceCore} />
                            </p>
                          </div>
                          <div className="recap-item">
                            <span className="recap-item__label">防坑条件</span>
                            <p>
                              <RichInline text={activeProblem.closingRecap.keyConditions} />
                            </p>
                          </div>
                          <div className="recap-item">
                            <span className="recap-item__label">触发情景</span>
                            <p>
                              <RichInline text={activeProblem.closingRecap.whyTriggered} />
                            </p>
                          </div>
                        </div>

                        {activeProblem.annotationBundle.length > 0 && (
                          <div className="bundle-checklist">
                            {activeProblem.annotationBundle.map((b) => {
                              const checked = Boolean(userState.checkedIds[b.id]);
                              return (
                                <label
                                  key={b.id}
                                  className={checked ? 'check-pill check-pill--checked' : 'check-pill'}
                                >
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => onToggleChecked(b.id)}
                                  />
                                  <span className="check-pill__box" aria-hidden="true">
                                    {checked && <Check size={12} />}
                                  </span>
                                  <span>
                                    [{b.sourceTag}] <RichInline text={b.note} />
                                  </span>
                                </label>
                              );
                            })}
                          </div>
                        )}
                      </section>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>

      <MobileSheet
        open={mobileRailOpen}
        title={`真题精讲目录（${visibleProblems.length}）`}
        onClose={() => setMobileRailOpen(false)}
      >
        {renderSidebarBody(() => setMobileRailOpen(false))}
      </MobileSheet>
    </div>
  );
}
