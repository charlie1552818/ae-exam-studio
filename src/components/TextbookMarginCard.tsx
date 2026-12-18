import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Check, ChevronDown, ChevronUp, Copy } from 'lucide-react';
import type { UserAnnotationState } from '../types';
import { HighlightedText } from './VerbatimLocatorBar';
import { RichInline } from './RichExamContent';

export interface TextbookMarginAnchorData {
  corpusId: string;
  page: string;
  paraIndex?: number;
  section: string;
  chapter?: string;
  searchPrefix: string;
  fullText: string;
  highlight: string;
  marginNote: string;
  priorityTag?: string;
  focusTag?: string;
  generalNote?: string;
  optionKey?: string;
  optionVerdict?: 'correct' | 'wrong';
}

interface TextbookMarginCardProps {
  anchor: TextbookMarginAnchorData;
  noteKey: string;
  isChecked: boolean;
  customNote: string;
  isSaved?: boolean;
  indexLabel?: string;
  onToggleChecked: () => void;
  onUpdateCustomNote: (note: string) => void;
  onOpenContext: (corpusId: string, highlight?: string) => void;
  onMarkAndNext?: () => void;
  nextLabel?: string;
  sectionHeading?: string;
}

function inferPriorityTag(anchor: TextbookMarginAnchorData): string {
  if (anchor.priorityTag && anchor.priorityTag.trim()) {
    return anchor.priorityTag.replace(/^★\s*/, '').trim();
  }
  const mn = anchor.marginNote || '';
  if (mn.includes('公式')) return '必考公式';
  if (mn.includes('组态') || mn.includes('判别')) return '组态判别';
  if (mn.includes('估算')) return '深度估算';
  if (mn.includes('易错') || mn.includes('排雷') || mn.includes('辨析')) return '易错排雷';
  if (mn.includes('计算')) return '计算依据';
  if (mn.includes('实验')) return '实验实务';
  return '必背核心';
}

export function TextbookMarginCard({
  anchor,
  noteKey,
  isChecked,
  customNote,
  isSaved = false,
  indexLabel,
  onToggleChecked,
  onUpdateCustomNote,
  onOpenContext,
  onMarkAndNext,
  nextLabel = '勾完跳下一处',
  sectionHeading,
}: TextbookMarginCardProps) {
  const [copiedPrefix, setCopiedPrefix] = useState(false);
  const [localSaved, setLocalSaved] = useState(false);

  const priorityLabel = inferPriorityTag(anchor);
  const paraBadge =
    anchor.paraIndex !== undefined && anchor.paraIndex > 0
      ? `${anchor.page || '教材'} · ¶${anchor.paraIndex}`
      : anchor.page || '教材原文';

  const locatorLine = [
    anchor.page || '教材',
    anchor.section || anchor.chapter || '',
    anchor.paraIndex !== undefined && anchor.paraIndex > 0 ? `¶${anchor.paraIndex}` : '',
  ]
    .filter(Boolean)
    .join(' · ');

  const handleCopyPrefix = async () => {
    const textToCopy = anchor.searchPrefix || anchor.fullText.slice(0, 18);
    try {
      await navigator.clipboard.writeText(textToCopy);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = textToCopy;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopiedPrefix(true);
    window.setTimeout(() => setCopiedPrefix(false), 1800);
  };

  const handleChangeNote = (val: string) => {
    onUpdateCustomNote(val);
    setLocalSaved(true);
    window.setTimeout(() => setLocalSaved(false), 1600);
  };

  const handleMarkAndNextClick = () => {
    if (!isChecked) {
      onToggleChecked();
    }
    if (onMarkAndNext) {
      onMarkAndNext();
    }
  };

  const showSaved = isSaved || localSaved || customNote.trim().length > 0;
  const showGeneral =
    Boolean(anchor.generalNote && anchor.generalNote.trim()) &&
    anchor.generalNote!.trim() !== anchor.marginNote.trim();

  return (
    <div className="tmc-wrap">
      {sectionHeading && (
        <div className="tmc-section-heading">{sectionHeading}</div>
      )}
      <article className={`folio-pair tmc-pair ${isChecked ? 'tmc-pair--checked' : ''}`}>
        {/* Left: Verbatim Textbook Quote with Golden-Amber Highlight */}
        <div className="tmc-quote">
          <div className="tmc-quote__head">
            <div className="tmc-quote__badges">
              {anchor.optionKey && (
                <span
                  className={
                    anchor.optionVerdict === 'correct'
                      ? 'tmc-opt-badge tmc-opt-badge--ok'
                      : 'tmc-opt-badge tmc-opt-badge--err'
                  }
                >
                  选项 {anchor.optionKey} {anchor.optionVerdict === 'correct' ? '✓ 正解' : '✕ 干扰'}
                </span>
              )}
              {indexLabel && <span className="tmc-seq-badge num">{indexLabel}</span>}
              {anchor.focusTag && (
                <span className="tmc-focus-chip">
                  <RichInline text={anchor.focusTag} />
                </span>
              )}
              <span className="tmc-loc-chip num">{paraBadge}</span>
              <span className="tmc-priority-chip">★ {priorityLabel}</span>
            </div>
            <button
              type="button"
              className="tmc-copy-btn"
              onClick={handleCopyPrefix}
              title={`复制段首「${anchor.searchPrefix}」用于原文检索`}
            >
              {copiedPrefix ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
              <span>{copiedPrefix ? '已复制段首' : '复制段首'}</span>
            </button>
          </div>

          <div className="tmc-quote__body textbook-quote-body">
            <HighlightedText text={anchor.fullText} highlight={anchor.highlight} />
          </div>

          <div className="tmc-quote__foot">
            <button
              type="button"
              className="tmc-locator-btn"
              onClick={() => onOpenContext(anchor.corpusId, anchor.highlight)}
              title="打开原书上下文抽屉并定位到本段"
            >
              <BookOpen size={13} aria-hidden="true" />
              <span className="tmc-locator-btn__text">{locatorLine}</span>
              <ChevronDown size={13} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Right: [批] Margin Note + Check + Personal Note + Jump Next */}
        <aside className="tmc-note" aria-label="建议写在该段书旁与个人笔记">
          <div className="tmc-note__head">
            <span className="folio-pair__note-title">
              <span className="margin-note-stamp" aria-hidden="true">批</span>
              <span>建议写在该段书旁</span>
            </span>
            <label className={isChecked ? 'tmc-check-label tmc-check-label--checked' : 'tmc-check-label'}>
              <input
                type="checkbox"
                checked={isChecked}
                onChange={onToggleChecked}
              />
              <span className="tmc-check-box" aria-hidden="true">
                {isChecked && <Check size={12} />}
              </span>
              <span>{isChecked ? '已勾' : '标记已勾'}</span>
            </label>
          </div>

          <div className="tmc-note__body">
            <RichInline text={anchor.marginNote} />
          </div>

          {showGeneral && (
            <div className="tmc-general-note">
              <strong>教材通则：</strong>
              <RichInline text={anchor.generalNote!} />
            </div>
          )}

          <div className="tmc-note__editor">
            <label htmlFor={`tmc-ta-${noteKey}`} className="visually-hidden">
              补充我自己的易错提醒或纸质书页码记号
            </label>
            <textarea
              id={`tmc-ta-${noteKey}`}
              className="tmc-textarea"
              rows={3}
              placeholder="补充我自己的易错提醒或纸质书页码记号…"
              value={customNote}
              onChange={(e) => handleChangeNote(e.target.value)}
            />
            <div className="tmc-note__foot">
              <span className={showSaved ? 'autosave-badge' : 'autosave-hint'}>
                {showSaved ? (
                  <>
                    <Check size={12} aria-hidden="true" />
                    已自动保存到本机
                  </>
                ) : (
                  '输入即自动保存到本机'
                )}
              </span>
              {onMarkAndNext && (
                <button
                  type="button"
                  className="tmc-next-btn"
                  onClick={handleMarkAndNextClick}
                >
                  <span>{nextLabel}</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </aside>
      </article>
    </div>
  );
}

/* ==================== Multi-Concept Un-Truncated Card Group ==================== */
interface TextbookMarginCardGroupProps {
  anchors: TextbookMarginAnchorData[];
  idPrefix: string;
  userState: UserAnnotationState;
  onToggleChecked: (key: string, aliasKey?: string) => void;
  onUpdateCustomNote: (key: string, note: string, aliasKey?: string) => void;
  onOpenContext: (corpusId: string, highlight?: string) => void;
  onFinishGroupNext?: () => void;
  finishNextLabel?: string;
  heading?: string;
}

export function TextbookMarginCardGroup({
  anchors,
  idPrefix,
  userState,
  onToggleChecked,
  onUpdateCustomNote,
  onOpenContext,
  onFinishGroupNext,
  finishNextLabel = '勾完跳下一题',
  heading = '带标答的课本金橙色原句与书旁批注',
}: TextbookMarginCardGroupProps) {
  // Default ALWAYS expand ALL anchors (zero hidden truncation!)
  const [collapsed, setCollapsed] = useState(false);

  const distinctChapters = useMemo(() => {
    const s = new Set<string>();
    for (const a of anchors) {
      if (a.chapter) s.add(a.chapter);
    }
    return s.size;
  }, [anchors]);

  const optionAnchoredCount = useMemo(
    () => anchors.filter((a) => Boolean(a.optionKey)).length,
    [anchors],
  );

  const checkedCount = useMemo(
    () =>
      anchors.filter((a, idx) => {
        const tbKey = `tb:${a.corpusId}`;
        const localKey = `${idPrefix}:${a.corpusId}:${a.optionKey ?? idx}`;
        return Boolean(userState.checkedIds[tbKey] || userState.checkedIds[localKey]);
      }).length,
    [anchors, idPrefix, userState.checkedIds],
  );

  if (anchors.length === 0) return null;

  const canCollapse = anchors.length > 8;
  const visibleAnchors = canCollapse && collapsed ? anchors.slice(0, 4) : anchors;

  return (
    <div className="tmc-group">
      <div className="tmc-group__head">
        <div className="tmc-group__title-row">
          <strong className="tmc-group__title">{heading}</strong>
          <span className="tmc-group__count num">
            {optionAnchoredCount > 0
              ? `逐选项全覆盖（${optionAnchoredCount} 选项 / 共 ${anchors.length} 处）· 已勾 ${checkedCount}/${anchors.length}`
              : `共 ${anchors.length} 处考点 · 已勾 ${checkedCount}/${anchors.length}`}
          </span>
          {distinctChapters >= 2 && (
            <span className="tmc-cross-badge">跨 {distinctChapters} 章综合</span>
          )}
        </div>
        {canCollapse && (
          <button
            type="button"
            className="tmc-toggle-btn"
            onClick={() => setCollapsed((v) => !v)}
          >
            {collapsed ? (
              <>
                <ChevronDown size={13} aria-hidden="true" />
                <span>展开全部 {anchors.length} 处</span>
              </>
            ) : (
              <>
                <ChevronUp size={13} aria-hidden="true" />
                <span>收起至前 4 处</span>
              </>
            )}
          </button>
        )}
      </div>

      <div className="tmc-group__list">
        {visibleAnchors.map((anc, idx) => {
          const tbKey = `tb:${anc.corpusId}`;
          const localKey = `${idPrefix}:${anc.corpusId}:${anc.optionKey ?? idx}`;
          const domId = `tmc-${idPrefix}-${idx}`;
          const isChecked = Boolean(userState.checkedIds[tbKey] || userState.checkedIds[localKey]);
          const customNote = userState.customNotes[localKey] ?? userState.customNotes[tbKey] ?? '';
          const hasNextInGroup = idx < visibleAnchors.length - 1;

          return (
            <div key={`${anc.corpusId}-${anc.optionKey ?? idx}`} id={domId}>
              <TextbookMarginCard
                anchor={anc}
                noteKey={localKey}
                indexLabel={
                  anc.optionKey
                    ? undefined
                    : anchors.length > 1
                      ? `考点 ${idx + 1}/${anchors.length}`
                      : undefined
                }
                isChecked={isChecked}
                customNote={customNote}
                onToggleChecked={() => onToggleChecked(tbKey, localKey)}
                onUpdateCustomNote={(val) => onUpdateCustomNote(localKey, val, tbKey)}
                onOpenContext={onOpenContext}
                nextLabel={
                  hasNextInGroup
                    ? `勾完跳下一处 (${idx + 2}/${anchors.length})`
                    : onFinishGroupNext
                      ? finishNextLabel
                      : '标记已勾'
                }
                onMarkAndNext={
                  hasNextInGroup
                    ? () => {
                        document
                          .getElementById(`tmc-${idPrefix}-${idx + 1}`)
                          ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                      }
                    : onFinishGroupNext
                }
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
