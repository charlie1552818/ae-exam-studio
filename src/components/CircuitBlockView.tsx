import { useEffect, useMemo, useState } from 'react';
import { Cpu, LineChart, ChevronDown, ChevronRight } from 'lucide-react';

export interface CircuitMapEntry {
  svg: string;
  caption: string;
  matchKeys: string[];
  kind: 'circuit' | 'figure';
}

let cachedMap: Map<string, CircuitMapEntry> | null = null;
let inflightPromise: Promise<Map<string, CircuitMapEntry>> | null = null;

function normalizeKey(raw: string): string {
  return raw
    .replace(/^Caption\s*:\s*/i, '')
    .replace(/[（(]/g, '(')
    .replace(/[）)]/g, ')')
    .replace(/\s+/g, '')
    .trim()
    .toLowerCase();
}

function extractFigureCode(raw: string): string | null {
  const m = raw.replace(/\s+/g, '').match(/^(题?\d+[-.]\d+图(?:\([a-z0-9]+\)|（[a-z0-9]+）)?)/i);
  return m ? normalizeKey(m[1]) : null;
}

function buildLookup(entries: CircuitMapEntry[]): Map<string, CircuitMapEntry> {
  const map = new Map<string, CircuitMapEntry>();
  for (const entry of entries) {
    const keys = new Set<string>([entry.caption, ...(entry.matchKeys || [])]);
    for (const k of keys) {
      if (!k) continue;
      const nk = normalizeKey(k);
      if (nk && !map.has(nk)) map.set(nk, entry);
      const code = extractFigureCode(k);
      if (code && !map.has(code)) map.set(code, entry);
    }
  }
  return map;
}

export function loadCircuitMap(): Promise<Map<string, CircuitMapEntry>> {
  if (cachedMap) return Promise.resolve(cachedMap);
  if (!inflightPromise) {
    const url = `${import.meta.env.BASE_URL}circuits/circuit-map.json`;
    inflightPromise = fetch(url)
      .then((res) => (res.ok ? res.json() : []))
      .then((data: CircuitMapEntry[]) => {
        cachedMap = buildLookup(Array.isArray(data) ? data : []);
        return cachedMap;
      })
      .catch(() => {
        cachedMap = new Map();
        return cachedMap;
      });
  }
  return inflightPromise;
}

function useCircuitMap(): Map<string, CircuitMapEntry> | null {
  const [map, setMap] = useState<Map<string, CircuitMapEntry> | null>(cachedMap);
  useEffect(() => {
    if (cachedMap) {
      setMap(cachedMap);
      return;
    }
    let alive = true;
    loadCircuitMap().then((m) => {
      if (alive) setMap(m);
    });
    return () => {
      alive = false;
    };
  }, []);
  return map;
}

export function isCircuitOrFigureBlock(text: string): boolean {
  const t = text.trimStart();
  return t.startsWith('```circuit') || t.startsWith('```figure');
}

function parseFencedCircuit(raw: string): {
  kind: 'circuit' | 'figure';
  caption: string;
  bodyLines: string[];
} {
  let trimmed = raw.trim();
  const isFigure = trimmed.startsWith('```figure');
  const kind: 'circuit' | 'figure' = isFigure ? 'figure' : 'circuit';
  trimmed = trimmed.replace(/^```(?:circuit|figure)\s*/i, '').replace(/```\s*$/, '').trim();

  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trimEnd())
    .filter((l) => l.trim().length > 0);

  if (lines.length === 0) {
    return { kind, caption: isFigure ? '教材特性曲线 / 波形图' : '教材电路原理图', bodyLines: [] };
  }

  let first = lines[0].trim();
  let rest = lines.slice(1);

  // Handle legacy single-line flattened circuit block if any remains
  if (rest.length === 0) {
    const splitMatch = first.match(/^(.*?)((?:Rails|Nodes|Active devices?|Components|Ports|Type|Axes|Terminals|Reference|Subfigure|Input|OpAmp|Transformer|IC)\s*:.*)$/);
    if (splitMatch && splitMatch[1].trim()) {
      first = splitMatch[1].trim();
      rest = [splitMatch[2].trim()];
    }
  }

  const caption = first.replace(/^Caption\s*:\s*/i, '').trim();
  return { kind, caption, bodyLines: rest };
}

export function CircuitBlockView({
  raw,
  compact = false,
}: {
  raw: string;
  compact?: boolean;
}) {
  const circuitMap = useCircuitMap();
  const [showNetlist, setShowNetlist] = useState(false);

  const parsed = useMemo(() => parseFencedCircuit(raw), [raw]);

  const matched = useMemo(() => {
    if (!circuitMap || !parsed.caption) return null;
    const nk = normalizeKey(parsed.caption);
    if (circuitMap.has(nk)) return circuitMap.get(nk)!;
    const code = extractFigureCode(parsed.caption);
    if (code && circuitMap.has(code)) return circuitMap.get(code)!;
    // Partial prefix match for captions with trailing notes
    for (const [k, entry] of circuitMap.entries()) {
      if (k.length >= 4 && (nk.startsWith(k) || k.startsWith(nk))) {
        return entry;
      }
    }
    return null;
  }, [circuitMap, parsed.caption]);

  const baseUrl = import.meta.env.BASE_URL;

  if (matched) {
    const src = `${baseUrl}${matched.svg.replace(/^\//, '')}`;
    return (
      <figure className={compact ? 'circuit-card circuit-card--compact' : 'circuit-card'}>
        <div className="circuit-card__head">
          <span className="circuit-card__badge">
            {matched.kind === 'figure' ? (
              <LineChart size={13} aria-hidden="true" />
            ) : (
              <Cpu size={13} aria-hidden="true" />
            )}
            <span>{matched.kind === 'figure' ? '标准特性曲线 / 波形图' : '标准矢量电路原理图'}</span>
          </span>
          <span className="circuit-card__title">{matched.caption || parsed.caption}</span>
          {parsed.bodyLines.length > 0 && (
            <button
              type="button"
              className="btn btn--ghost btn--xs"
              onClick={() => setShowNetlist((v) => !v)}
            >
              {showNetlist ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
              <span>{showNetlist ? '收起网表' : '查看网表'}</span>
            </button>
          )}
        </div>
        <div className="circuit-card__stage">
          <img src={src} alt={matched.caption || parsed.caption} className="circuit-card__img" loading="lazy" />
        </div>
        {showNetlist && parsed.bodyLines.length > 0 && (
          <pre className="circuit-card__netlist">
            <code>{parsed.bodyLines.join('\n')}</code>
          </pre>
        )}
      </figure>
    );
  }

  // Structured clean fallback card for body textbook figures without a dedicated SVG yet
  return (
    <figure className={compact ? 'circuit-card circuit-card--compact circuit-card--spec' : 'circuit-card circuit-card--spec'}>
      <div className="circuit-card__head">
        <span className="circuit-card__badge">
          {parsed.kind === 'figure' ? (
            <LineChart size={13} aria-hidden="true" />
          ) : (
            <Cpu size={13} aria-hidden="true" />
          )}
          <span>{parsed.kind === 'figure' ? '教材插图说明' : '电路拓扑网表'}</span>
        </span>
        <span className="circuit-card__title">{parsed.caption}</span>
      </div>
      {parsed.bodyLines.length > 0 && (
        <ul className="circuit-card__spec-list">
          {(compact ? parsed.bodyLines.slice(0, 6) : parsed.bodyLines).map((line, i) => (
            <li key={i} className="circuit-card__spec-item">
              {line.replace(/^[-•]\s*/, '')}
            </li>
          ))}
          {compact && parsed.bodyLines.length > 6 && (
            <li className="circuit-card__spec-more">…（点击「打开原书上下文」查看完整拓扑说明）</li>
          )}
        </ul>
      )}
    </figure>
  );
}
