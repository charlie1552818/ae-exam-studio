import { Fragment, useMemo, useState } from 'react';
import { BookOpen, Check, Copy } from 'lucide-react';
import type { TextbookLocator, VerbatimCitation } from '../types';
import { CircuitBlockView, isCircuitOrFigureBlock } from './CircuitBlockView';
import { RichInline } from './RichExamContent';

function splitHighlightSpans(
  source: string,
  highlight?: string,
): Array<{ text: string; marked: boolean }> {
  if (!highlight || !highlight.trim()) return [{ text: source, marked: false }];
  const phrases = highlight
    .split('||')
    .map((p) => p.trim())
    .filter((p) => p.length > 0);
  if (phrases.length === 0) return [{ text: source, marked: false }];

  const lowerSrc = source.toLowerCase();
  const ranges: Array<[number, number]> = [];

  for (const phrase of phrases) {
    const lowerQ = phrase.toLowerCase();
    let cursor = 0;
    let pos = lowerSrc.indexOf(lowerQ, cursor);
    while (pos !== -1) {
      ranges.push([pos, pos + phrase.length]);
      cursor = pos + phrase.length;
      pos = lowerSrc.indexOf(lowerQ, cursor);
    }
  }

  if (ranges.length === 0) return [{ text: source, marked: false }];

  // Never split inside a $$...$$ or $...$ math expression; expand overlapping highlight ranges to math boundaries
  const mathRanges: Array<[number, number]> = [];
  const mathRe = /\$\$[^$]+\$\$|\$[^$\n]+\$/g;
  let mm: RegExpExecArray | null;
  while ((mm = mathRe.exec(source)) !== null) {
    mathRanges.push([mm.index, mm.index + mm[0].length]);
  }
  const safeRanges: Array<[number, number]> = ranges.map(([s, e]) => {
    let ns = s;
    let ne = e;
    for (const [ms, me] of mathRanges) {
      if (ns > ms && ns < me) ns = ms;
      if (ne > ms && ne < me) ne = me;
    }
    return [ns, ne];
  });

  safeRanges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const merged: Array<[number, number]> = [];
  for (const [s, e] of safeRanges) {
    if (merged.length === 0 || s > merged[merged.length - 1][1]) {
      merged.push([s, e]);
    } else if (e > merged[merged.length - 1][1]) {
      merged[merged.length - 1][1] = e;
    }
  }

  const out: Array<{ text: string; marked: boolean }> = [];
  let cursor = 0;
  for (const [s, e] of merged) {
    if (s > cursor) out.push({ text: source.slice(cursor, s), marked: false });
    out.push({ text: source.slice(s, e), marked: true });
    cursor = e;
  }
  if (cursor < source.length) out.push({ text: source.slice(cursor), marked: false });
  return out;
}

function cleanSnippetRaw(text: string, stripBoxDrawing: boolean): string {
  let out = text;
  if (stripBoxDrawing) {
    // Clean Word table box-drawing borders (│ ─ ┌ ┐ └ ┘ ├ ┤ ┬ ┴ ┼ ┃ ━ ═) into tidy separators
    out = out
      .replace(/[┌┐└┘├┤┬┴┼─━═]{2,}/g, ' ')
      .replace(/\s*[│┃║]\s*/g, ' · ')
      .replace(/^\s*·\s*|\s*·\s*$/g, '')
      .replace(/(\s*·\s*){2,}/g, ' · ')
      .replace(/\s{2,}/g, ' ');
  }
  return out;
}

/**
 * Renders verbatim textbook quotes and search snippets cleanly:
 * - Highlights full key exam sentences / clauses (supporting multi-clause `||` and inline KaTeX formulas) in golden-amber `<mark className="verbatim-mark">`
 * - Parses $$...$$, $...$, `code`, **bold**, and bare LaTeX expressions via KaTeX
 * - Cleans Word box-drawing border artifacts when requested
 */
export function HighlightedText({
  text,
  highlight,
  cleanBoxDrawing = false,
  compactCircuit = false,
}: {
  text: string;
  highlight?: string;
  cleanBoxDrawing?: boolean;
  compactCircuit?: boolean;
}) {
  const isCircuit = isCircuitOrFigureBlock(text);
  const spans = useMemo(() => {
    if (isCircuit) return [];
    const cleaned = cleanSnippetRaw(text, cleanBoxDrawing);
    return splitHighlightSpans(cleaned, highlight);
  }, [text, highlight, cleanBoxDrawing, isCircuit]);

  if (isCircuit) {
    return <CircuitBlockView raw={text} compact={compactCircuit} />;
  }

  return (
    <>
      {spans.map((span, idx) =>
        span.marked ? (
          <mark key={idx} className="verbatim-mark">
            <RichInline text={span.text} />
          </mark>
        ) : (
          <Fragment key={idx}>
            <RichInline text={span.text} />
          </Fragment>
        ),
      )}
    </>
  );
}

export function LocatorBar({
  locator,
  onOpenContext,
}: {
  locator: TextbookLocator;
  onOpenContext: (corpusId: string, highlight?: string) => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(locator.searchPrefix);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = locator.searchPrefix;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const shortDoc = locator.docFile.replace('AE_textbook_', '');

  return (
    <div className="locator-bar">
      <div className="locator-bar__breadcrumb">
        <span>{locator.chapter}</span>
        {locator.section && (
          <>
            <span className="locator-sep" aria-hidden="true">›</span>
            <span>{locator.section}</span>
          </>
        )}
        {locator.page && (
          <>
            <span className="locator-sep" aria-hidden="true">›</span>
            <span className="num">{locator.page}</span>
          </>
        )}
        <span className="locator-dot" aria-hidden="true">·</span>
        <span className="locator-file">{shortDoc}</span>
        <span className="locator-dot" aria-hidden="true">·</span>
        <span className="num">第 {locator.paraIndex} 段</span>
      </div>

      <div className="locator-actions">
        <button
          type="button"
          className="btn btn--ghost btn--xs"
          onClick={handleCopy}
          title={`复制段首「${locator.searchPrefix}」用于 Word Ctrl+F`}
        >
          {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
          <span>{copied ? '已复制段首' : '复制搜索段首'}</span>
        </button>
        <button
          type="button"
          className="btn btn--ghost btn--xs"
          onClick={() => onOpenContext(locator.corpusId)}
        >
          <BookOpen size={13} aria-hidden="true" />
          <span>原书上下文</span>
        </button>
      </div>
    </div>
  );
}

export function VerbatimCitationBlock({
  citation,
  onOpenContext,
}: {
  citation: VerbatimCitation;
  onOpenContext: (corpusId: string, highlight?: string) => void;
}) {
  const isCircuit = isCircuitOrFigureBlock(citation.quote);
  return (
    <div className="verbatim-cite-block">
      <div className="verbatim-cite-quote">
        {isCircuit ? (
          <CircuitBlockView raw={citation.quote} />
        ) : (
          <>「<HighlightedText text={citation.quote} />」</>
        )}
      </div>
      <LocatorBar
        locator={citation}
        onOpenContext={(id) => onOpenContext(id, isCircuit ? undefined : citation.quote)}
      />
    </div>
  );
}
