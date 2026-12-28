import { useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Check, ChevronDown, HelpCircle, Search, X } from 'lucide-react';
import type { MockPaper, MockPaperCategory } from '../types';

export const PAPER_CATEGORY_ORDER: Array<{
  id: MockPaperCategory;
  label: string;
  shortLabel: string;
}> = [
  { id: 'gdut_real', label: '广工历年真题卷', shortLabel: '广工真题' },
  { id: 'mock_paper', label: '期末真题与试题汇总', shortLabel: '期末与汇总' },
  { id: 'uni_mock', label: '大学期末模拟试题集', shortLabel: '模拟试题一至十八' },
  { id: 'rain_hw', label: '雨课堂作业卷', shortLabel: '雨课堂作业' },
  { id: 'teacher_focus', label: '老师强调与同风格专题卷', shortLabel: '老师重点' },
  { id: 'ch5_sprint', label: '第 5 章负反馈 30 分专项卷', shortLabel: '负反馈专项' },
  { id: 'textbook', label: '教材各章课后习题卷', shortLabel: '教材习题' },
  { id: 'ppt', label: '雨课堂课件例题与实验卷', shortLabel: '课件与实验' },
  { id: 'chapter_drill', label: '分章基础强化训练', shortLabel: '章节强化' },
];

export function resolvePaperCategory(p: MockPaper): MockPaperCategory {
  if (p.category) return p.category;
  if (p.title.includes('广东工业大学') || p.title.includes('广工')) return 'gdut_real';
  if (p.title.includes('大学期末模拟试题')) return 'uni_mock';
  if (p.title.includes('雨课堂作业')) return 'rain_hw';
  if (p.id >= 30 && p.id <= 32) return 'teacher_focus';
  if (p.id >= 27 && p.id <= 29) return 'ch5_sprint';
  if (p.id >= 11 && p.id <= 19) return 'textbook';
  if (p.id === 10 || (p.id >= 20 && p.id <= 26)) return 'ppt';
  if (p.id === 1 || p.id === 2 || p.title.includes('模拟试卷') || p.title.includes('试题汇总')) {
    return 'mock_paper';
  }
  return 'chapter_drill';
}

/** Compact circular progress ring for top bar & status widgets */
export function ProgressRing({
  value,
  max,
  size = 24,
  strokeWidth = 2.6,
  ariaLabel,
}: {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
  ariaLabel?: string;
}) {
  const pct = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  const r = (size - strokeWidth) / 2;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - pct);
  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="progress-ring"
      aria-label={ariaLabel}
      role={ariaLabel ? 'img' : undefined}
      aria-hidden={ariaLabel ? undefined : true}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="var(--color-border-strong)"
        strokeWidth={strokeWidth}
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke="var(--color-accent)"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
    </svg>
  );
}

/** Shared content-role legend + usage tip popover */
export function UsageTipPopover({
  label = '使用说明',
  summary,
  showRoleLegend = true,
}: {
  label?: string;
  summary: string;
  showRoleLegend?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="tip-popover-wrap" ref={wrapRef}>
      <button
        type="button"
        className="btn btn--ghost btn--sm"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((v) => !v)}
      >
        <HelpCircle size={15} aria-hidden="true" />
        <span>{label}</span>
      </button>

      {open && (
        <div className="tip-popover" role="dialog" aria-label={label}>
          <div className="tip-popover__head">
            <strong>快速上手</strong>
            <button
              type="button"
              className="icon-btn icon-btn--xs"
              aria-label="关闭使用说明"
              onClick={() => setOpen(false)}
            >
              <X size={14} aria-hidden="true" />
            </button>
          </div>
          <p className="tip-popover__body">{summary}</p>
          {showRoleLegend && (
            <div className="role-legend" aria-label="内容区块样式图例">
              <div className="role-legend__title">全站统一色块图例</div>
              <div className="role-legend__grid">
                <span className="role-swatch role-swatch--question">原题：暖白强边框卡片</span>
                <span className="role-swatch role-swatch--guide">辅导精讲：暖灰柔底 + 墨色竖条</span>
                <span className="role-swatch role-swatch--textbook">教材原文：暖米古籍底 + 宋体</span>
                <span className="role-swatch role-swatch--pitfall">避坑提醒：赭石警示块</span>
                <span className="role-swatch role-swatch--answer">标准答案：松绿标答卡</span>
              </div>
            </div>
          )}
          <div className="tip-popover__meta num">
            <span>
              版本 v{typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '1.2.0'} · 构建于{' '}
              {typeof __BUILD_DATE__ !== 'undefined' ? __BUILD_DATE__ : '2026-12-04'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

/** Single-row horizontally scrollable chip strip with soft edge fades */
export function ScrollStrip({
  children,
  className = '',
  role,
  ariaLabel,
}: {
  children: ReactNode;
  className?: string;
  role?: string;
  ariaLabel?: string;
}) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [fadeLeft, setFadeLeft] = useState(false);
  const [fadeRight, setFadeRight] = useState(false);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const update = () => {
      setFadeLeft(el.scrollLeft > 4);
      setFadeRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
    };
    update();
    el.addEventListener('scroll', update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener('scroll', update);
      ro.disconnect();
    };
  }, [children]);

  return (
    <div
      className={`scroll-strip ${fadeLeft ? 'scroll-strip--fade-l' : ''} ${fadeRight ? 'scroll-strip--fade-r' : ''} ${className}`}
    >
      <div ref={scrollerRef} className="scroll-strip__inner" role={role} aria-label={ariaLabel}>
        {children}
      </div>
    </div>
  );
}

/** Shimmer skeleton list replacing plain-text loading states */
export function SkeletonCards({ count = 4, label }: { count?: number; label?: string }) {
  return (
    <div className="skeleton-list" role="status" aria-busy="true" aria-label={label ?? '正在加载'}>
      {label && <span className="visually-hidden">{label}</span>}
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton-card">
          <div className="skeleton-row">
            <div className="skeleton-pill" style={{ width: '78px' }} />
            <div className="skeleton-pill" style={{ width: '56px' }} />
            <div className="skeleton-pill" style={{ width: '92px' }} />
          </div>
          <div className="skeleton-line" style={{ width: `${72 + ((i * 11) % 22)}%` }} />
          <div className="skeleton-line" style={{ width: `${55 + ((i * 17) % 30)}%` }} />
        </div>
      ))}
    </div>
  );
}

/** Empty state block with icon, short message, and optional CTA */
export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon" aria-hidden="true">
        {icon}
      </div>
      <h3 className="empty-state__title">{title}</h3>
      {description && <p className="empty-state__desc">{description}</p>}
      {action && <div className="empty-state__action">{action}</div>}
    </div>
  );
}

/** Searchable grouped paper combobox for 在线刷题 (replaces native <select>) */
export function PaperCombobox({
  papers,
  selectedPaperId,
  paperRounds,
  onSelectPaper,
}: {
  papers: MockPaper[];
  selectedPaperId: number;
  paperRounds: Record<number, number>;
  onSelectPaper: (id: number) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const selectedPaper = papers.find((p) => p.id === selectedPaperId) ?? papers[0];
  const selectedRound = selectedPaper ? paperRounds[selectedPaper.id] ?? 1 : 1;

  useEffect(() => {
    if (!open) return;
    const onDocClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const grouped = useMemo(() => {
    const q = query.trim().toLowerCase();
    const bucket = new Map<MockPaperCategory, MockPaper[]>();
    for (const meta of PAPER_CATEGORY_ORDER) {
      bucket.set(meta.id, []);
    }
    for (const p of papers) {
      const cat = resolvePaperCategory(p);
      const catLabel = PAPER_CATEGORY_ORDER.find((c) => c.id === cat)?.label ?? '';
      if (
        q &&
        !p.title.toLowerCase().includes(q) &&
        !p.typeSummary.toLowerCase().includes(q) &&
        !catLabel.toLowerCase().includes(q) &&
        !String(p.id).includes(q)
      ) {
        continue;
      }
      bucket.get(cat)?.push(p);
    }
    return PAPER_CATEGORY_ORDER.map((meta) => ({
      label: meta.label,
      items: bucket.get(meta.id) ?? [],
    })).filter((g) => g.items.length > 0);
  }, [papers, query]);

  return (
    <div className="combobox" ref={wrapRef}>
      <button
        type="button"
        className="combobox__trigger"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label="选择刷题套卷"
        onClick={() => setOpen((v) => !v)}
      >
        <div className="combobox__value">
          <span className="combobox__title">
            {selectedPaper ? `套卷 ${selectedPaper.id} · ${selectedPaper.title}` : '选择刷题套卷'}
          </span>
          {selectedPaper && (
            <span className="combobox__meta num">
              {selectedPaper.questionCount} 题 · {selectedPaper.typeSummary} · 第 {selectedRound} 轮
            </span>
          )}
        </div>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={open ? 'combobox__chev combobox__chev--open' : 'combobox__chev'}
        />
      </button>

      {open && (
        <div className="combobox__panel" role="listbox" aria-label={`全部 ${papers.length} 套刷题套卷`}>
          <div className="combobox__search">
            <Search size={14} aria-hidden="true" />
            <input
              ref={inputRef}
              type="search"
              className="combobox__input"
              placeholder="搜索套卷名、章节或题型…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            {query && (
              <button
                type="button"
                className="icon-btn icon-btn--xs"
                aria-label="清空套卷搜索"
                onClick={() => setQuery('')}
              >
                <X size={13} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="combobox__list">
            {grouped.length === 0 ? (
              <div className="combobox__empty">未找到匹配的套卷</div>
            ) : (
              grouped.map((g) => (
                <div key={g.label} className="combobox__group">
                  <div className="combobox__group-label">
                    <span>{g.label}</span>
                    <span className="num">{g.items.length} 套</span>
                  </div>
                  {g.items.map((p) => {
                    const active = p.id === selectedPaperId;
                    const round = paperRounds[p.id] ?? 1;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="option"
                        aria-selected={active}
                        className={active ? 'combobox__opt combobox__opt--active' : 'combobox__opt'}
                        onClick={() => {
                          onSelectPaper(p.id);
                          setOpen(false);
                          setQuery('');
                        }}
                      >
                        <div className="combobox__opt-main">
                          <span className="combobox__opt-title">
                            <span className="combobox__opt-id num">#{p.id}</span>
                            {p.title}
                          </span>
                          <span className="combobox__opt-sub num">
                            {p.questionCount} 题 · {p.typeSummary} · 第 {round} 轮
                          </span>
                        </div>
                        {active && <Check size={15} className="combobox__opt-check" aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/** Accessible toggle switch */
export function ToggleSwitch({
  checked,
  onChange,
  label,
  id,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  id?: string;
}) {
  return (
    <label className="switch-field" htmlFor={id}>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        className={checked ? 'switch switch--on' : 'switch'}
        onClick={() => onChange(!checked)}
      >
        <span className="switch__thumb" />
      </button>
      <span className="switch-field__label">{label}</span>
    </label>
  );
}

/** Responsive mobile drawer / bottom sheet */
export function MobileSheet({
  open,
  title,
  onClose,
  variant = 'drawer',
  children,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  variant?: 'drawer' | 'sheet';
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="sheet-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className={variant === 'sheet' ? 'sheet-panel sheet-panel--bottom' : 'sheet-panel sheet-panel--left'}>
        <header className="sheet-panel__head">
          <strong>{title}</strong>
          <button type="button" className="icon-btn" aria-label={`关闭${title}`} onClick={onClose}>
            <X size={18} aria-hidden="true" />
          </button>
        </header>
        <div className="sheet-panel__body">{children}</div>
      </div>
    </div>
  );
}

/** Lightweight toast banner */
export function ToastNotice({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="toast-notice" role="status" aria-live="polite">
      <Check size={15} aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}
