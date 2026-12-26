import { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, Check, ChevronLeft, ChevronRight, Eye, EyeOff } from 'lucide-react';
import type { MockExamDataset, MockPracticeState, MockQuestion, UserAnnotationState } from '../types';
import {
  TEACHER_CORE_BY_QID,
  TEACHER_CORE_QUESTION_IDS,
  TEACHER_RELATED_CALC_IDS,
} from '../data/teacherFocusData';
import { getFormulasForQuestion } from '../utils/questionFormulaMatcher';
import { copyQuestionScreenshotToClipboard } from '../utils/questionScreenshot';
import { FocusedQuestionVisual } from './FocusedQuestionVisual';
import { RichExamContent, RichInline } from './RichExamContent';
import { HighlightedText } from './VerbatimLocatorBar';

interface FocusedStudyStudioProps {
  dataset: MockExamDataset | null;
  loading: boolean;
  error: string | null;
  onRetryLoad: () => void;
  seedChapter?: string;
  seedNonce: number;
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
  onToggleChecked: (tbKey: string, localKey?: string) => void;
  onOpenContext: (corpusId: string, highlight?: string) => void;
}

type DeckKey =
  | 'teacher23'
  | 'related49'
  | 'ch5'
  | 'ch1'
  | 'ch2'
  | 'ch3'
  | 'ch4'
  | 'ch6'
  | 'ch7'
  | 'ch8'
  | 'ch9'
  | 'all';

const DECK_OPTIONS: Array<{ key: DeckKey; label: string }> = [
  { key: 'teacher23', label: '老师重点 23 题' },
  { key: 'ch5', label: '第 5 章 负反馈专项' },
  { key: 'related49', label: '同风格计算大题 49 题' },
  { key: 'ch1', label: '第 1 章 二极管' },
  { key: 'ch2', label: '第 2 章 三极管与放大' },
  { key: 'ch3', label: '第 3 章 场效应管' },
  { key: 'ch4', label: '第 4 章 差分与运放' },
  { key: 'ch6', label: '第 6 章 运放运算与比较器' },
  { key: 'ch7', label: '第 7 章 波形发生电路' },
  { key: 'ch8', label: '第 8 章 功率放大电路' },
  { key: 'ch9', label: '第 9 章 直流稳压电源' },
  { key: 'all', label: '全部题库 518 题' },
];

/**
 * Strips verbose metadata header (`**【严格对应考点】**` with internal kc-chX IDs)
 * so the reader sees the actual reasoning and derivation immediately.
 */
function stripVerboseMetaHeader(md: string): string {
  const cleaned = md.replace(/^\*\*【严格对应考点】\*\*[\s\S]*?(?=\n\*\*【|\n###|\n\*\*（|$)/, '').trim();
  return cleaned || md;
}

export function FocusedStudyStudio({
  dataset,
  loading,
  error,
  onRetryLoad,
  seedChapter,
  seedNonce,
  practiceState,
  userState,
  onRecordOptionSelect,
  onToggleChecked,
  onOpenContext,
}: FocusedStudyStudioProps) {
  const [deck, setDeck] = useState<DeckKey>('teacher23');
  const [curIndex, setCurIndex] = useState<number>(0);
  const [hideAnswer, setHideAnswer] = useState<boolean>(false);
  const [pickerOpen, setPickerOpen] = useState<boolean>(false);
  const [shotState, setShotState] = useState<'idle' | 'busy' | 'done'>('idle');
  const pickerRef = useRef<HTMLDivElement | null>(null);
  const captureRef = useRef<HTMLDivElement | null>(null);

  // Sync when user jumps from Formula view ("练习该章题目")
  useEffect(() => {
    if (!seedNonce || !seedChapter) return;
    const validKeys = new Set<string>(DECK_OPTIONS.map((o) => o.key));
    if (validKeys.has(seedChapter)) {
      setDeck(seedChapter as DeckKey);
      setCurIndex(0);
    }
  }, [seedChapter, seedNonce]);

  const questions = useMemo<MockQuestion[]>(() => {
    if (!dataset) return [];
    const byId = new Map<string, MockQuestion>(dataset.questions.map((q) => [q.id, q]));
    if (deck === 'teacher23') {
      return TEACHER_CORE_QUESTION_IDS.map((id) => byId.get(id)).filter((x): x is MockQuestion => Boolean(x));
    }
    if (deck === 'related49') {
      return TEACHER_RELATED_CALC_IDS.map((id) => byId.get(id)).filter((x): x is MockQuestion => Boolean(x));
    }
    if (deck === 'all') {
      return dataset.questions;
    }
    // Chapter deck: textbook exercises first, then calculation/objective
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

  // Close index popover on outside click / Escape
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

  // Keyboard Left/Right navigation
  useEffect(() => {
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
  }, [questions.length]);

  const matchedFormulas = useMemo(
    () => (currentQ ? getFormulasForQuestion(currentQ) : []),
    [currentQ],
  );

  const cleanedAnswer = useMemo(
    () => (currentQ ? stripVerboseMetaHeader(currentQ.answerMarkdown) : ''),
    [currentQ],
  );

  const handleScreenshot = () => {
    if (!currentQ || !captureRef.current) return;
    const sel = practiceState.selectedOptions[currentQ.dedupeKey] ?? [];
    const summary =
      currentQ.options.length > 0
        ? sel.length > 0
          ? [...sel].sort().join('、')
          : '尚未选择'
        : undefined;
    setShotState('busy');
    void copyQuestionScreenshotToClipboard({
      sourceElements: [captureRef.current],
      headerMeta: currentQ.sourceLabel || currentQ.id,
      fileName: `模电_${currentQ.id}`,
      userAnswerSummary: summary,
    })
      .then(() => {
        setShotState('done');
        window.setTimeout(() => setShotState('idle'), 1800);
      })
      .catch(() => setShotState('idle'));
  };

  if (loading && !dataset) {
    return (
      <div className="fs-loading">
        <p>正在加载题目、公式与交互图解…</p>
      </div>
    );
  }

  if (error && !dataset) {
    return (
      <div className="fs-loading">
        <p>题库加载失败：{error}</p>
        <button type="button" className="fs-text-btn" onClick={onRetryLoad}>
          重新加载
        </button>
      </div>
    );
  }

  if (!currentQ) {
    return (
      <div className="fs-loading">
        <p>当前范围暂无题目。</p>
      </div>
    );
  }

  const coreMeta = TEACHER_CORE_BY_QID.get(currentQ.id);
  const selectedOpts = practiceState.selectedOptions[currentQ.dedupeKey] ?? [];
  const answerKeySet = new Set(currentQ.answerKeys ?? []);
  const anchors = currentQ.anchors ?? [];

  return (
    <div className="fs-page">
      {/* Ultra-Thin Quiet Context Strip: 1 deck select + minimal pager + quiet screenshot */}
      <div className="fs-strip">
        <div className="fs-strip__left">
          <select
            className="fs-deck-select"
            aria-label="选择题组或章节"
            value={deck}
            onChange={(e) => {
              setDeck(e.target.value as DeckKey);
              setCurIndex(0);
              setPickerOpen(false);
            }}
          >
            {DECK_OPTIONS.map((opt) => (
              <option key={opt.key} value={opt.key}>
                {opt.label}
              </option>
            ))}
          </select>
          <span className="fs-strip__title">
            {coreMeta ? `习题 ${coreMeta.code} ${coreMeta.archetype}` : currentQ.sourceLabel || currentQ.id}
          </span>
        </div>

        <div className="fs-strip__right">
          <div className="fs-pager" ref={pickerRef}>
            <button
              type="button"
              className="fs-icon-btn"
              disabled={safeIdx <= 0}
              onClick={() => setCurIndex((i) => Math.max(0, i - 1))}
              aria-label="上一题"
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="fs-index-btn num"
              aria-expanded={pickerOpen}
              onClick={() => setPickerOpen((v) => !v)}
              title="点击按题号跳转"
            >
              {safeIdx + 1} / {questions.length}
            </button>
            <button
              type="button"
              className="fs-icon-btn"
              disabled={safeIdx >= questions.length - 1}
              onClick={() => setCurIndex((i) => Math.min(questions.length - 1, i + 1))}
              aria-label="下一题"
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>

            {pickerOpen && (
              <div className="fs-jump-popover" role="dialog" aria-label="选择题号">
                <div className="fs-jump-grid">
                  {questions.map((q, idx) => {
                    const meta = TEACHER_CORE_BY_QID.get(q.id);
                    return (
                      <button
                        key={q.id}
                        type="button"
                        className={
                          idx === safeIdx ? 'fs-jump-cell fs-jump-cell--active num' : 'fs-jump-cell num'
                        }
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

          <button
            type="button"
            className="fs-text-btn"
            disabled={shotState === 'busy'}
            onClick={handleScreenshot}
            title="复制题目与你的作答为图片，不含解答"
          >
            {shotState === 'done' ? <Check size={14} aria-hidden="true" /> : <Camera size={14} aria-hidden="true" />}
            <span>{shotState === 'done' ? '已复制' : '截图'}</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Editorial Canvas: Left = Question + Solution | Right (Sticky) = Visualization + Formulas */}
      <div className="fs-columns">
        {/* LEFT COLUMN: Question Content + Directly Visible Solution */}
        <article className="fs-col-left">
          <section className="fs-block" ref={captureRef} aria-label="题目内容">
            <div className="fs-sec-head">
              <h1 className="fs-sec-label">题目</h1>
            </div>
            <div className="fs-stem">
              <RichExamContent markdown={currentQ.stemMarkdown} />
            </div>

            {currentQ.options.length > 0 && (
              <div className="fs-options" role="list" aria-label="题目选项">
                {currentQ.options.map((opt) => {
                  const picked = selectedOpts.includes(opt.key);
                  const isCorrect = answerKeySet.has(opt.key);
                  let cls = 'fs-option';
                  if (picked && !hideAnswer) {
                    cls += isCorrect ? ' fs-option--correct' : ' fs-option--wrong';
                  } else if (picked) {
                    cls += ' fs-option--picked';
                  } else if (!hideAnswer && selectedOpts.length > 0 && isCorrect) {
                    cls += ' fs-option--correct';
                  }
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      className={cls}
                      onClick={() =>
                        onRecordOptionSelect(
                          currentQ.dedupeKey,
                          opt.key,
                          (currentQ.answerKeys?.length ?? 0) > 1,
                          true,
                          currentQ.answerKeys,
                          1,
                        )
                      }
                    >
                      <span className="fs-option__key">{opt.key}</span>
                      <span className="fs-option__text">
                        <RichInline text={opt.text} />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          <section className="fs-block fs-block--answer" aria-label="题目解答">
            <div className="fs-sec-head">
              <h2 className="fs-sec-label">解答</h2>
              <button
                type="button"
                className="fs-quiet-toggle"
                onClick={() => setHideAnswer((v) => !v)}
              >
                {hideAnswer ? <Eye size={14} aria-hidden="true" /> : <EyeOff size={14} aria-hidden="true" />}
                <span>{hideAnswer ? '显示解答' : '遮住解答'}</span>
              </button>
            </div>

            {hideAnswer ? (
              <button
                type="button"
                className="fs-reveal-strip"
                onClick={() => setHideAnswer(false)}
              >
                点击展开完整推导与标准答案
              </button>
            ) : (
              <>
                {currentQ.errata && (
                  <p className="fs-errata-line">
                    <strong>{currentQ.errata.tag}：</strong>
                    <RichInline text={currentQ.errata.note} />
                  </p>
                )}
                <div className="fs-answer-body">
                  <RichExamContent markdown={cleanedAnswer} />
                </div>

                {/* Compact Flat Gold-Orange Textbook Highlights */}
                {anchors.length > 0 && (
                  <div className="fs-textbook-list" aria-label="对应教材原文高亮">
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
              </>
            )}
          </section>
        </article>

        {/* RIGHT COLUMN (Sticky): Live Problem-Specific Visualization + Exact Formulas */}
        <aside className="fs-col-right" aria-label="交互可视化与做题公式">
          <section className="fs-block" aria-label="可视化图解">
            <div className="fs-sec-head">
              <h2 className="fs-sec-label">可视化</h2>
            </div>
            <FocusedQuestionVisual key={currentQ.id} question={currentQ} />
          </section>

          <section className="fs-block fs-block--formulas" aria-label="做题公式">
            <div className="fs-sec-head">
              <h2 className="fs-sec-label">做题公式</h2>
            </div>
            <div className="fs-formula-list">
              {matchedFormulas.map((f) => (
                <div key={f.id} className="fs-formula-item">
                  <div className="fs-formula-item__title">
                    <RichInline text={f.title} />
                  </div>
                  <div className="fs-formula-item__math">
                    <RichInline text={f.formula} />
                  </div>
                  <div className="fs-formula-item__scene">
                    <RichInline text={f.condition} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
