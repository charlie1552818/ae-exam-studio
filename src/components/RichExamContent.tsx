import { useEffect, useId, useMemo, useState } from 'react';
import { Check, Copy, X, ZoomIn } from 'lucide-react';
import { renderLatexHtml, tokenizeRichInline } from '../utils/autoLatex';
import { CircuitBlockView } from './CircuitBlockView';

let mermaidInitialized = false;

function CodeBlockWithTools({ code, lang }: { code: string; lang?: string }) {
  const [copied, setCopied] = useState(false);
  const lines = useMemo(() => code.replace(/\n$/, '').split('\n'), [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="code-card">
      <div className="code-card__head">
        <span className="code-card__lang">{lang ? lang.toUpperCase() : 'CODE'}</span>
        <button type="button" className="btn btn--ghost btn--xs" onClick={handleCopy}>
          {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
          <span>{copied ? '已复制' : '复制代码'}</span>
        </button>
      </div>
      <pre className="exam-code-block">
        <code>
          {lines.map((line, i) => (
            <span key={i} className="code-line">
              <span className="code-line__num num" aria-hidden="true">
                {i + 1}
              </span>
              <span className="code-line__text">{line || ' '}</span>
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}

async function getMermaid() {
  const mod = await import('mermaid');
  const mermaid = mod.default;
  if (!mermaidInitialized) {
    mermaid.initialize({
      startOnLoad: false,
      theme: 'base',
      securityLevel: 'loose',
      themeVariables: {
        background: '#F8F6F1',
        primaryColor: '#EFEAE0',
        primaryTextColor: '#1B1A17',
        primaryBorderColor: '#1B1A17',
        lineColor: '#4A4740',
        secondaryColor: '#EAE4D6',
        tertiaryColor: '#F8F6F1',
        edgeLabelBackground: '#F8F6F1',
        fontFamily: '"PingFang SC", "PingFang Local", "苹方", "Hiragino Sans GB", "Noto Sans SC", "Microsoft YaHei", sans-serif',
        fontSize: '13px',
      },
    });
    mermaidInitialized = true;
  }
  return mermaid;
}

function MermaidDiagram({ code }: { code: string }) {
  const rawId = useId();
  const safeId = useMemo(() => `mmd_${rawId.replace(/[^a-zA-Z0-9]/g, '')}`, [rawId]);
  const [svg, setSvg] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const [showSource, setShowSource] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setSvg(null);
    setFailed(false);

    (async () => {
      try {
        const mermaid = await getMermaid();
        const result = await mermaid.render(`${safeId}_${Date.now()}`, code);
        if (!cancelled) {
          setSvg(result.svg);
        }
      } catch {
        if (!cancelled) {
          setFailed(true);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [code, safeId]);

  return (
    <div className="mermaid-box">
      <div className="mermaid-box__head">
        <span className="mermaid-box__label">结构化拓扑 / 时序图示</span>
        <button
          type="button"
          className="btn btn--quiet btn--sm"
          onClick={() => setShowSource((v) => !v)}
        >
          {showSource ? '返回图示' : '查看源码'}
        </button>
      </div>
      {showSource || failed ? (
        <pre className="exam-code-block">
          <code>{code}</code>
        </pre>
      ) : svg ? (
        <div
          className="mermaid-box__svg"
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      ) : (
        <div className="mermaid-box__loading">正在绘制图示…</div>
      )}
    </div>
  );
}

function resolveMediaUrl(rawSrc: string): string {
  if (/^(https?:|data:|blob:|\/)/i.test(rawSrc)) {
    return rawSrc;
  }
  const base = import.meta.env.BASE_URL || '/';
  return `${base.endsWith('/') ? base : `${base}/`}${rawSrc.replace(/^\.?\//, '')}`;
}

export function ExamImageFigure({ alt, src }: { alt: string; src: string }) {
  const [zoomed, setZoomed] = useState(false);
  const resolvedSrc = useMemo(() => resolveMediaUrl(src), [src]);

  useEffect(() => {
    if (!zoomed) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomed(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [zoomed]);

  return (
    <>
      <figure className="rich-exam__figure">
        <div className="rich-exam__figure-head">
          <span className="rich-exam__figure-label">{alt || '电路原理图 / 题目原图'}</span>
          <button
            type="button"
            className="btn btn--quiet btn--sm"
            onClick={() => setZoomed(true)}
            aria-label="放大查看原图"
          >
            <ZoomIn size={13} aria-hidden="true" />
            <span>放大看图</span>
          </button>
        </div>
        <button
          type="button"
          className="rich-exam__figure-btn"
          onClick={() => setZoomed(true)}
          title="点击放大查看高清电路图 / 原图"
        >
          <img
            src={resolvedSrc}
            alt={alt || '电路原理图 / 题目原图'}
            className="rich-exam__img"
            loading="lazy"
          />
        </button>
      </figure>

      {zoomed && (
        <div
          className="exam-img-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={alt || '原图放大预览'}
          onClick={() => setZoomed(false)}
        >
          <div className="exam-img-lightbox__inner" onClick={(e) => e.stopPropagation()}>
            <div className="exam-img-lightbox__bar">
              <span className="exam-img-lightbox__title">{alt || '电路原理图 / 题目原图'}</span>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={() => setZoomed(false)}
              >
                <X size={14} aria-hidden="true" />
                <span>关闭 (ESC)</span>
              </button>
            </div>
            <div className="exam-img-lightbox__body">
              <img
                src={resolvedSrc}
                alt={alt || '电路原理图 / 题目原图'}
                className="exam-img-lightbox__img"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export function stripMarkdownPlain(text: string): string {
  return text
    .replace(/\$\$([^$]+)\$\$/g, '$1')
    .replace(/\$([^$\n]+)\$/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\times/g, '×')
    .trim();
}

export function RichInline({ text, autoLatex = true }: { text: string; autoLatex?: boolean }) {
  const nodes = useMemo(() => tokenizeRichInline(text, autoLatex), [text, autoLatex]);

  return (
    <>
      {nodes.map((node, idx) => {
        if (node.kind === 'text') return <span key={idx}>{node.val}</span>;
        if (node.kind === 'bold') {
          return (
            <strong key={idx}>
              <RichInline text={node.val} autoLatex={autoLatex} />
            </strong>
          );
        }
        if (node.kind === 'italic') {
          return (
            <em key={idx}>
              <RichInline text={node.val} autoLatex={autoLatex} />
            </em>
          );
        }
        if (node.kind === 'code') {
          return (
            <code key={idx} className="inline-code">
              {node.val}
            </code>
          );
        }
        const cls = node.display
          ? 'katex-display-wrap'
          : node.isFormula
            ? 'katex-inline-wrap katex-inline-wrap--formula'
            : 'katex-inline-wrap katex-inline-wrap--atom';
        return (
          <span
            key={idx}
            className={cls}
            dangerouslySetInnerHTML={{ __html: renderLatexHtml(node.val, node.display) }}
          />
        );
      })}
    </>
  );
}

type Block =
  | { kind: 'heading'; text: string }
  | { kind: 'displayMath'; tex: string }
  | { kind: 'mermaid'; code: string }
  | { kind: 'circuit'; raw: string }
  | { kind: 'image'; alt: string; src: string }
  | { kind: 'code'; lang: string; code: string }
  | { kind: 'table'; headers: string[]; rows: string[][] }
  | { kind: 'list'; items: Array<{ indent: number; text: string }> }
  | { kind: 'quote'; lines: string[] }
  | { kind: 'para'; text: string };

function splitTableRow(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, '').replace(/\|$/, '');
  return trimmed.split('|').map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  const cells = splitTableRow(line);
  return cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(c));
}

function parseBlocks(markdown: string): Block[] {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const blocks: Block[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code / mermaid block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim().toLowerCase();
      const buf: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        buf.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      const code = buf.join('\n').trimEnd();
      if (lang === 'mermaid') {
        blocks.push({ kind: 'mermaid', code });
      } else if (lang === 'circuit' || lang === 'figure') {
        blocks.push({ kind: 'circuit', raw: `\`\`\`${lang}\n${code}\n\`\`\`` });
      } else {
        blocks.push({ kind: 'code', lang, code });
      }
      continue;
    }

    // Multi-line or single-line display math block $$...$$
    if (trimmed.startsWith('$$')) {
      if (trimmed.length > 4 && trimmed.endsWith('$$')) {
        blocks.push({ kind: 'displayMath', tex: trimmed.slice(2, -2).trim() });
        i += 1;
        continue;
      }
      const mBuf: string[] = [];
      const firstRest = trimmed.slice(2).trim();
      if (firstRest) mBuf.push(firstRest);
      i += 1;
      while (i < lines.length && !lines[i].trim().endsWith('$$')) {
        mBuf.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) {
        const lastRest = lines[i].trim().slice(0, -2).trim();
        if (lastRest) mBuf.push(lastRest);
        i += 1;
      }
      blocks.push({ kind: 'displayMath', tex: mBuf.join('\n').trim() });
      continue;
    }

    // Standalone markdown image ![alt](src) — supports nested brackets in alt text
    const imgMatch = trimmed.match(/^!\[(.+)\]\(([^()\s]+)\)$/);
    if (imgMatch) {
      blocks.push({ kind: 'image', alt: imgMatch[1].trim(), src: imgMatch[2].trim() });
      i += 1;
      continue;
    }

    // Subheading (### or ####)
    if (/^#{2,5}\s+/.test(trimmed)) {
      blocks.push({ kind: 'heading', text: trimmed.replace(/^#{2,5}\s+/, '') });
      i += 1;
      continue;
    }

    // Markdown table
    if (trimmed.startsWith('|') && i + 1 < lines.length && lines[i + 1].trim().startsWith('|') && isTableSeparator(lines[i + 1])) {
      const headers = splitTableRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      blocks.push({ kind: 'table', headers, rows });
      continue;
    }

    // Bullet list
    if (/^\s*[-*]\s+/.test(line)) {
      const items: Array<{ indent: number; text: string }> = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i])) {
        const m = lines[i].match(/^(\s*)[-*]\s+(.*)$/);
        if (m) {
          items.push({ indent: m[1].length >= 2 ? 1 : 0, text: m[2].trim() });
        }
        i += 1;
      }
      blocks.push({ kind: 'list', items });
      continue;
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const qLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        qLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i += 1;
      }
      blocks.push({ kind: 'quote', lines: qLines });
      continue;
    }

    // Normal paragraph (gather consecutive text lines)
    const pLines: string[] = [line];
    i += 1;
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('$$') &&
      !/^!\[(.+)\]\(([^()\s]+)\)$/.test(lines[i].trim()) &&
      !/^#{2,5}\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('|') &&
      !/^\s*[-*]\s+/.test(lines[i]) &&
      !lines[i].trim().startsWith('>')
    ) {
      pLines.push(lines[i]);
      i += 1;
    }
    blocks.push({ kind: 'para', text: pLines.join('\n') });
  }

  return blocks;
}

export function RichExamContent({ markdown }: { markdown: string }) {
  const blocks = useMemo(() => parseBlocks(markdown), [markdown]);

  return (
    <div className="rich-exam">
      {blocks.map((block, idx) => {
        if (block.kind === 'heading') {
          return (
            <h4 key={idx} className="rich-exam__subhead">
              <RichInline text={block.text} />
            </h4>
          );
        }
        if (block.kind === 'displayMath') {
          return (
            <div
              key={idx}
              className="katex-display-wrap"
              dangerouslySetInnerHTML={{ __html: renderLatexHtml(block.tex, true) }}
            />
          );
        }
        if (block.kind === 'mermaid') {
          return <MermaidDiagram key={idx} code={block.code} />;
        }
        if (block.kind === 'circuit') {
          return <CircuitBlockView key={idx} raw={block.raw} />;
        }
        if (block.kind === 'image') {
          return <ExamImageFigure key={idx} alt={block.alt} src={block.src} />;
        }
        if (block.kind === 'code') {
          return <CodeBlockWithTools key={idx} code={block.code} lang={block.lang} />;
        }
        if (block.kind === 'table') {
          return (
            <div key={idx} className="exam-table-scroll">
              <table className="bundle-table exam-md-table">
                <thead>
                  <tr>
                    {block.headers.map((h, hi) => (
                      <th key={hi}>
                        <RichInline text={h} />
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {block.rows.map((row, ri) => (
                    <tr key={ri}>
                      {block.headers.map((_, ci) => (
                        <td key={ci}>
                          <RichInline text={row[ci] ?? ''} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (block.kind === 'list') {
          return (
            <ul key={idx} className="rich-exam__list">
              {block.items.map((item, ii) => (
                <li
                  key={ii}
                  className={item.indent > 0 ? 'rich-exam__li rich-exam__li--nested' : 'rich-exam__li'}
                >
                  <RichInline text={item.text} />
                </li>
              ))}
            </ul>
          );
        }
        if (block.kind === 'quote') {
          return (
            <blockquote key={idx} className="rich-exam__quote">
              {block.lines.map((line, li) => (
                <div key={li}>
                  <RichInline text={line} />
                </div>
              ))}
            </blockquote>
          );
        }
        return (
          <p key={idx} className="rich-exam__para">
            {block.text.split('\n').map((seg, si, arr) => (
              <span key={si}>
                <RichInline text={seg} />
                {si < arr.length - 1 && <br />}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
