import { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Eye,
  EyeOff,
  Flame,
  Layers,
  Play,
  Shuffle,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import type {
  MockExamDataset,
  MockPracticeState,
  MockQuestion,
  UserAnnotationState,
} from '../types';
import type { StudyCardSummary, StudyProblemSummary } from '../data/studyIndex.generated';
import {
  EXAM_STYLE_PATTERNS,
  RELATED_STYLE_TRACKS,
  TEACHER_CORE_ITEMS,
  TEACHER_CORE_PAPER_ID,
  TEACHER_RELATED_CALC_IDS,
  TEACHER_RELATED_CALC_PAPER_ID,
  TEACHER_RELATED_OBJ_IDS,
  TEACHER_RELATED_OBJ_PAPER_ID,
} from '../data/teacherFocusData';
import { RichExamContent, RichInline } from './RichExamContent';
import { TextbookMarginCardGroup } from './TextbookMarginCard';
import { DiagramRenderer } from './InteractiveDiagrams';
import { copyQuestionScreenshotToClipboard } from '../utils/questionScreenshot';
import { ScrollStrip, SkeletonCards, ToastNotice } from './UiPrimitives';

type TeacherSubTab = 'core23' | 'related' | 'style';
type ChapterFilter = 'all' | 'ch2' | 'ch3' | 'ch4' | 'ch5' | 'ch6' | 'ch7';
type RelatedKindFilter = 'all' | 'calc' | 'objective';
type SelfRating = 'mastered' | 'fuzzy' | 'missed';

const CHAPTER_FILTERS: Array<{ id: ChapterFilter; label: string; count23: number }> = [
  { id: 'all', label: '全部章节', count23: 23 },
  { id: 'ch2', label: '第 2 章 · 三极管', count23: 5 },
  { id: 'ch3', label: '第 3 章 · 场效应管', count23: 3 },
  { id: 'ch4', label: '第 4 章 · 差分运放', count23: 3 },
  { id: 'ch5', label: '第 5 章 · 负反馈', count23: 5 },
  { id: 'ch6', label: '第 6 章 · 信号运算', count23: 3 },
  { id: 'ch7', label: '第 7 章 · 波形发生', count23: 4 },
];

const RATING_LABELS: Record<SelfRating, string> = {
  mastered: '已掌握',
  fuzzy: '有点模糊',
  missed: '不会待重刷',
};

interface TeacherFocusStudioProps {
  cardIndex: StudyCardSummary[];
  problemIndex: StudyProblemSummary[];
  userState: UserAnnotationState;
  mockPractice: MockPracticeState;
  mockDataset: MockExamDataset | null;
  mockLoading: boolean;
  mockError: string | null;
  onRetryMockLoad: () => void;
  onToggleChecked: (key: string, aliasKey?: string) => void;
  onUpdateCustomNote: (key: string, note: string, aliasKey?: string) => void;
  onOpenContext: (corpusId: string, highlight?: string) => void;
  onUpdateSelfNote: (dedupeKey: string, note: string) => void;
  onRecordSubjective: (
    dedupeKey: string,
    rating: SelfRating,
    mode: 'exam' | 'instant',
    round: number,
  ) => void;
  onRecordOptionSelect: (
    dedupeKey: string,
    optionKey: string,
    isMulti: boolean,
    instantGrade: boolean,
    answerKeys: string[] | undefined,
    round: number,
  ) => void;
  onSubmitMultiOption: (
    dedupeKey: string,
    answerKeys: string[] | undefined,
    round: number,
  ) => void;
  onJumpToPaper: (paperId: number, questionIdx?: number) => void;
  onJumpToTeacherCompose: () => void;
  onJumpToCard: (cardId: string) => void;
  onJumpToProblem: (problemId: string) => void;
  onSwitchToFeedback: () => void;
}

function isQuestionMastered(q: MockQuestion, ps: MockPracticeState): boolean {
  if (ps.selfRatings[q.dedupeKey] === 'mastered') return true;
  if (q.answerKeys && q.answerKeys.length > 0 && ps.submittedKeys[q.dedupeKey]) {
    const sel = [...(ps.selectedOptions[q.dedupeKey] ?? [])].sort().join('');
    const ans = [...q.answerKeys].sort().join('');
    if (sel && sel === ans) return true;
  }
  return Boolean(ps.doneKeys[q.dedupeKey]);
}

function renderMarginAnchors(
  q: MockQuestion,
  idPrefix: string,
  userState: UserAnnotationState,
  onToggleChecked: (key: string, aliasKey?: string) => void,
  onUpdateCustomNote: (key: string, note: string, aliasKey?: string) => void,
  onOpenContext: (corpusId: string, highlight?: string) => void,
) {
  const richAnchors = q.anchors
    .filter((a) => Boolean(a.fullText && a.marginNote))
    .map((anc) => ({
      corpusId: anc.corpusId,
      page: anc.page,
      paraIndex: anc.paraIndex,
      section: anc.section,
      chapter: anc.chapter,
      searchPrefix: anc.searchPrefix,
      fullText: anc.fullText!,
      highlight: anc.highlight || anc.searchPrefix,
      marginNote: anc.marginNote!,
      priorityTag: anc.priorityTag,
      focusTag: anc.focusTag,
      generalNote: anc.generalNote,
      optionKey: anc.optionKey,
      optionVerdict: anc.optionVerdict,
    }));
  if (richAnchors.length === 0) return null;
  return (
    <TextbookMarginCardGroup
      anchors={richAnchors}
      idPrefix={idPrefix}
      userState={userState}
      onToggleChecked={onToggleChecked}
      onUpdateCustomNote={onUpdateCustomNote}
      onOpenContext={onOpenContext}
      heading="教材原文金橙色定位与书旁批注"
    />
  );
}

export function TeacherFocusStudio({
  cardIndex,
  problemIndex,
  userState,
  mockPractice,
  mockDataset,
  mockLoading,
  mockError,
  onRetryMockLoad,
  onToggleChecked,
  onUpdateCustomNote,
  onOpenContext,
  onUpdateSelfNote,
  onRecordSubjective,
  onRecordOptionSelect,
  onSubmitMultiOption,
  onJumpToPaper,
  onJumpToTeacherCompose,
  onJumpToCard,
  onJumpToProblem,
  onSwitchToFeedback,
}: TeacherFocusStudioProps) {
  const [subTab, setSubTab] = useState<TeacherSubTab>('core23');
  const [chapterFilter, setChapterFilter] = useState<ChapterFilter>('all');
  const [relatedChapter, setRelatedChapter] = useState<ChapterFilter>('all');
  const [relatedKind, setRelatedKind] = useState<RelatedKindFilter>('all');
  const [relatedTargetCode, setRelatedTargetCode] = useState<string>('all');
  const [revealedMap, setRevealedMap] = useState<Record<string, boolean>>({});
  const [capturingId, setCapturingId] = useState<string | null>(null);
  const [copiedShotId, setCopiedShotId] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const captureRefs = useRef<Record<string, HTMLElement | null>>({});

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2300);
  };

  const qById = useMemo(() => {
    const m = new Map<string, MockQuestion>();
    mockDataset?.questions.forEach((q) => m.set(q.id, q));
    return m;
  }, [mockDataset]);

  const cardById = useMemo(() => {
    const m = new Map<string, StudyCardSummary>();
    cardIndex.forEach((c) => m.set(c.id, c));
    return m;
  }, [cardIndex]);

  const probById = useMemo(() => {
    const m = new Map<string, StudyProblemSummary>();
    problemIndex.forEach((p) => m.set(p.id, p));
    return m;
  }, [problemIndex]);

  const progressStats = useMemo(() => {
    let coreDone = 0;
    for (const item of TEACHER_CORE_ITEMS) {
      const q = qById.get(item.questionId);
      if (q && isQuestionMastered(q, mockPractice)) coreDone += 1;
    }
    let calcDone = 0;
    for (const id of TEACHER_RELATED_CALC_IDS) {
      const q = qById.get(id);
      if (q && isQuestionMastered(q, mockPractice)) calcDone += 1;
    }
    let objDone = 0;
    for (const id of TEACHER_RELATED_OBJ_IDS) {
      const q = qById.get(id);
      if (q && isQuestionMastered(q, mockPractice)) objDone += 1;
    }
    return {
      coreDone,
      coreTotal: TEACHER_CORE_ITEMS.length,
      calcDone,
      calcTotal: TEACHER_RELATED_CALC_IDS.length,
      objDone,
      objTotal: TEACHER_RELATED_OBJ_IDS.length,
      relatedTotal: TEACHER_RELATED_CALC_IDS.length + TEACHER_RELATED_OBJ_IDS.length,
    };
  }, [qById, mockPractice]);

  const visibleCoreItems = useMemo(() => {
    if (chapterFilter === 'all') return TEACHER_CORE_ITEMS;
    return TEACHER_CORE_ITEMS.filter((it) => it.chapterId === chapterFilter);
  }, [chapterFilter]);

  const visibleTracks = useMemo(() => {
    return RELATED_STYLE_TRACKS.filter(
      (tr) => relatedChapter === 'all' || tr.chapterId === relatedChapter,
    )
      .map((tr) => ({
        ...tr,
        filteredItems: tr.items.filter((it) => {
          if (relatedKind !== 'all' && it.kind !== relatedKind) return false;
          if (relatedTargetCode !== 'all' && !it.targetCodes.includes(relatedTargetCode)) return false;
          return true;
        }),
      }))
      .filter((tr) => tr.filteredItems.length > 0);
  }, [relatedChapter, relatedKind, relatedTargetCode]);

  const handleCaptureQuestion = (q: MockQuestion, headerMeta: string, filePrefix: string) => {
    const el = captureRefs.current[q.id];
    if (!el) return;
    const hasOptions = q.options.length > 0;
    const sel = [...(mockPractice.selectedOptions[q.dedupeKey] ?? [])].sort();
    const draft = mockPractice.selfNotes[q.dedupeKey] ?? '';

    const userAnswerSummary = hasOptions
      ? sel.length > 0
        ? sel.join('、')
        : '尚未选择'
      : draft.trim()
        ? '见上方作答区'
        : '尚未填写作答';

    setCapturingId(q.id);
    void copyQuestionScreenshotToClipboard({
      sourceElements: [el],
      headerMeta,
      fileName: `${filePrefix}_${q.id}_题目与作答`,
      userAnswerSummary,
      userDraftText: hasOptions ? undefined : draft,
    })
      .then((res) => {
        setCopiedShotId(q.id);
        showToast(
          res.mode === 'clipboard'
            ? '已复制题目与作答截图到剪贴板，直接 Ctrl+V 即可粘贴'
            : '当前环境限制剪贴板写入，已自动下载高清 PNG 截图',
        );
        window.setTimeout(() => {
          setCopiedShotId((cur) => (cur === q.id ? null : cur));
        }, 2200);
      })
      .catch(() => {
        showToast('截图生成失败，请稍后重试');
      })
      .finally(() => {
        setCapturingId((cur) => (cur === q.id ? null : cur));
      });
  };

  const handleJumpRelatedForCode = (code: string, chapterId: ChapterFilter) => {
    setRelatedChapter(chapterId);
    setRelatedKind('all');
    setRelatedTargetCode(code);
    setSubTab('related');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const scrollToCoreCard = (code: string) => {
    if (chapterFilter !== 'all') {
      const target = TEACHER_CORE_ITEMS.find((i) => i.code === code);
      if (target && target.chapterId !== chapterFilter) {
        setChapterFilter('all');
      }
    }
    window.setTimeout(() => {
      document.getElementById(`teacher-core-${code}`)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 40);
  };

  if (mockLoading && !mockDataset) {
    return (
      <section className="tf-studio">
        <SkeletonCards count={4} label="正在载入老师强调 23 题与高度相关题专题" />
      </section>
    );
  }

  if (mockError || !mockDataset) {
    return (
      <section className="tf-studio">
        <div className="fb-panel">
          <h2 className="fb-panel__title">专题题库载入失败</h2>
          <p className="fb-panel__sub">{mockError ?? '未能获取题库数据，请重试加载。'}</p>
          <button type="button" className="btn btn--primary btn--sm" onClick={onRetryMockLoad}>
            重新加载专题题库
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="tf-studio" aria-label="老师强调 23 题与高度相关题专题工作台">
      <ToastNotice message={toastMsg} />

      {/* ==================== Hero Command Banner ==================== */}
      <div className="fb-sprint-hero">
        <div className="fb-sprint-hero__top">
          <div className="fb-sprint-hero__title-wrap">
            <span className="fb-sprint-stamp" aria-hidden="true">23题</span>
            <div>
              <div className="fb-sprint-eyebrow">
                <Flame size={14} aria-hidden="true" />
                <span>老师考前专门强调 · 第 2 至第 7 章考卷风向专题</span>
              </div>
              <h1 className="fb-sprint-title">老师重点 23 题与同风格高度相关题专题</h1>
            </div>
          </div>

          <div className="fb-sprint-hero__actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onJumpToPaper(TEACHER_CORE_PAPER_ID, 0)}
            >
              <Play size={15} aria-hidden="true" />
              <span>刷老师强调 23 题卷</span>
            </button>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => onJumpToPaper(TEACHER_RELATED_CALC_PAPER_ID, 0)}
            >
              <Layers size={15} aria-hidden="true" />
              <span>刷同风格大题 49 题</span>
            </button>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={onJumpToTeacherCompose}
            >
              <Shuffle size={15} aria-hidden="true" />
              <span>按此风格组 100 分卷</span>
            </button>
          </div>
        </div>

        <p className="tf-hero-desc">
          完整独立收录老师点名的 23 道教材核心习题，涵盖 2-6 至 2-10、3-7、3-10、3-12、4-5、4-7、4-9、5-4、5-5、5-7 至 5-9、6-7、6-13、6-16 与 7-4、7-6、7-10、7-13，并从全库筛选出 112 道同解法、同电路结构的高度相关大题与客观题，每题均可原地作答、无剧透截图与展开金橙色教材批注。
        </p>

        {/* 4 Live KPI Progress Cards */}
        <div className="fb-sprint-kpis">
          <div className="fb-kpi-card">
            <span className="fb-kpi-card__label">老师强调核心原题</span>
            <strong className="fb-kpi-card__val num">
              {progressStats.coreDone} / {progressStats.coreTotal} 题
            </strong>
            <div className="fb-kpi-bar">
              <div
                className="fb-kpi-bar__fill"
                style={{
                  width: `${Math.round((progressStats.coreDone / Math.max(1, progressStats.coreTotal)) * 100)}%`,
                }}
              />
            </div>
          </div>

          <div className="fb-kpi-card">
            <span className="fb-kpi-card__label">同风格高度相关大题</span>
            <strong className="fb-kpi-card__val num">
              {progressStats.calcDone} / {progressStats.calcTotal} 题
            </strong>
            <div className="fb-kpi-bar">
              <div
                className="fb-kpi-bar__fill"
                style={{
                  width: `${Math.round((progressStats.calcDone / Math.max(1, progressStats.calcTotal)) * 100)}%`,
                }}
              />
            </div>
          </div>

          <div className="fb-kpi-card">
            <span className="fb-kpi-card__label">同考点客观速判题</span>
            <strong className="fb-kpi-card__val num">
              {progressStats.objDone} / {progressStats.objTotal} 题
            </strong>
            <div className="fb-kpi-bar">
              <div
                className="fb-kpi-bar__fill"
                style={{
                  width: `${Math.round((progressStats.objDone / Math.max(1, progressStats.objTotal)) * 100)}%`,
                }}
              />
            </div>
          </div>

          <div className="fb-kpi-card">
            <span className="fb-kpi-card__label">覆盖章节与总题量</span>
            <strong className="fb-kpi-card__val num">
              第 2–7 章 · {progressStats.coreTotal + progressStats.relatedTotal} 题
            </strong>
            <span className="fb-kpi-card__sub">含 23 题原题与 112 题高度关联题</span>
          </div>
        </div>

        {/* Sub-tab Switcher */}
        <div className="fb-subtabs" role="tablist" aria-label="老师重点专题分栏">
          <button
            type="button"
            role="tab"
            className={subTab === 'core23' ? 'fb-subtab fb-subtab--active' : 'fb-subtab'}
            aria-selected={subTab === 'core23'}
            onClick={() => setSubTab('core23')}
          >
            <Award size={15} aria-hidden="true" />
            <span>专题一 · 老师强调 23 题</span>
          </button>
          <button
            type="button"
            role="tab"
            className={subTab === 'related' ? 'fb-subtab fb-subtab--active' : 'fb-subtab'}
            aria-selected={subTab === 'related'}
            onClick={() => setSubTab('related')}
          >
            <Layers size={15} aria-hidden="true" />
            <span>专题二 · 高度相关题 {progressStats.relatedTotal} 题</span>
          </button>
          <button
            type="button"
            role="tab"
            className={subTab === 'style' ? 'fb-subtab fb-subtab--active' : 'fb-subtab'}
            aria-selected={subTab === 'style'}
            onClick={() => setSubTab('style')}
          >
            <Compass size={15} aria-hidden="true" />
            <span>考卷风格拆解与同风组卷</span>
          </button>
        </div>
      </div>

      {/* ==================== TAB 1: Teacher Core 23 Problems ==================== */}
      {subTab === 'core23' && (
        <div className="fb-sprint-body">
          {/* Quick Index Matrix & Chapter Filter */}
          <div className="fb-panel">
            <div className="fb-panel__head">
              <div>
                <h2 className="fb-panel__title">23 道必刷原题速查总表</h2>
                <p className="fb-panel__sub">
                  点击任意题号直接定位到对应题目卡片，已自评掌握的题号自动标记深绿底色。
                </p>
              </div>
              <div className="btn-group">
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => onJumpToPaper(TEACHER_CORE_PAPER_ID, 0)}
                >
                  <Play size={14} aria-hidden="true" />
                  <span>进入整套刷题模式</span>
                </button>
              </div>
            </div>

            <div className="tf-code-matrix" aria-label="23 道原题快速跳转">
              {TEACHER_CORE_ITEMS.map((item) => {
                const q = qById.get(item.questionId);
                const rating = q ? mockPractice.selfRatings[q.dedupeKey] : undefined;
                const mastered = q ? isQuestionMastered(q, mockPractice) : false;
                const cls = mastered
                  ? 'tf-code-pill tf-code-pill--ok'
                  : rating === 'missed'
                    ? 'tf-code-pill tf-code-pill--err'
                    : rating === 'fuzzy'
                      ? 'tf-code-pill tf-code-pill--warn'
                      : 'tf-code-pill';
                return (
                  <button
                    key={item.code}
                    type="button"
                    className={cls}
                    title={`习题 ${item.code} · ${item.archetype}`}
                    onClick={() => scrollToCoreCard(item.code)}
                  >
                    <span className="num">{item.code}</span>
                  </button>
                );
              })}
            </div>

            <ScrollStrip role="group" ariaLabel="按章节筛选老师重点原题" className="tf-filter-strip">
              {CHAPTER_FILTERS.map((cf) => (
                <button
                  key={cf.id}
                  type="button"
                  className={chapterFilter === cf.id ? 'chip chip--active chip--sm' : 'chip chip--sm'}
                  aria-pressed={chapterFilter === cf.id}
                  onClick={() => setChapterFilter(cf.id)}
                >
                  {cf.label} <span className="num">{cf.count23}</span>
                </button>
              ))}
            </ScrollStrip>
          </div>

          {/* 23 Full Interactive Cards */}
          <div className="tf-card-stack">
            {visibleCoreItems.map((item) => {
              const q = qById.get(item.questionId);
              if (!q) return null;
              const paperIdx = TEACHER_CORE_ITEMS.findIndex((x) => x.code === item.code);
              const isRevealed = Boolean(revealedMap[q.id]);
              const rating = mockPractice.selfRatings[q.dedupeKey];
              const draft = mockPractice.selfNotes[q.dedupeKey] ?? '';

              return (
                <article
                  key={item.code}
                  id={`teacher-core-${item.code}`}
                  className="tf-q-card"
                >
                  <header className="tf-q-card__head">
                    <div className="badge-row">
                      <span className="badge badge--ink num">习题 {item.code}</span>
                      <span className="badge badge--accent">{item.chapterLabel}</span>
                      <span className="badge">{item.archetype}</span>
                      {rating && (
                        <span
                          className={
                            rating === 'mastered'
                              ? 'badge badge--success'
                              : rating === 'fuzzy'
                                ? 'badge badge--warning'
                                : 'badge badge--error'
                          }
                        >
                          {RATING_LABELS[rating]}
                        </span>
                      )}
                    </div>
                    <div className="btn-group">
                      <button
                        type="button"
                        className="btn btn--secondary btn--xs"
                        disabled={capturingId === q.id}
                        title="截取题干、电路图与你的作答草稿，不含答案解析，直接写入剪贴板"
                        onClick={() =>
                          handleCaptureQuestion(
                            q,
                            `老师重点专题 · 习题 ${item.code} · ${item.chapterLabel}`,
                            `老师重点_习题${item.code}`,
                          )
                        }
                      >
                        {copiedShotId === q.id ? (
                          <Check size={13} aria-hidden="true" />
                        ) : (
                          <Camera size={13} aria-hidden="true" />
                        )}
                        <span>
                          {capturingId === q.id
                            ? '截图中…'
                            : copiedShotId === q.id
                              ? '已复制截图'
                              : '截图题目'}
                        </span>
                      </button>
                      <button
                        type="button"
                        className="btn btn--secondary btn--xs"
                        onClick={() => handleJumpRelatedForCode(item.code, item.chapterId)}
                      >
                        <Layers size={13} aria-hidden="true" />
                        <span>相关题 {item.relatedIds.length} 道</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn--ghost btn--xs"
                        onClick={() => onJumpToPaper(TEACHER_CORE_PAPER_ID, paperIdx)}
                      >
                        <Play size={12} aria-hidden="true" />
                        <span>单题刷题</span>
                      </button>
                    </div>
                  </header>

                  {/* Spoiler-free capture region: stem + circuit + live draft */}
                  <div
                    ref={(el) => {
                      captureRefs.current[q.id] = el;
                    }}
                    className="tf-capture-zone"
                  >
                    <div className="role-card role-card--question">
                      <RichExamContent markdown={q.stemMarkdown} />
                      <DiagramRenderer type={q.diagramType} />
                    </div>

                    <div className="practice-draft-wrap">
                      <textarea
                        className="textarea"
                        rows={3}
                        placeholder="写下你的列式步骤、静态工作点或最终结论，点击上方「截图题目」可把题干、电路图与作答一并复制到剪贴板…"
                        value={draft}
                        onChange={(e) => onUpdateSelfNote(q.dedupeKey, e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Exam-style method & tip strip */}
                  <div className="tf-method-box">
                    <div className="tf-method-box__row">
                      <span className="tf-method-box__tag">考法骨架</span>
                      <div className="tf-method-box__text">
                        <RichInline text={item.methodSummary} />
                      </div>
                    </div>
                    <div className="tf-method-box__row">
                      <span className="tf-method-box__tag tf-method-box__tag--warn">易错提醒</span>
                      <div className="tf-method-box__text">
                        <RichInline text={item.examTip} />
                      </div>
                    </div>
                  </div>

                  {/* Action & Self-rating bar */}
                  <div className="tf-q-card__actions">
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      onClick={() =>
                        setRevealedMap((prev) => ({ ...prev, [q.id]: !isRevealed }))
                      }
                    >
                      {isRevealed ? (
                        <EyeOff size={14} aria-hidden="true" />
                      ) : (
                        <Eye size={14} aria-hidden="true" />
                      )}
                      <span>{isRevealed ? '收起标准答案与批注' : '查看标准答案与教材批注'}</span>
                    </button>

                    <div className="btn-group" role="group" aria-label="自评掌握度">
                      {(['mastered', 'fuzzy', 'missed'] as SelfRating[]).map((r) => (
                        <button
                          key={r}
                          type="button"
                          className={rating === r ? 'chip chip--active chip--sm' : 'chip chip--sm'}
                          aria-pressed={rating === r}
                          onClick={() => onRecordSubjective(q.dedupeKey, r, 'instant', 1)}
                        >
                          {RATING_LABELS[r]}
                        </button>
                      ))}
                    </div>

                    <div className="tf-q-card__links">
                      {item.cardIds.slice(0, 2).map((cid) => {
                        const c = cardById.get(cid);
                        if (!c) return null;
                        return (
                          <button
                            key={cid}
                            type="button"
                            className="btn btn--ghost btn--xs"
                            onClick={() => onJumpToCard(cid)}
                          >
                            <BookOpen size={12} aria-hidden="true" />
                            <span>考点卡 {c.id.replace('kc-', '')}</span>
                          </button>
                        );
                      })}
                      {item.problemIds.slice(0, 1).map((pid) => {
                        const p = probById.get(pid);
                        if (!p) return null;
                        return (
                          <button
                            key={pid}
                            type="button"
                            className="btn btn--ghost btn--xs"
                            onClick={() => onJumpToProblem(pid)}
                          >
                            <ClipboardCheck size={12} aria-hidden="true" />
                            <span>对应精讲</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Revealed Full Answer & Golden-Amber Textbook Margin Cards */}
                  {isRevealed && (
                    <div className="role-card role-card--guide">
                      <RichExamContent markdown={q.answerMarkdown} />
                      {renderMarginAnchors(
                        q,
                        `tf-core-${q.dedupeKey}`,
                        userState,
                        onToggleChecked,
                        onUpdateCustomNote,
                        onOpenContext,
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== TAB 2: Highly Related Exam-Style Topics ==================== */}
      {subTab === 'related' && (
        <div className="fb-sprint-body">
          <div className="fb-panel">
            <div className="fb-panel__head">
              <div>
                <h2 className="fb-panel__title">同风格高度相关题专题（6 大母题板块 · 共 112 题）</h2>
                <p className="fb-panel__sub">
                  每道题均按电路拓扑、求解方法和考场变式精准对标老师强调的 23 题，可原地作答、一键截图，或直接整套进入刷题工作台。
                </p>
              </div>
              <div className="btn-group">
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => onJumpToPaper(TEACHER_RELATED_CALC_PAPER_ID, 0)}
                >
                  <Play size={14} aria-hidden="true" />
                  <span>刷同风格大题卷 49 题</span>
                </button>
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  onClick={() => onJumpToPaper(TEACHER_RELATED_OBJ_PAPER_ID, 0)}
                >
                  <Sparkles size={14} aria-hidden="true" />
                  <span>刷同考点客观卷 63 题</span>
                </button>
              </div>
            </div>

            <div className="tf-related-filters">
              <ScrollStrip role="group" ariaLabel="按章节筛选高度相关题" className="tf-filter-strip">
                <button
                  type="button"
                  className={relatedChapter === 'all' ? 'chip chip--active chip--sm' : 'chip chip--sm'}
                  onClick={() => {
                    setRelatedChapter('all');
                    setRelatedTargetCode('all');
                  }}
                >
                  全部 6 大专题
                </button>
                {RELATED_STYLE_TRACKS.map((tr) => (
                  <button
                    key={tr.id}
                    type="button"
                    className={
                      relatedChapter === tr.chapterId ? 'chip chip--active chip--sm' : 'chip chip--sm'
                    }
                    onClick={() => {
                      setRelatedChapter(tr.chapterId);
                      setRelatedTargetCode('all');
                    }}
                  >
                    第 {tr.chapterNum} 章 <span className="num">{tr.items.length}</span>
                  </button>
                ))}
              </ScrollStrip>

              <div className="tf-related-filters__row">
                <div className="btn-group" role="group" aria-label="按题型筛选关联题">
                  {(
                    [
                      ['all', `全部关联题 ${progressStats.relatedTotal}`],
                      ['calc', `同风格大题与填空 ${progressStats.calcTotal}`],
                      ['objective', `同考点客观速判 ${progressStats.objTotal}`],
                    ] as Array<[RelatedKindFilter, string]>
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      className={relatedKind === id ? 'chip chip--active chip--sm' : 'chip chip--sm'}
                      aria-pressed={relatedKind === id}
                      onClick={() => setRelatedKind(id)}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {relatedTargetCode !== 'all' && (
                  <div className="btn-group">
                    <span className="badge badge--ink">当前仅看对标习题 {relatedTargetCode}</span>
                    <button
                      type="button"
                      className="btn btn--ghost btn--xs"
                      onClick={() => setRelatedTargetCode('all')}
                    >
                      显示该章全部关联题
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {visibleTracks.map((track) => (
            <div key={track.id} className="fb-panel">
              <div className="fb-panel__head">
                <div>
                  <div className="badge-row" style={{ marginBottom: '6px' }}>
                    <span className="badge badge--ink">第 {track.chapterNum} 章专题</span>
                    <span className="badge badge--accent num">
                      对标原题：{track.targetCodes.join(' · ')}
                    </span>
                    <span className="badge num">匹配 {track.filteredItems.length} 题</span>
                  </div>
                  <h2 className="fb-panel__title">{track.title}</h2>
                  <p className="fb-panel__sub">
                    <RichInline text={track.styleFocus} />
                  </p>
                </div>
                <div className="btn-group">
                  {track.targetCodes.map((code) => (
                    <button
                      key={code}
                      type="button"
                      className={
                        relatedTargetCode === code ? 'chip chip--active chip--sm num' : 'chip chip--sm num'
                      }
                      onClick={() =>
                        setRelatedTargetCode((cur) => (cur === code ? 'all' : code))
                      }
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>

              <div className="tf-card-stack">
                {track.filteredItems.map((rel) => {
                  const q = qById.get(rel.questionId);
                  if (!q) return null;
                  const isRevealed = Boolean(revealedMap[q.id]);
                  const hasOptions = q.options.length > 0;
                  const isMulti = q.type === '多选题';
                  const sel = mockPractice.selectedOptions[q.dedupeKey] ?? [];
                  const submitted = Boolean(mockPractice.submittedKeys[q.dedupeKey]);
                  const showGraded = submitted || isRevealed;
                  const draft = mockPractice.selfNotes[q.dedupeKey] ?? '';
                  const rating = mockPractice.selfRatings[q.dedupeKey];
                  const targetPaperId =
                    rel.kind === 'calc' ? TEACHER_RELATED_CALC_PAPER_ID : TEACHER_RELATED_OBJ_PAPER_ID;
                  const targetPaperIdx =
                    rel.kind === 'calc'
                      ? TEACHER_RELATED_CALC_IDS.indexOf(q.id)
                      : TEACHER_RELATED_OBJ_IDS.indexOf(q.id);

                  return (
                    <article key={q.id} className="tf-q-card tf-q-card--related">
                      <header className="tf-q-card__head">
                        <div className="badge-row">
                          <span className="badge badge--ink num">
                            对标 {rel.targetCodes.join(' / ')}
                          </span>
                          <span className="badge badge--accent">
                            {rel.kind === 'calc' ? '同风格大题' : '同考点客观题'}
                          </span>
                          <span className="badge">{q.type}</span>
                          {q.sourceLabel && <span className="badge">{q.sourceLabel}</span>}
                        </div>
                        <div className="btn-group">
                          <button
                            type="button"
                            className="btn btn--secondary btn--xs"
                            disabled={capturingId === q.id}
                            title="截取题干、电路图、选项与你的作答，不含答案解析，直接写入剪贴板"
                            onClick={() =>
                              handleCaptureQuestion(
                                q,
                                `高度相关专题 · 对标 ${rel.targetCodes.join('/')} · ${q.type}`,
                                `高度相关_${rel.targetCodes.join('_')}`,
                              )
                            }
                          >
                            {copiedShotId === q.id ? (
                              <Check size={13} aria-hidden="true" />
                            ) : (
                              <Camera size={13} aria-hidden="true" />
                            )}
                            <span>
                              {capturingId === q.id
                                ? '截图中…'
                                : copiedShotId === q.id
                                  ? '已复制截图'
                                  : '截图题目'}
                            </span>
                          </button>
                          {targetPaperIdx >= 0 && (
                            <button
                              type="button"
                              className="btn btn--ghost btn--xs"
                              onClick={() => onJumpToPaper(targetPaperId, targetPaperIdx)}
                            >
                              <Play size={12} aria-hidden="true" />
                              <span>刷题模式</span>
                            </button>
                          )}
                        </div>
                      </header>

                      <div className="tf-relation-note">
                        <strong>关联说明：</strong>
                        <RichInline text={rel.relationNote} />
                      </div>

                      {/* Spoiler-free capture region */}
                      <div
                        ref={(el) => {
                          captureRefs.current[q.id] = el;
                        }}
                        className="tf-capture-zone"
                      >
                        <div className="role-card role-card--question">
                          <RichExamContent markdown={q.stemMarkdown} />
                          <DiagramRenderer type={q.diagramType} />
                        </div>

                        {hasOptions ? (
                          <div className="option-list" role="group" aria-label="题目选项">
                            {q.options.map((opt) => {
                              const picked = sel.includes(opt.key);
                              const isKey = q.answerKeys?.includes(opt.key) ?? false;
                              let cls = 'option-card';
                              if (submitted) cls += ' option-card--locked';
                              if (showGraded && isKey) cls += ' option-card--correct';
                              else if (showGraded && picked && !isKey) cls += ' option-card--wrong';
                              else if (picked) cls += ' option-card--selected';

                              return (
                                <button
                                  key={opt.key}
                                  type="button"
                                  className={cls}
                                  disabled={submitted}
                                  aria-pressed={picked}
                                  data-user-picked={picked ? 'true' : 'false'}
                                  onClick={() =>
                                    onRecordOptionSelect(
                                      q.dedupeKey,
                                      opt.key,
                                      isMulti,
                                      true,
                                      q.answerKeys,
                                      1,
                                    )
                                  }
                                >
                                  <span className="option-card__bubble">{opt.key}</span>
                                  <span className="option-card__text">
                                    <RichInline text={opt.text} />
                                  </span>
                                  {showGraded && isKey && (
                                    <span className="option-card__status option-card__status--ok">
                                      <CheckCircle2 size={17} aria-hidden="true" />
                                    </span>
                                  )}
                                  {showGraded && picked && !isKey && (
                                    <span className="option-card__status option-card__status--err">
                                      <XCircle size={17} aria-hidden="true" />
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                            {isMulti && !submitted && (
                              <button
                                type="button"
                                className="btn btn--primary btn--sm"
                                style={{ alignSelf: 'flex-start' }}
                                data-shot-exclude="true"
                                disabled={sel.length === 0}
                                onClick={() => onSubmitMultiOption(q.dedupeKey, q.answerKeys, 1)}
                              >
                                提交多选答案
                              </button>
                            )}
                          </div>
                        ) : (
                          <div className="practice-draft-wrap">
                            <textarea
                              className="textarea"
                              rows={3}
                              placeholder="写下你的解题过程或结论，点击上方「截图题目」可直接把题目和作答复制到剪贴板…"
                              value={draft}
                              onChange={(e) => onUpdateSelfNote(q.dedupeKey, e.target.value)}
                            />
                          </div>
                        )}
                      </div>

                      <div className="tf-q-card__actions">
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          onClick={() =>
                            setRevealedMap((prev) => ({ ...prev, [q.id]: !isRevealed }))
                          }
                        >
                          {isRevealed ? (
                            <EyeOff size={14} aria-hidden="true" />
                          ) : (
                            <Eye size={14} aria-hidden="true" />
                          )}
                          <span>{isRevealed ? '收起解析与批注' : '查看解析与教材批注'}</span>
                        </button>

                        {!hasOptions && (
                          <div className="btn-group" role="group" aria-label="自评掌握度">
                            {(['mastered', 'fuzzy', 'missed'] as SelfRating[]).map((r) => (
                              <button
                                key={r}
                                type="button"
                                className={
                                  rating === r ? 'chip chip--active chip--sm' : 'chip chip--sm'
                                }
                                aria-pressed={rating === r}
                                onClick={() => onRecordSubjective(q.dedupeKey, r, 'instant', 1)}
                              >
                                {RATING_LABELS[r]}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {(isRevealed || (hasOptions && submitted)) && (
                        <div className="role-card role-card--guide">
                          <RichExamContent markdown={q.answerMarkdown} />
                          {renderMarginAnchors(
                            q,
                            `tf-rel-${q.dedupeKey}`,
                            userState,
                            onToggleChecked,
                            onUpdateCustomNote,
                            onOpenContext,
                          )}
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ==================== TAB 3: Exam Style Analysis & 100-Pt Composer ==================== */}
      {subTab === 'style' && (
        <div className="fb-sprint-body">
          {/* Chapter Distribution Table */}
          <div className="fb-panel">
            <div className="fb-panel__head">
              <div>
                <h2 className="fb-panel__title">一、老师强调 23 题的分章题量与考卷风格分布</h2>
                <p className="fb-panel__sub">
                  全部 23 题集中落在第 2 至第 7 章，且第 2 章三极管放大与第 5 章负反馈并列最多，构成计算大题主干。
                </p>
              </div>
              <button
                type="button"
                className="btn btn--primary btn--sm"
                onClick={onJumpToTeacherCompose}
              >
                <Shuffle size={14} aria-hidden="true" />
                <span>立即按此风格组 100 分卷</span>
              </button>
            </div>

            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>章节</th>
                    <th>老师强调原题</th>
                    <th>原题数</th>
                    <th>同风格大题</th>
                    <th>同考点客观题</th>
                    <th>核心考场能力要求</th>
                    <th>直达练习</th>
                  </tr>
                </thead>
                <tbody>
                  {RELATED_STYLE_TRACKS.map((tr) => {
                    const calcCnt = tr.items.filter((i) => i.kind === 'calc').length;
                    const objCnt = tr.items.filter((i) => i.kind === 'objective').length;
                    return (
                      <tr key={tr.id}>
                        <td><strong>第 {tr.chapterNum} 章</strong></td>
                        <td className="num"><strong>{tr.targetCodes.join('、')}</strong></td>
                        <td className="num">{tr.targetCodes.length} 题</td>
                        <td className="num">{calcCnt} 题</td>
                        <td className="num">{objCnt} 题</td>
                        <td><RichInline text={tr.styleFocus} /></td>
                        <td>
                          <button
                            type="button"
                            className="btn btn--secondary btn--xs"
                            onClick={() => {
                              setRelatedChapter(tr.chapterId);
                              setRelatedKind('all');
                              setRelatedTargetCode('all');
                              setSubTab('related');
                              window.scrollTo({ top: 0, behavior: 'smooth' });
                            }}
                          >
                            <span>看本章专题</span>
                            <ArrowRight size={12} aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* 6 Distilled Exam-Style Patterns */}
          <div className="fb-panel">
            <div className="fb-panel__head">
              <div>
                <h2 className="fb-panel__title">二、从 23 题提炼的 6 大考卷命题风格与解题清单</h2>
                <p className="fb-panel__sub">
                  期末大题极可能按这 6 类题型骨架换数或微调电路结构出题，考前逐项过关能显著降低陌生题失分率。
                </p>
              </div>
            </div>

            <div className="tf-pattern-grid">
              {EXAM_STYLE_PATTERNS.map((pat) => (
                <article key={pat.id} className="tf-pattern-card">
                  <div className="tf-pattern-card__head">
                    <span className="badge badge--ink">{pat.tag}</span>
                    <span className="badge badge--accent num">
                      对应：{pat.targetCodes.join(' · ')}
                    </span>
                  </div>
                  <h3 className="tf-pattern-card__title">{pat.title}</h3>
                  <p className="tf-pattern-card__desc">
                    <RichInline text={pat.description} />
                  </p>
                  <ul className="tf-pattern-card__list">
                    {pat.actionChecklist.map((line, i) => (
                      <li key={i}>
                        <RichInline text={line} />
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>

          {/* Direct Sprint Actions */}
          <div className="fb-panel">
            <div className="fb-panel__head">
              <div>
                <h2 className="fb-panel__title">三、三步考前实战刷题路径</h2>
                <p className="fb-panel__sub">
                  第一步逐题吃透 23 道原题，第二步刷完 112 道同风格大题与客观题，第三步用「老师重点风格 100 分组卷」做限时全真演练。
                </p>
              </div>
            </div>
            <div className="tf-action-grid">
              <div className="tf-action-tile">
                <span className="badge badge--ink">第一步</span>
                <h3>吃透老师强调 23 题</h3>
                <p>逐题独立推演并核对教材金橙色原句批注，保证 23 道母题全部熟练无误。</p>
                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  onClick={() => onJumpToPaper(TEACHER_CORE_PAPER_ID, 0)}
                >
                  <Play size={14} aria-hidden="true" />
                  <span>打开套卷 30 · 老师 23 题</span>
                </button>
              </div>

              <div className="tf-action-tile">
                <span className="badge badge--ink">第二步</span>
                <h3>扩展同风格大题与客观题</h3>
                <p>按 6 大章节专题刷完 49 道同解法大题与 63 道自动判分客观题，防止换数和变式失分。</p>
                <div className="btn-group">
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => onJumpToPaper(TEACHER_RELATED_CALC_PAPER_ID, 0)}
                  >
                    <span>套卷 31 · 49 大题</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={() => onJumpToPaper(TEACHER_RELATED_OBJ_PAPER_ID, 0)}
                  >
                    <span>套卷 32 · 63 客观</span>
                  </button>
                </div>
              </div>

              <div className="tf-action-tile">
                <span className="badge badge--ink">第三步</span>
                <h3>按此风格限时 100 分模考</h3>
                <p>20 道单选每题 2 分加 6 道同风格大题每题 10 分，第 5 章保持 30 分，每次重抽自动与前几套错开。</p>
                <div className="btn-group">
                  <button
                    type="button"
                    className="btn btn--primary btn--sm"
                    onClick={onJumpToTeacherCompose}
                  >
                    <Shuffle size={14} aria-hidden="true" />
                    <span>生成老师风格 100 分卷</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn--ghost btn--sm"
                    onClick={onSwitchToFeedback}
                  >
                    <Target size={14} aria-hidden="true" />
                    <span>去负反馈 30 分专项</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
