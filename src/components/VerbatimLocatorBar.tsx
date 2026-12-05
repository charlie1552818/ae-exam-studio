import { Fragment, useMemo, useState } from 'react';
import katex from 'katex';
import { BookOpen, Check, Copy } from 'lucide-react';
import type { TextbookLocator, VerbatimCitation } from '../types';
import { CircuitBlockView, isCircuitOrFigureBlock } from './CircuitBlockView';

function safeRenderKatex(expr: string, displayMode: boolean): string {
  try {
    return katex.renderToString(expr.trim(), {
      throwOnError: false,
      displayMode,
      strict: 'ignore',
    });
  } catch {
    return expr;
  }
}

type InlineToken =
  | { kind: 'text'; val: string }
  | { kind: 'math'; val: string; display: boolean }
  | { kind: 'code'; val: string }
  | { kind: 'bold'; val: string };

const INLINE_TOKEN_RE =
  /\$\$([^$]+)\$\$|\$([^$\n]+)\$|`([^`\n]+)`|\*\*([^*\n]+)\*\*|(\\(?:frac\{[^{}]+\}\{[^{}]+\}|(?:text|mathrm|operatorname|mathbf)\{[^{}]+\}|(?:times|cdot|le|leq|ge|geq|neq|ne|approx|pm|infty|dots|cdots|ldots|to|rightarrow|leftarrow|Rightarrow|in|notin|subset|cup|cap|lfloor|rfloor|lceil|rceil|log_2|log|sum|prod)\b))/g;

function tokenizeInline(segment: string): InlineToken[] {
  const out: InlineToken[] = [];
  const re = new RegExp(INLINE_TOKEN_RE.source, 'g');
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(segment)) !== null) {
    if (m.index > last) {
      out.push({ kind: 'text', val: segment.slice(last, m.index) });
    }
    if (m[1] !== undefined) {
      out.push({ kind: 'math', val: m[1], display: true });
    } else if (m[2] !== undefined) {
      out.push({ kind: 'math', val: m[2], display: false });
    } else if (m[3] !== undefined) {
      out.push({ kind: 'code', val: m[3] });
    } else if (m[4] !== undefined) {
      out.push({ kind: 'bold', val: m[4] });
    } else if (m[5] !== undefined) {
      out.push({ kind: 'math', val: m[5], display: false });
    }
    last = re.lastIndex;
  }
  if (last < segment.length) {
    out.push({ kind: 'text', val: segment.slice(last) });
  }
  return out;
}

function renderInlineTokens(segment: string, keyPrefix: string) {
  const tokens = tokenizeInline(segment);
  return (
    <>
      {tokens.map((tok, i) => {
        const k = `${keyPrefix}-${i}`;
        if (tok.kind === 'math') {
          return (
            <span
              key={k}
              className={tok.display ? 'katex-display-wrap' : 'katex-inline-wrap'}
              dangerouslySetInnerHTML={{ __html: safeRenderKatex(tok.val, tok.display) }}
            />
          );
        }
        if (tok.kind === 'code') {
          return (
            <code key={k} className="inline-code">
              {tok.val}
            </code>
          );
        }
        if (tok.kind === 'bold') {
          return <strong key={k}>{tok.val}</strong>;
        }
        return <Fragment key={k}>{tok.val}</Fragment>;
      })}
    </>
  );
}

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

  ranges.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const merged: Array<[number, number]> = [];
  for (const [s, e] of ranges) {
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
            {renderInlineTokens(span.text, `m-${idx}`)}
          </mark>
        ) : (
          <Fragment key={idx}>{renderInlineTokens(span.text, `t-${idx}`)}</Fragment>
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
