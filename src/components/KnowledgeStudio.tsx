import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  Highlighter,
  ListFilter,
  Presentation,
  Search,
  X,
} from 'lucide-react';
import type { Chapter, KnowledgeCard, Problem, UserAnnotationState } from '../types';
import { HighlightedText, LocatorBar } from './VerbatimLocatorBar';
import { RichInline } from './RichExamContent';
import { parsePptRefChips } from '../utils/pptRefParser';
import { EmptyState, MobileSheet, ScrollStrip } from './UiPrimitives';

interface Props {
  chapters: Chapter[];
  cards: KnowledgeCard[];
  problems: Problem[];
  selectedChapter: string;
  selectedCardId: string;
  userState: UserAnnotationState;
  onSelectChapter: (chId: string) => void;
  onSelectCard: (cardId: string) => void;
  onToggleChecked: (key: string) => void;
  onUpdateCustomNote: (key: string, note: string) => void;
  onOpenContext: (corpusId: string, highlight?: string) => void;
  onOpenPptRef: (docFile: string, slideNum: number, highlight?: string) => void;
  onJumpToProblem: (problemId: string) => void;
}

function getCardPageRange(card: KnowledgeCard): string {
  const pages = card.anchors
    .map((a) => a.page?.trim())
    .filter((p): p is string => Boolean(p));
  if (pages.length === 0) return '';
  const first = pages[0];
  const last = pages[pages.length - 1];
  return first === last ? first : `${first}–${last}`;
}

export function KnowledgeStudio({
  chapters,
  cards,
  problems,
  selectedChapter,
  selectedCardId,
  userState,
  onSelectChapter,
  onSelectCard,
  onToggleChecked,
  onUpdateCustomNote,
  onOpenContext,
  onOpenPptRef,
  onJumpToProblem,
}: Props) {
  const [filterText, setFilterText] = useState('');
  const [onlyUnfinished, setOnlyUnfinished] = useState(false);
  const [mobileRailOpen, setMobileRailOpen] = useState(false);
  const [savedNoteKey, setSavedNoteKey] = useState<string | null>(null);

  const bookStats = useMemo(() => {
    let done = 0;
    let total = 0;
    for (const c of cards) {
      total += c.anchors.length;
      for (let i = 0; i < c.anchors.length; i += 1) {
        if (userState.checkedIds[`${c.id}-a-${i}`]) done += 1;
      }
    }
    return { done, total, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
  }, [cards, userState.checkedIds]);

  const visibleCards = useMemo(() => {
    return cards.filter((c) => {
      if (selectedChapter !== 'all' && c.chapterId !== selectedChapter) return false;
      if (onlyUnfinished) {
        const doneCount = c.anchors.filter((_, idx) => Boolean(userState.checkedIds[`${c.id}-a-${idx}`])).length;
        if (c.anchors.length > 0 && doneCount === c.anchors.length) return false;
      }
      if (!filterText.trim()) return true;
      const q = filterText.trim().toLowerCase();
      return (
        c.title.toLowerCase().includes(q) ||
        c.syllabusTag.toLowerCase().includes(q) ||
        c.pptPriority.points.some((p) => p.toLowerCase().includes(q)) ||
        c.anchors.some(
          (a) =>
            a.fullText.toLowerCase().includes(q) ||
            a.highlight.toLowerCase().includes(q) ||
            a.marginNote.toLowerCase().includes(q) ||
            a.page.toLowerCase().includes(q),
        )
      );
    });
  }, [cards, selectedChapter, onlyUnfinished, filterText, userState.checkedIds]);

  const handleJumpNextUnfinished = () => {
    const nextCard = cards.find((c) =>
      c.anchors.some((_, idx) => !userState.checkedIds[`${c.id}-a-${idx}`]),
    );
    if (!nextCard) return;
    if (selectedChapter !== 'all' && selectedChapter !== nextCard.chapterId) {
      onSelectChapter('all');
    }
    onSelectCard(nextCard.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCheckAllInCard = (card: KnowledgeCard) => {
    const allChecked = card.anchors.every((_, idx) => Boolean(userState.checkedIds[`${card.id}-a-${idx}`]));
    card.anchors.forEach((_, idx) => {
      const k = `${card.id}-a-${idx}`;
      const isChecked = Boolean(userState.checkedIds[k]);
      if (allChecked ? isChecked : !isChecked) {
        onToggleChecked(k);
      }
    });
  };

  const activeIndex = useMemo(() => {
    const idx = visibleCards.findIndex((c) => c.id === selectedCardId);
    return idx >= 0 ? idx : 0;
  }, [visibleCards, selectedCardId]);

  const activeCard = visibleCards[activeIndex] ?? null;

  const activeChapterObj = activeCard
    ? chapters.find((ch) => ch.id === activeCard.chapterId)
    : chapters.find((ch) => ch.id === selectedChapter);

  const groupedByChapter = useMemo(() => {
    const groups: Array<{
      chapter: Chapter;
      cards: KnowledgeCard[];
      doneAnchors: number;
      totalAnchors: number;
    }> = [];
    for (const ch of chapters) {
      const chCards = visibleCards.filter((c) => c.chapterId === ch.id);
      if (chCards.length === 0) continue;
      let doneAnchors = 0;
      let totalAnchors = 0;
      for (const c of chCards) {
        totalAnchors += c.anchors.length;
        doneAnchors += c.anchors.filter((_, idx) => Boolean(userState.checkedIds[`${c.id}-a-${idx}`])).length;
      }
      groups.push({ chapter: ch, cards: chCards, doneAnchors, totalAnchors });
    }
    return groups;
  }, [chapters, visibleCards, userState.checkedIds]);

  const problemMap = useMemo(() => {
    const m = new Map<string, Problem>();
    problems.forEach((p) => m.set(p.id, p));
    return m;
  }, [problems]);

  const handleNoteChange = (noteKey: string, val: string) => {
    onUpdateCustomNote(noteKey, val);
    setSavedNoteKey(noteKey);
  };

  const renderSidebarBody = (onPicked?: () => void) => (
    <>
      <div className="rail-search">
        <div className="search-field">
          <Search size={14} className="search-field__icon" aria-hidden="true" />
          <label htmlFor="kc-search" className="visually-hidden">
            筛选考纲知识点或关键词
          </label>
          <input
            id="kc-search"
            type="search"
            className="search-field__input"
            placeholder="搜考点、公式或原词…"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
          />
          {filterText && (
            <button
              type="button"
              className="icon-btn icon-btn--xs"
              aria-label="清空考点搜索"
              onClick={() => setFilterText('')}
            >
              <X size={13} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {visibleCards.length === 0 ? (
        <EmptyState
          icon={<BookOpen size={20} />}
          title="无匹配考点卡"
          description="试试重置章节或关键词筛选。"
          action={
            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => {
                setFilterText('');
                onSelectChapter('all');
              }}
            >
              重置筛选
            </button>
          }
        />
      ) : (
        <div className="rail-groups">
          {groupedByChapter.map(({ chapter, cards: chCards, doneAnchors, totalAnchors }) => {
            const pct = totalAnchors > 0 ? Math.round((doneAnchors / totalAnchors) * 100) : 0;
            return (
              <div key={chapter.id} className="rail-group">
                <div className="rail-group__head">
                  <span className="rail-group__title">
                    第{chapter.num}章 · {chapter.title}
                  </span>
                  <span className="rail-group__pct num">
                    {doneAnchors}/{totalAnchors}
                  </span>
                </div>
                <div className="mini-progress" aria-hidden="true">
                  <span className="mini-progress__fill" style={{ width: `${pct}%` }} />
                </div>

                <ul className="rail-list">
                  {chCards.map((card) => {
                    const doneCount = card.anchors.filter(
                      (_, idx) => userState.checkedIds[`${card.id}-a-${idx}`],
                    ).length;
                    const mastered = card.anchors.length > 0 && doneCount === card.anchors.length;
                    const active = activeCard?.id === card.id;
                    return (
                      <li key={card.id} className="rail-item">
                        <button
                          type="button"
                          className={active ? 'rail-item__btn rail-item__btn--active' : 'rail-item__btn'}
                          aria-current={active ? 'true' : undefined}
                          onClick={() => {
                            onSelectCard(card.id);
                            onPicked?.();
                          }}
                        >
                          <div className="rail-item__top">
                            <span className="rail-item__title">
                              <RichInline text={card.title} />
                            </span>
                            {mastered && (
                              <CheckCircle2
                                size={15}
                                className="rail-item__check"
                                aria-label="本卡已全部掌握"
                              />
                            )}
                          </div>
                          <span className="rail-item__sub num">
                            {getCardPageRange(card) ? `${getCardPageRange(card)} · ` : ''}已勾画 {doneCount}/{card.anchors.length}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </>
  );

  return (
    <div className="studio-page">
      <div className="textbook-walkthrough-bar" role="region" aria-label="全书教材勾画带读进度">
        <div className="textbook-walkthrough-bar__info">
          <div className="textbook-walkthrough-bar__title">
            <Highlighter size={15} aria-hidden="true" />
            <strong>教材勾画带读（全 9 章 P1 → P284）</strong>
            <span className="textbook-walkthrough-bar__swatch">金橙色标出可能考点原句</span>
            <span className="badge num">
              已勾画 {bookStats.done} / {bookStats.total} 处（{bookStats.pct}%）
            </span>
          </div>
          <div className="textbook-walkthrough-bar__track" aria-hidden="true">
            <span className="textbook-walkthrough-bar__fill" style={{ width: `${bookStats.pct}%` }} />
          </div>
        </div>
        <div className="btn-group">
          <button
            type="button"
            className={onlyUnfinished ? 'chip chip--active chip--sm' : 'chip chip--sm'}
            aria-pressed={onlyUnfinished}
            onClick={() => setOnlyUnfinished((v) => !v)}
          >
            仅看未勾画
          </button>
          <button
            type="button"
            className="btn btn--primary btn--sm"
            disabled={bookStats.done >= bookStats.total}
            onClick={handleJumpNextUnfinished}
          >
            <span>{bookStats.done >= bookStats.total ? '全书已勾完' : '跳至下一处未勾画'}</span>
            {bookStats.done < bookStats.total && <ArrowRight size={14} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <div className="toolbar-row">
        <button
          type="button"
          className="btn btn--secondary btn--sm mobile-only-btn"
          onClick={() => setMobileRailOpen(true)}
        >
          <ListFilter size={15} aria-hidden="true" />
          <span>目录（{visibleCards.length}）</span>
        </button>

        <ScrollStrip role="group" ariaLabel="按章节筛选考纲精读卡片" className="toolbar-row__strip">
          <button
            type="button"
            className={selectedChapter === 'all' ? 'chip chip--active' : 'chip'}
            aria-pressed={selectedChapter === 'all'}
            onClick={() => onSelectChapter('all')}
          >
            全部章节 <span className="chip__count num">{cards.length}</span>
          </button>
          {chapters.map((ch) => (
            <button
              key={ch.id}
              type="button"
              className={selectedChapter === ch.id ? 'chip chip--active' : 'chip'}
              aria-pressed={selectedChapter === ch.id}
              onClick={() => onSelectChapter(ch.id)}
            >
              第{ch.num}章 {ch.title}
            </button>
          ))}
        </ScrollStrip>
      </div>

      <div className="two-pane">
        <aside className="sticky-rail desktop-only-rail" aria-label="考纲精读目录">
          {renderSidebarBody()}
        </aside>

        <section className="pane-main" aria-label="教材精读与旁批注区">
          {!activeCard ? (
            <EmptyState
              icon={<BookOpen size={24} />}
              title="选择一组考点卡片开始精读"
              description="从左侧目录挑选任意章节的考纲卡片，核对课件重点与教材原句。"
            />
          ) : (
            <div className="reading-flow">
              <header className="detail-card-head">
                <div className="detail-card-head__row">
                  <div className="badge-row">
                    <span className="badge badge--accent">{activeCard.syllabusTag}</span>
                    {getCardPageRange(activeCard) && (
                      <span className="badge num">教材 {getCardPageRange(activeCard)}</span>
                    )}
                    <span className="badge num">含 {activeCard.anchors.length} 处金橙色考点原句</span>
                  </div>
                  <div className="btn-group">
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      disabled={activeIndex <= 0}
                      onClick={() => onSelectCard(visibleCards[activeIndex - 1].id)}
                    >
                      <ArrowLeft size={14} aria-hidden="true" />
                      <span>上一卡</span>
                    </button>
                    <span className="pager-count num">
                      {activeIndex + 1} / {visibleCards.length}
                    </span>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      disabled={activeIndex >= visibleCards.length - 1}
                      onClick={() => onSelectCard(visibleCards[activeIndex + 1].id)}
                    >
                      <span>下一卡</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <h2 className="detail-card-head__title">
                  <RichInline text={activeCard.title} />
                </h2>
                {activeChapterObj?.recommendedExercises && (
                  <p className="detail-card-head__ref">{activeChapterObj.recommendedExercises}</p>
                )}
              </header>

              {/* Section 1: Tutor / Syllabus Key Points */}
              <section className="content-section" aria-label="课件考纲要点">
                <div className="content-section__head">
                  <h3>课件考纲要点</h3>
                  <div className="btn-group">
                    {parsePptRefChips(activeCard.pptPriority.source, activeCard.chapterId).map(
                      (chip) => (
                        <button
                          key={`${chip.docFile}-${chip.slideNum}`}
                          type="button"
                          className="source-chip"
                          onClick={() => onOpenPptRef(chip.docFile, chip.slideNum)}
                        >
                          <Presentation size={13} aria-hidden="true" />
                          <span>{chip.label}</span>
                        </button>
                      ),
                    )}
                  </div>
                </div>

                <div className="role-card role-card--guide">
                  <div className="role-card__meta">
                    <span className="badge badge--accent">辅导精讲 · 考纲提炼</span>
                    <span className="role-card__source">{activeCard.pptPriority.source}</span>
                  </div>
                  <ul className="bullet-list">
                    {activeCard.pptPriority.points.map((pt, i) => (
                      <li key={i}>
                        <RichInline text={pt} />
                      </li>
                    ))}
                  </ul>
                  <div className="callout callout--warning" style={{ marginTop: 'var(--space-4)' }}>
                    <AlertTriangle size={16} className="callout__icon" aria-hidden="true" />
                    <div className="callout__body">
                      <strong>考场避坑：</strong>
                      <RichInline text={activeCard.pptPriority.diffNote} />
                    </div>
                  </div>
                </div>
              </section>

              {/* Section 2: Textbook Verbatim Side-by-Side */}
              <section className="content-section" aria-label="教材原文勾画与书旁批注">
                <div className="content-section__head">
                  <h3>教材逐字勾画对照</h3>
                  <span className="section-hint">左栏金橙色高亮标出可能考点原句，右栏建议抄写在书旁并勾选进度</span>
                </div>

                <div className="folio-stack">
                  {activeCard.anchors.map((anc, idx) => {
                    const noteKey = `${activeCard.id}-a-${idx}`;
                    const isChecked = !!userState.checkedIds[noteKey];
                    const customNote = userState.customNotes[noteKey] ?? '';
                    const isSaved = savedNoteKey === noteKey || customNote.trim().length > 0;
                    return (
                      <article key={noteKey} className="folio-pair">
                        <div className="role-card role-card--textbook folio-pair__quote">
                          <div className="role-card__meta">
                            <span className="badge badge--textbook">教材原文 · {anc.page}</span>
                            {anc.subHeading && <span className="role-card__source">{anc.subHeading}</span>}
                          </div>
                          <div className="textbook-quote-body">
                            <HighlightedText text={anc.fullText} highlight={anc.highlight} />
                          </div>
                          <LocatorBar
                            locator={anc}
                            onOpenContext={(id) => onOpenContext(id, anc.highlight)}
                          />
                        </div>

                        <aside className="folio-pair__note" aria-label="建议写在该段书旁与个人笔记">
                          <div className="folio-pair__note-head">
                            <span className="folio-pair__note-title">
                              <span className="margin-note-stamp" aria-hidden="true">批</span>
                              <span>建议写在该段书旁</span>
                            </span>
                            <label className={isChecked ? 'check-pill check-pill--checked' : 'check-pill'}>
                              <input
                                type="checkbox"
                                checked={isChecked}
                                onChange={() => onToggleChecked(noteKey)}
                              />
                              <span className="check-pill__box" aria-hidden="true">
                                {isChecked && <Check size={12} />}
                              </span>
                              <span>{isChecked ? '已抄' : '标记已抄'}</span>
                            </label>
                          </div>

                          <p className="margin-note-body">
                            <RichInline text={anc.marginNote} />
                          </p>

                          <div className="note-editor">
                            <label htmlFor={`note-${noteKey}`} className="visually-hidden">
                              补充我自己的易错提醒或页码记号
                            </label>
                            <textarea
                              id={`note-${noteKey}`}
                              className="textarea"
                              rows={3}
                              placeholder="补充我自己的易错提醒或页码记号…"
                              value={customNote}
                              onChange={(e) => handleNoteChange(noteKey, e.target.value)}
                            />
                            <div className="note-editor__status">
                              {isSaved ? (
                                <span className="autosave-badge">
                                  <Check size={12} aria-hidden="true" />
                                  已自动保存到本机
                                </span>
                              ) : (
                                <span className="autosave-hint">输入即自动保存到本机</span>
                              )}
                            </div>
                          </div>
                        </aside>
                      </article>
                    );
                  })}
                </div>
              </section>

              {/* Section 3: Linked Real Exam Problems */}
              {activeCard.linkedProblems.length > 0 && (
                <section className="content-section" aria-label="关联历年真题精讲">
                  <div className="content-section__head">
                    <h3>关联历年真题</h3>
                  </div>
                  <div className="linked-problem-row">
                    {activeCard.linkedProblems.map((pid) => {
                      const p = problemMap.get(pid);
                      if (!p) return null;
                      const solved = !!userState.solvedProblems[p.id];
                      return (
                        <button
                          key={pid}
                          type="button"
                          className="btn btn--secondary btn--sm"
                          onClick={() => onJumpToProblem(p.id)}
                        >
                          {solved && <Check size={14} className="text-success" aria-hidden="true" />}
                          <span>
                            {p.typeLabel}：<RichInline text={p.title} />
                          </span>
                          <ArrowUpRight size={14} aria-hidden="true" />
                        </button>
                      );
                    })}
                  </div>
                </section>
              )}
              {/* Bottom Sequential Walkthrough Bar */}
              <footer className="walkthrough-footer" aria-label="顺序过教材翻节导航">
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  disabled={activeIndex <= 0}
                  onClick={() => {
                    onSelectCard(visibleCards[activeIndex - 1].id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <ArrowLeft size={14} aria-hidden="true" />
                  <span>上一节</span>
                </button>

                <button
                  type="button"
                  className="btn btn--ghost btn--sm"
                  onClick={() => handleCheckAllInCard(activeCard)}
                >
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>
                    {activeCard.anchors.every((_, idx) => Boolean(userState.checkedIds[`${activeCard.id}-a-${idx}`]))
                      ? '取消本节全部已抄'
                      : '本节全部标记已抄'}
                  </span>
                </button>

                <button
                  type="button"
                  className="btn btn--primary btn--sm"
                  disabled={activeIndex >= visibleCards.length - 1}
                  onClick={() => {
                    onSelectCard(visibleCards[activeIndex + 1].id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                >
                  <span>下一节（继续过教材）</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </footer>
            </div>
          )}
        </section>
      </div>

      <MobileSheet
        open={mobileRailOpen}
        title={`考点精读目录（${visibleCards.length}）`}
        onClose={() => setMobileRailOpen(false)}
      >
        {renderSidebarBody(() => setMobileRailOpen(false))}
      </MobileSheet>
    </div>
  );
}
