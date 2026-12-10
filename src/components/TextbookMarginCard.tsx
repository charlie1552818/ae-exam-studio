import { useState } from 'react';
import { ArrowRight, BookOpen, Check, ChevronDown, Copy } from 'lucide-react';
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
}

interface TextbookMarginCardProps {
  anchor: TextbookMarginAnchorData;
  noteKey: string;
  isChecked: boolean;
  customNote: string;
  isSaved?: boolean;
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
  if (mn.includes('易错') || mn.includes('排雷') || mn.includes('辨析')) return '易错排雷';
  if (mn.includes('计算') || mn.includes('估算')) return '计算依据';
  if (mn.includes('实验')) return '实验实务';
  return '必背核心';
}

export function TextbookMarginCard({
  anchor,
  noteKey,
  isChecked,
  customNote,
  isSaved = false,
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
