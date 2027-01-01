import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import {
  Camera,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  RotateCcw,
} from 'lucide-react';
import type { MockExamDataset, MockPracticeState, MockQuestion, UserAnnotationState } from '../types';
import {
  TEACHER_CORE_BY_QID,
  TEACHER_CORE_QUESTION_IDS,
  TEACHER_RELATED_CALC_IDS,
} from '../data/teacherFocusData';
import { getFormulasForQuestion } from '../utils/questionFormulaMatcher';
import { copyQuestionScreenshotToClipboard } from '../utils/questionScreenshot';
import { FocusedQuestionVisual } from './FocusedQuestionVisual';
import { FormulaSchematicCard } from './FormulaSchematicCard';
import {
  FORMULA_CHAPTER_LIST,
  MinimalFormulaStudio,
  type FormulaChapterId,
} from './MinimalFormulaStudio';
import { RichExamContent, RichInline } from './RichExamContent';
import { HighlightedText } from './VerbatimLocatorBar';
import { PAPER_CATEGORY_ORDER, resolvePaperCategory } from './UiPrimitives';

interface FocusedStudyStudioProps {
  dataset: MockExamDataset | null;
  loading: boolean;
  error: string | null;
  onRetryLoad: () => void;
  initialSubView?: 'practice' | 'formulas';
  appearanceControl: ReactNode;
  practiceState: MockPracticeState;
  userState: UserAnnotationState;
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
  onResetQuestionRound: (dedupeKey: string) => void;
  onUpdateSelfNote: (dedupeKey: string, note: string) => void;
  onToggleChecked: (tbKey: string, localKey?: string) => void;
  onOpenContext: (corpusId: string, highlight?: string) => void;
}

type DeckKey = string;

const STATIC_DECK_GROUPS: Array<{ group: string; items: Array<{ key: DeckKey; label: string }> }> = [
  {
    group: '期末高回报重点专题',
    items: [
      { key: 'paper:68', label: '2025 年总复习 PPT 全 16 页逐页精讲' },
      { key: 'paper:71', label: '2025 考场三题型改编专项卷 · 填空 / 选择 / 计算' },
      { key: 'paper:67', label: '广工 2024—2025A 期末真题卷 7大题100分' },
      { key: 'paper:69', label: '雨课堂课上习题 · 模电上课发的题目 74 题' },
      { key: 'paper:70', label: '雨课堂课前预习测验合集 89 题' },
      { key: 'teacher23', label: '老师重点 23 题' },
      { key: 'ch5', label: '第 5 章 负反馈专项 30 分核心' },
      { key: 'related49', label: '同风格计算大题 49 题' },
    ],
  },
  {
    group: '按章节逐章精刷',
    items: [
      { key: 'ch1', label: '第 1 章 半导体二极管' },
      { key: 'ch2', label: '第 2 章 三极管与放大电路' },
      { key: 'ch3', label: '第 3 章 场效应管' },
      { key: 'ch4', label: '第 4 章 差分放大与集成运放' },
      { key: 'ch6', label: '第 6 章 运放运算与比较器' },
      { key: 'ch7', label: '第 7 章 波形发生电路' },
      { key: 'ch8', label: '第 8 章 功率放大电路' },
      { key: 'ch9', label: '第 9 章 直流稳压电源' },
      { key: 'all', label: '全部题库汇总' },
    ],
  },
];

function stripVerboseMetaHeader(md: string): string {
  const cleaned = md.replace(/^\*\*【严格对应考点】\*\*[\s\S]*?(?=\n\*\*【|\n###|\n\*\*（|$)/, '').trim();
  return cleaned || md;
}

const FOCUSED_NAV_CACHE_KEY = 'ae-exam-studio-focused-nav-v2';

interface FocusedNavCache {
  subView: 'practice' | 'formulas';
  formulaChapter: FormulaChapterId;
  deck: DeckKey;
  curIndex: number;
}

function loadFocusedNavCache(initialSubView: 'practice' | 'formulas'): FocusedNavCache {
  try {
    const raw = window.localStorage.getItem(FOCUSED_NAV_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<FocusedNavCache>;
      return {
        subView: parsed.subView === 'formulas' ? 'formulas' : 'practice',
        formulaChapter:
          parsed.formulaChapter && FORMULA_CHAPTER_LIST.some((c) => c.id === parsed.formulaChapter)
            ? parsed.formulaChapter
            : 'ch5',
        deck: typeof parsed.deck === 'string' && parsed.deck ? parsed.deck : 'paper:68',
        curIndex:
          typeof parsed.curIndex === 'number' && Number.isFinite(parsed.curIndex) && parsed.curIndex >= 0
            ? Math.floor(parsed.curIndex)
            : 0,
      };
    }
  } catch {
    // ignore storage errors
  }
  return { subView: initialSubView, formulaChapter: 'ch5', deck: 'paper:68', curIndex: 0 };
}

export function FocusedStudyStudio({
  dataset,
  loading,
  error,
  onRetryLoad,
  initialSubView = 'practice',
  appearanceControl,
  practiceState,
  userState,
  onRecordOptionSelect,
  onSubmitMultiOption,
  onResetQuestionRound,
  onUpdateSelfNote,
  onToggleChecked,
  onOpenContext,
}: FocusedStudyStudioProps) {
  const cachedNav = useMemo(() => loadFocusedNavCache(initialSubView), [initialSubView]);
  const [subView, setSubView] = useState<'practice' | 'formulas'>(cachedNav.subView);
  const [formulaChapter, setFormulaChapter] = useState<FormulaChapterId>(cachedNav.formulaChapter);
  const [deck, setDeck] = useState<DeckKey>(cachedNav.deck);
  const [curIndex, setCurIndex] = useState<number>(cachedNav.curIndex);
  const [revealedMap, setRevealedMap] = useState<Record<string, boolean>>({});
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);
  const [shotState, setShotState] = useState<'idle' | 'busy' | 'done'>('idle');
  const pickerRef = useRef<HTMLDivElement | null>(null);
  const captureRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const payload: FocusedNavCache = { subView, formulaChapter, deck, curIndex };
      window.localStorage.setItem(FOCUSED_NAV_CACHE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [subView, formulaChapter, deck, curIndex]);

  const deckGroups = useMemo(() => {
    const out: Array<{ group: string; items: Array<{ key: DeckKey; label: string }> }> = [
      STATIC_DECK_GROUPS[0],
    ];
    if (dataset) {
      for (const meta of PAPER_CATEGORY_ORDER) {
        const list = dataset.papers.filter((p) => resolvePaperCategory(p) === meta.id);
        if (list.length === 0) continue;
        out.push({
          group: `${meta.label} · 共 ${list.length} 套`,
          items: list.map((p) => ({
            key: `paper:${p.id}`,
            label: `套卷 ${p.id} · ${p.title} · ${p.questionCount} 题`,
          })),
        });
      }
    }
    const chItems = STATIC_DECK_GROUPS[1].items.map((it) =>
      it.key === 'all' && dataset
        ? { key: 'all', label: `全部题库 · 共 ${dataset.questions.length} 题` }
        : it,
    );
    out.push({ group: STATIC_DECK_GROUPS[1].group, items: chItems });
    return out;
  }, [dataset]);

  const deckLabelMap = useMemo(
    () => new Map<DeckKey, string>(deckGroups.flatMap((g) => g.items.map((it) => [it.key, it.label] as const))),
    [deckGroups],
  );

  const questions = useMemo<MockQuestion[]>(() => {
    if (!dataset) return [];
    const byId = new Map<string, MockQuestion>(dataset.questions.map((q) => [q.id, q]));
    if (deck.startsWith('paper:')) {
      const pid = Number(deck.slice(6));
      const paper = dataset.papers.find((p) => p.id === pid);
      if (paper) {
        return paper.questionIds
          .map((id) => byId.get(id))
          .filter((x): x is MockQuestion => Boolean(x));
      }
      return dataset.questions.filter((q) => q.paperId === pid);
    }
    if (deck === 'teacher23') {
      return TEACHER_CORE_QUESTION_IDS.map((id) => byId.get(id)).filter((x): x is MockQuestion => Boolean(x));
    }
    if (deck === 'related49') {
      return TEACHER_RELATED_CALC_IDS.map((id) => byId.get(id)).filter((x): x is MockQuestion => Boolean(x));
    }
    if (deck === 'all') {
      return dataset.questions;
    }
    const chQs = dataset.questions.filter((q) => q.chapterId === deck);
    return [...chQs].sort((a, b) => {
      const aTb = a.id.startsWith('AE-TB-') ? 0 : 1;
      const bTb = b.id.startsWith('AE-TB-') ? 0 : 1;
      if (aTb !== bTb) return aTb - bTb;
      return a.num - b.num;
    });
  }, [dataset, deck]);

  const safeIdx = questions.length > 0 ? Math.min(curIndex, questions.length - 1) : 0;
  const currentQ = questions[safeIdx] ?? null;

  useEffect(() => {
    if (!pickerOpen) return;
    const onDown = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPickerOpen(false);
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [pickerOpen]);

  // Keyboard Left/Right navigation in question view
  useEffect(() => {
    if (subView !== 'practice') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT')) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setCurIndex((i) => Math.max(0, i - 1));
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        setCurIndex((i) => Math.min(Math.max(0, questions.length - 1), i + 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [subView, questions.length]);

  const matchedFormulas = useMemo(
    () => (currentQ ? getFormulasForQuestion(currentQ) : []),
    [currentQ],
  );

  const cleanedAnswer = useMemo(
    () => (currentQ ? stripVerboseMetaHeader(currentQ.answerMarkdown) : ''),
    [currentQ],
  );

  const handleToggleReveal = () => {
    if (!currentQ) return;
    const next = !revealedMap[currentQ.id];
    if (next) {
      const picked = practiceState.selectedOptions[currentQ.dedupeKey] ?? [];
      if (
        currentQ.options.length > 0 &&
        picked.length > 0 &&
        !practiceState.submittedKeys[currentQ.dedupeKey]
      ) {
        onSubmitMultiOption(currentQ.dedupeKey, currentQ.answerKeys, 1);
      }
    }
    setRevealedMap((prev) => ({ ...prev, [currentQ.id]: next }));
  };

  const handlePickOption = (optKey: string) => {
    if (!currentQ) return;
    const isMulti = (currentQ.answerKeys?.length ?? 0) > 1;
    onRecordOptionSelect(currentQ.dedupeKey, optKey, isMulti, !isMulti, currentQ.answerKeys, 1);
    if (!isMulti) {
      setRevealedMap((prev) => ({ ...prev, [currentQ.id]: true }));
    }
  };

  const handleResetCurrent = () => {
    if (!currentQ) return;
    onResetQuestionRound(currentQ.dedupeKey);
    onUpdateSelfNote(currentQ.dedupeKey, '');
    setRevealedMap((prev) => ({ ...prev, [currentQ.id]: false }));
  };

  const handleScreenshot = () => {
    if (!currentQ || !captureRef.current) return;
    const hasOptions = currentQ.options.length > 0;
    const sel = practiceState.selectedOptions[currentQ.dedupeKey] ?? [];
    const draft = practiceState.selfNotes[currentQ.dedupeKey] ?? '';

    const summary = hasOptions
      ? sel.length > 0
        ? [...sel].sort().join('、')
        : '尚未选择'
      : draft.trim()
        ? '见上方我的作答'
        : '尚未填写作答';

    setShotState('busy');
    void copyQuestionScreenshotToClipboard({
      sourceElements: [captureRef.current],
      headerMeta: `${deckLabelMap.get(deck) ?? '刷题'} · 第 ${safeIdx + 1}/${questions.length} 题 · ${currentQ.type}`,
      fileName: `模电_${currentQ.id}_题目与作答`,
      userAnswerSummary: summary,
      userDraftText: hasOptions ? undefined : draft,
    })
      .then(() => {
        setShotState('done');
        window.setTimeout(() => setShotState('idle'), 2000);
      })
      .catch(() => setShotState('idle'));
  };

  const handleJumpFromFormula = (chId: string) => {
    const valid: DeckKey[] = ['ch1', 'ch2', 'ch3', 'ch4', 'ch5', 'ch6', 'ch7', 'ch8', 'ch9'];
    if (valid.includes(chId as DeckKey)) {
      setDeck(chId as DeckKey);
      setCurIndex(0);
    }
    setSubView('practice');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const progressPct =
    questions.length > 0 ? Math.round(((safeIdx + 1) / questions.length) * 100) : 0;

  const coreMeta = currentQ ? TEACHER_CORE_BY_QID.get(currentQ.id) : undefined;
  const selectedOpts = currentQ ? practiceState.selectedOptions[currentQ.dedupeKey] ?? [] : [];
  const draftText = currentQ ? practiceState.selfNotes[currentQ.dedupeKey] ?? '' : '';
  const answerKeySet = new Set(currentQ?.answerKeys ?? []);
  const anchors = currentQ?.anchors ?? [];
  const isRevealed = currentQ ? Boolean(revealedMap[currentQ.id]) : false;
  const hasOptions = (currentQ?.options.length ?? 0) > 0;
  const hasUserAttempt = hasOptions ? selectedOpts.length > 0 : draftText.trim().length > 0;

  const primaryFormula = matchedFormulas[0];
  const secondaryFormulas = matchedFormulas.slice(1);

  return (
    <div className="min-shell">
      {/* SINGLE 45px Sticky Topbar (matches phys-exam-studio) */}
      <header className="min-bar">
        <div className="min-bar__inner">
          {subView === 'practice' ? (
            <>
              <div className="min-bar__left">
                <div className="min-picker" ref={pickerRef}>
                  <button
                    type="button"
                    className="min-picker__trigger"
                    aria-expanded={pickerOpen}
                    onClick={() => setPickerOpen((v) => !v)}
                  >
                    <strong className="min-picker__deck">
                      {deckLabelMap.get(deck) ?? '老师重点 23 题'}
                    </strong>
                    <span className="min-picker__idx num">
                      {questions.length > 0 ? `${safeIdx + 1} / ${questions.length}` : '—'}
                    </span>
                    <ChevronDown size={14} aria-hidden="true" />
                  </button>

                  {pickerOpen && (
                    <div className="min-picker__popover" role="dialog" aria-label="切换套卷章节与题号">
                      <label className="min-picker__label" htmlFor="min-deck-select">
                        选择套卷或章节
                      </label>
                      <select
                        id="min-deck-select"
                        className="min-picker__select"
                        value={deck}
                        onChange={(e) => {
                          setDeck(e.target.value as DeckKey);
                          setCurIndex(0);
                        }}
                      >
                        {deckGroups.map((g) => (
                          <optgroup key={g.group} label={g.group}>
                            {g.items.map((opt) => (
                              <option key={opt.key} value={opt.key}>
                                {opt.label}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>

                      <div className="min-picker__grid">
                        {questions.map((q, idx) => {
                          const meta = TEACHER_CORE_BY_QID.get(q.id);
                          const sel = practiceState.selectedOptions[q.dedupeKey] ?? [];
                          const isSub = Boolean(practiceState.submittedKeys[q.dedupeKey]);
                          const hasNote = (practiceState.selfNotes[q.dedupeKey]?.trim().length ?? 0) > 0;
                          const isOk =
                            isSub &&
                            q.answerKeys &&
                            q.answerKeys.length > 0 &&
                            [...sel].sort().join('') === [...q.answerKeys].sort().join('');
                          const isBad =
                            isSub &&
                            q.answerKeys &&
                            q.answerKeys.length > 0 &&
                            sel.length > 0 &&
                            !isOk;

                          let cls = 'min-picker__cell num';
                          if (idx === safeIdx) cls += ' min-picker__cell--active';
                          else if (isOk) cls += ' min-picker__cell--ok';
                          else if (isBad) cls += ' min-picker__cell--bad';
                          else if (sel.length > 0 || hasNote) cls += ' min-picker__cell--done';

                          return (
                            <button
                              key={q.id}
                              type="button"
                              className={cls}
                              onClick={() => {
                                setCurIndex(idx);
                                setPickerOpen(false);
                                window.scrollTo({ top: 0, behavior: 'auto' });
                              }}
                            >
                              {meta ? meta.code : idx + 1}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="min-bar__nav-arrows">
                  <button
                    type="button"
                    className="min-ghost-icon"
                    disabled={safeIdx <= 0}
                    onClick={() => setCurIndex((i) => Math.max(0, i - 1))}
                    aria-label="上一题"
                  >
                    <ChevronLeft size={15} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="min-ghost-icon"
                    disabled={safeIdx >= questions.length - 1}
                    onClick={() => setCurIndex((i) => Math.min(questions.length - 1, i + 1))}
                    aria-label="下一题"
                  >
                    <ChevronRight size={15} aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="min-bar__right">
                <button
                  type="button"
                  className={
                    deck === 'paper:68'
                      ? 'min-bar__action min-bar__action--strong'
                      : 'min-bar__action'
                  }
                  onClick={() => {
                    setDeck('paper:68');
                    setCurIndex(0);
                    setSubView('practice');
                    window.scrollTo({ top: 0, behavior: 'auto' });
                  }}
                  title="直达 2025 年 L25 期末总复习 PPT 全 16 页逐页精讲"
                >
                  25年总复习PPT
                </button>
                <button
                  type="button"
                  className="min-bar__action"
                  onClick={() => {
                    if (currentQ?.chapterId && FORMULA_CHAPTER_LIST.some((c) => c.id === currentQ.chapterId)) {
                      setFormulaChapter(currentQ.chapterId as FormulaChapterId);
                    }
                    setSubView('formulas');
                    window.scrollTo({ top: 0, behavior: 'auto' });
                  }}
                >
                  全部公式
                </button>
                <button
                  type="button"
                  className="min-bar__action"
                  disabled={!currentQ || shotState === 'busy'}
                  onClick={handleScreenshot}
                  title="复制题目、选项或电路图连同你的作答为图片，不含解答"
                >
                  {shotState === 'done' ? <Check size={14} aria-hidden="true" /> : <Camera size={14} aria-hidden="true" />}
                  <span>{shotState === 'done' ? '已复制' : '截图'}</span>
                </button>
                {appearanceControl}
              </div>
            </>
          ) : (
            <>
              <nav className="min-bar__chapters" role="tablist" aria-label="按章查看公式">
                {FORMULA_CHAPTER_LIST.map((ch) => (
                  <button
                    key={ch.id}
                    type="button"
                    role="tab"
                    className={
                      formulaChapter === ch.id
                        ? 'min-bar__ch-tab min-bar__ch-tab--active'
                        : 'min-bar__ch-tab'
                    }
                    aria-selected={formulaChapter === ch.id}
                    onClick={() => setFormulaChapter(ch.id)}
                  >
                    {ch.short}
                  </button>
                ))}
              </nav>
              <div className="min-bar__right">
                <button
                  type="button"
                  className="min-bar__action"
                  onClick={() => {
                    setDeck('paper:68');
                    setCurIndex(0);
                    setSubView('practice');
                    window.scrollTo({ top: 0, behavior: 'auto' });
                  }}
                >
                  25年总复习PPT
                </button>
                <button
                  type="button"
                  className="min-bar__action min-bar__action--strong"
                  onClick={() => {
                    setSubView('practice');
                    window.scrollTo({ top: 0, behavior: 'auto' });
                  }}
                >
                  返回题目
                </button>
                {appearanceControl}
              </div>
            </>
          )}
        </div>

        {subView === 'practice' && (
          <div className="min-progress" aria-hidden="true">
            <span className="min-progress__fill" style={{ width: `${progressPct}%` }} />
          </div>
        )}
      </header>

      {/* BODY */}
      {subView === 'formulas' ? (
        <MinimalFormulaStudio chapter={formulaChapter} onJumpToPractice={handleJumpFromFormula} />
      ) : loading && !dataset ? (
        <div className="min-loading">正在加载复习视图…</div>
      ) : error && !dataset ? (
        <div className="min-loading">
          <p>题库加载失败：{error}</p>
          <button type="button" className="min-ghost-btn" onClick={onRetryLoad}>
            重新加载
          </button>
        </div>
      ) : !currentQ ? (
        <div className="min-loading">当前题组暂无题目。</div>
      ) : (
        <div className="min-spread-wrap">
          {deck === 'paper:68' && questions.length > 0 && (
            <div className="min-l25-strip" role="navigation" aria-label="2025 年总复习 PPT 16 页快捷导航">
              <span className="min-l25-strip__title">25 年总复习 PPT · 第 {safeIdx + 1} / {questions.length} 页</span>
              <div className="min-l25-strip__cells">
                {questions.map((q, idx) => (
                  <button
                    key={q.id}
                    type="button"
                    className={
                      idx === safeIdx
                        ? 'min-l25-strip__cell min-l25-strip__cell--active num'
                        : 'min-l25-strip__cell num'
                    }
                    aria-current={idx === safeIdx ? 'step' : undefined}
                    onClick={() => {
                      setCurIndex(idx);
                      window.scrollTo({ top: 0, behavior: 'auto' });
                    }}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className={deck === 'paper:68' ? 'min-spread min-spread--slide-first' : 'min-spread'}>
            {/* LEFT COLUMN: 第一部分 · 公式与应用场景 + 双图可视化 + 滑块 + 四步推导 */}
            <section className="min-col-left" aria-label="公式与应用场景及交互可视化">
              <div className="min-pane-head">
                <span className="min-pane-head__label">公式与应用场景</span>
                <span className="min-pane-head__topic">
                  {coreMeta ? `习题 ${coreMeta.code} ${coreMeta.archetype}` : currentQ.sourceLabel || currentQ.type}
                </span>
              </div>

              {primaryFormula && (
                <div className="min-formula-hero">
                  <div className="min-formula-hero__math">
                    <RichInline text={primaryFormula.formula} />
                  </div>
                  <p className="min-formula-hero__scene">
                    <RichInline text={primaryFormula.condition} />
                  </p>
                  <FormulaSchematicCard formulaId={primaryFormula.id} />
                </div>
              )}

              <FocusedQuestionVisual key={currentQ.id} question={currentQ} />

              {secondaryFormulas.length > 0 && (
                <div className="min-extra-formulas">
                  {secondaryFormulas.map((f) => (
                    <div key={f.id} className="min-extra-formula-row">
                      <span className="min-extra-formula-row__title">
                        <RichInline text={f.title} />
                      </span>
                      <div className="min-extra-formula-row__math">
                        <RichInline text={f.formula} />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* RIGHT COLUMN: 第二部分 · 题目与详解（带作答区、默认隐藏答案、含作答截图） */}
            <section className="min-col-right" aria-label="题目与详解">
              <article className="min-qcard">
                <div className="min-qcard__head">
                  <div className="min-qcard__meta">
                    <strong className="min-qcard__accent">题目与详解</strong>
                    <span className="num">第 {safeIdx + 1} 题</span>
                    <span>{currentQ.type}</span>
                  </div>
                  <div className="min-qcard__head-actions">
                    {hasUserAttempt && (
                      <button
                        type="button"
                        className="min-ghost-btn"
                        onClick={handleResetCurrent}
                        title="清空作答重做这道题"
                      >
                        <RotateCcw size={13} aria-hidden="true" />
                        <span>重做</span>
                      </button>
                    )}
                    <button
                      type="button"
                      className="min-ghost-btn"
                      onClick={handleToggleReveal}
                    >
                      {isRevealed ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
                      <span>{isRevealed ? '隐去解答' : '查看解答'}</span>
                    </button>
                  </div>
                </div>

                {/* CAPTURE REGION: Stem + Schematic + User Options/Draft (STRICTLY NO SOLUTION) */}
                <div ref={captureRef} className="min-qcard__capture">
                  <div className="min-qcard__stem">
                    <RichExamContent markdown={currentQ.stemMarkdown} />
                  </div>

                  {hasOptions ? (
                    <div className="min-opt-grid" role="list" aria-label="题目选项">
                      {currentQ.options.map((opt) => {
                        const picked = selectedOpts.includes(opt.key);
                        const isCorrect = answerKeySet.has(opt.key);
                        let cls = 'fs-option min-opt';
                        if (isRevealed) {
                          if (picked && isCorrect) cls += ' fs-option--correct';
                          else if (picked && !isCorrect) cls += ' fs-option--wrong';
                          else if (isCorrect) cls += ' fs-option--correct';
                        } else if (picked) {
                          cls += ' fs-option--picked';
                        }
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            className={cls}
                            data-user-picked={picked ? 'true' : 'false'}
                            aria-pressed={picked}
                            onClick={() => handlePickOption(opt.key)}
                          >
                            <span className="min-opt__badge">{opt.key}</span>
                            <span className="min-opt__text">
                              <RichInline text={opt.text} />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="min-draft-wrap">
                      <label className="min-draft-label" htmlFor={`min-draft-${currentQ.id}`}>
                        我的作答
                      </label>
                      <textarea
                        id={`min-draft-${currentQ.id}`}
                        className="min-draft-input"
                        rows={3}
                        value={draftText}
                        onChange={(e) => onUpdateSelfNote(currentQ.dedupeKey, e.target.value)}
                        placeholder="写下你的解题步骤或结果；点击顶部「截图」可连同题目与你的作答一并复制"
                      />
                    </div>
                  )}
                </div>

                {!isRevealed && (
                  <p className="min-qcard__hint">
                    {hasOptions
                      ? '直接点击选项作答，作答后自动展开详解；点顶部「截图」仅含题目与你的作答'
                      : '完成作答后点击右上角「查看解答」对照解析，点顶部「截图」连同你的作答一并复制'}
                  </p>
                )}

                {isRevealed && (
                  <div className="min-answer-box" aria-label="标准答案与详解">
                    {currentQ.errata && (
                      <p className="fs-errata-line">
                        <strong>{currentQ.errata.tag}：</strong>
                        <RichInline text={currentQ.errata.note} />
                      </p>
                    )}
                    <div className="fs-answer-body">
                      <RichExamContent markdown={cleanedAnswer} />
                    </div>

                    {anchors.length > 0 && (
                      <div className="fs-textbook-list" aria-label="教材原文与批注">
                        <div className="fs-sec-head">
                          <h3 className="fs-sec-label">教材原文与批注</h3>
                        </div>
                        {anchors.map((anc, idx) => {
                          const tbKey = `tb:${anc.corpusId}`;
                          const localKey = `fs:${currentQ.id}:${anc.corpusId}:${idx}`;
                          const checked = Boolean(userState.checkedIds[tbKey] || userState.checkedIds[localKey]);
                          return (
                            <div key={`${anc.corpusId}-${idx}`} className="fs-tb-row">
                              <div className="fs-tb-quote">
                                <HighlightedText text={anc.fullText ?? ''} highlight={anc.highlight ?? ''} />
                              </div>
                              <div className="fs-tb-note">
                                <RichInline text={anc.marginNote ?? ''} />
                              </div>
                              <div className="fs-tb-foot">
                                <button
                                  type="button"
                                  className="fs-tb-loc"
                                  onClick={() => onOpenContext(anc.corpusId, anc.highlight)}
                                >
                                  {anc.page || '教材'} {anc.section}
                                </button>
                                <button
                                  type="button"
                                  className={checked ? 'fs-tb-check fs-tb-check--done' : 'fs-tb-check'}
                                  onClick={() => onToggleChecked(tbKey, localKey)}
                                >
                                  {checked ? '已勾选' : '勾选已看'}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                <div className="min-qcard__foot">
                  <button
                    type="button"
                    className="min-foot-btn"
                    disabled={safeIdx <= 0}
                    onClick={() => {
                      setCurIndex((i) => Math.max(0, i - 1));
                      window.scrollTo({ top: 0, behavior: 'auto' });
                    }}
                  >
                    <ChevronLeft size={14} aria-hidden="true" />
                    <span>上一题</span>
                  </button>
                  <button
                    type="button"
                    className="min-foot-btn"
                    disabled={safeIdx >= questions.length - 1}
                    onClick={() => {
                      setCurIndex((i) => Math.min(questions.length - 1, i + 1));
                      window.scrollTo({ top: 0, behavior: 'auto' });
                    }}
                  >
                    <span>下一题</span>
                    <ChevronRight size={14} aria-hidden="true" />
                  </button>
                </div>
              </article>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
