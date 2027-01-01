import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookMarked,
  Check,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  EyeOff,
  Flame,
  Layers,
  Printer,
  RotateCcw,
  Ruler,
  Search,
  Sigma,
  Sparkles,
  Table2,
  X,
  Zap,
} from 'lucide-react';
import {
  CRAM_CHAPTER_OPTIONS,
  CRAM_COMPARISON_MATRICES,
  CRAM_CONSTANTS_AND_UNITS,
  CRAM_FORMULAS,
  CRAM_SECONDARY_CONCLUSIONS,
  CRAM_TEMPLATES,
  CRAM_TRAPS,
  exportCramSheetMarkdown,
  type CramChapterId,
  type CramTier,
} from '../data/cramSheetData';
import { FormulaSchematicCard } from './FormulaSchematicCard';
import { RichInline } from './RichExamContent';
import { ScrollStrip, UsageTipPopover } from './UiPrimitives';

const CRAM_MASTERY_STORAGE_KEY = 'ae-exam-studio-cram-v1';

type CramSectionTab = 'all' | 'units' | 'formulas' | 'conclusions' | 'templates' | 'matrices' | 'traps';

interface ExamCramStudioProps {
  onJumpToProblem: (problemId: string) => void;
  onJumpToChapterQuiz: (chapterId: string) => void;
  onJumpToChapterCards: (chapterId: string) => void;
  onSwitchToFeedback: () => void;
}

function loadMasteredIds(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(CRAM_MASTERY_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: Record<string, boolean> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (v === true) out[k] = true;
    }
    return out;
  } catch {
    return {};
  }
}

function saveMasteredIds(map: Record<string, boolean>): void {
  try {
    window.localStorage.setItem(CRAM_MASTERY_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota issues
  }
}

function chapterLabel(chId: string): string {
  if (chId === 'all') return '全书通用';
  const num = chId.replace('ch', '');
  return chId === 'ch5' ? '★ 第5章 负反馈' : `第${num}章`;
}

function tierBadgeClass(tier: CramTier): string {
  if (tier === 'S') return 'cram-tier cram-tier--s';
  if (tier === 'A') return 'cram-tier cram-tier--a';
  return 'cram-tier cram-tier--b';
}

function tierLabel(tier: CramTier): string {
  if (tier === 'S') return 'S 必背';
  if (tier === 'A') return 'A 高频';
  return 'B 保底';
}

const UNIT_GROUP_META: Array<{
  key: 'constants' | 'units' | 'db' | 'power';
  title: string;
  desc: string;
}> = [
  {
    key: 'constants',
    title: 'A. 物理常数与考场默认参数',
    desc: '题干未给时直接照用的标准数值（硅/锗压降、热电压、体电阻、温漂、工程无理数）',
  },
  {
    key: 'units',
    title: 'B. 防错 10³ 倍黄金单位配对速算表',
    desc: 'mS×kΩ=1、mV/mA=Ω、kΩ×μF=ms——专门根治模电计算题数量级错 1000 倍',
  },
  {
    key: 'db',
    title: 'C. 分贝 dB 与波特图斜率秒换算表',
    desc: '电压/KCMR 用 20lg、功率用 10lg、-3dB=0.707、整数 20dB 阶梯一眼互转',
  },
  {
    key: 'power',
    title: 'D. 整流滤波系数与三端稳压器型号速读',
    desc: '0.45 / 0.9 / 1.2 / √2 系数表与 78XX(+)/79XX(-)/LM317 型号速记',
  },
];

export function ExamCramStudio({
  onJumpToProblem,
  onJumpToChapterQuiz,
  onJumpToChapterCards,
  onSwitchToFeedback,
}: ExamCramStudioProps) {
  const [sectionTab, setSectionTab] = useState<CramSectionTab>('all');
  const [chapterFilter, setChapterFilter] = useState<CramChapterId>('all');
  const [tierFilter, setTierFilter] = useState<'all' | CramTier>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);
  const [recallMode, setRecallMode] = useState(false);
  const [revealedMap, setRevealedMap] = useState<Record<string, boolean>>({});
  const [masteredMap, setMasteredMap] = useState<Record<string, boolean>>(() => loadMasteredIds());
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    saveMasteredIds(masteredMap);
  }, [masteredMap]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg(null), 2200);
  };

  const toggleMastered = (id: string) => {
    setMasteredMap((prev) => {
      const next = { ...prev };
      if (next[id]) delete next[id];
      else next[id] = true;
      return next;
    });
  };

  const toggleReveal = (key: string) => {
    setRevealedMap((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isHidden = (key: string) => recallMode && !revealedMap[key];

  // Total mastery counters across all 124 items
  const allItemIds = useMemo(() => {
    const ids: string[] = [];
    CRAM_CONSTANTS_AND_UNITS.forEach((x) => ids.push(x.id));
    CRAM_FORMULAS.forEach((x) => ids.push(x.id));
    CRAM_SECONDARY_CONCLUSIONS.forEach((x) => ids.push(x.id));
    CRAM_TEMPLATES.forEach((x) => ids.push(x.id));
    CRAM_COMPARISON_MATRICES.forEach((x) => ids.push(x.id));
    CRAM_TRAPS.forEach((x) => ids.push(x.id));
    return ids;
  }, []);

  const totalCount = allItemIds.length;
  const masteredCount = useMemo(
    () => allItemIds.reduce((acc, id) => acc + (masteredMap[id] ? 1 : 0), 0),
    [allItemIds, masteredMap],
  );
  const masteredPct = totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0;

  const sTierCount = useMemo(() => {
    let n = 0;
    CRAM_CONSTANTS_AND_UNITS.forEach((x) => { if (x.tier === 'S') n += 1; });
    CRAM_FORMULAS.forEach((x) => { if (x.tier === 'S') n += 1; });
    CRAM_SECONDARY_CONCLUSIONS.forEach((x) => { if (x.tier === 'S') n += 1; });
    CRAM_TEMPLATES.forEach((x) => { if (x.tier === 'S') n += 1; });
    CRAM_COMPARISON_MATRICES.forEach((x) => { if (x.tier === 'S') n += 1; });
    CRAM_TRAPS.forEach((x) => { if (x.tier === 'S') n += 1; });
    return n;
  }, []);

  const qLower = searchQuery.trim().toLowerCase();

  const matchesCommon = (id: string, ch: string, tier: CramTier, haystack: string) => {
    if (chapterFilter !== 'all' && ch !== chapterFilter && ch !== 'all') return false;
    if (tierFilter !== 'all' && tier !== tierFilter) return false;
    if (onlyUnmastered && masteredMap[id]) return false;
    if (qLower && !haystack.toLowerCase().includes(qLower)) return false;
    return true;
  };

  const filteredUnits = useMemo(
    () =>
      CRAM_CONSTANTS_AND_UNITS.filter((r) =>
        matchesCommon(r.id, r.chapterId, r.tier, `${r.item} ${r.value} ${r.note} ${r.chapterId}`),
      ),
    [chapterFilter, tierFilter, onlyUnmastered, qLower, masteredMap],
  );

  const filteredFormulas = useMemo(
    () =>
      CRAM_FORMULAS.filter((f) =>
        matchesCommon(
          f.id,
          f.chapterId,
          f.tier,
          `${f.title} ${f.formula} ${f.condition} ${f.shortcut} ${f.chapterId}`,
        ),
      ),
    [chapterFilter, tierFilter, onlyUnmastered, qLower, masteredMap],
  );

  const filteredConclusions = useMemo(
    () =>
      CRAM_SECONDARY_CONCLUSIONS.filter((c) =>
        matchesCommon(
          c.id,
          c.chapterId,
          c.tier,
          `${c.tag} ${c.cue} ${c.conclusion} ${c.why} ${c.chapterId}`,
        ),
      ),
    [chapterFilter, tierFilter, onlyUnmastered, qLower, masteredMap],
  );

  const filteredTemplates = useMemo(
    () =>
      CRAM_TEMPLATES.filter((t) =>
        matchesCommon(
          t.id,
          t.chapterId,
          t.tier,
          `${t.title} ${t.examWeight} ${t.trigger} ${t.steps.join(' ')} ${t.mustCheck} ${t.chapterId}`,
        ),
      ),
    [chapterFilter, tierFilter, onlyUnmastered, qLower, masteredMap],
  );

  const filteredMatrices = useMemo(
    () =>
      CRAM_COMPARISON_MATRICES.filter((m) =>
        matchesCommon(
          m.id,
          m.chapterId,
          m.tier,
          `${m.title} ${m.subtitle} ${m.headers.join(' ')} ${m.rows.map((r) => r.join(' ')).join(' ')}`,
        ),
      ),
    [chapterFilter, tierFilter, onlyUnmastered, qLower, masteredMap],
  );

  const filteredTraps = useMemo(
    () =>
      CRAM_TRAPS.filter((tr) =>
        matchesCommon(tr.id, tr.chapterId, tr.tier, `${tr.title} ${tr.wrong} ${tr.right} ${tr.chapterId}`),
      ),
    [chapterFilter, tierFilter, onlyUnmastered, qLower, masteredMap],
  );

  const visibleTotal =
    (sectionTab === 'all' || sectionTab === 'units' ? filteredUnits.length : 0) +
    (sectionTab === 'all' || sectionTab === 'formulas' ? filteredFormulas.length : 0) +
    (sectionTab === 'all' || sectionTab === 'conclusions' ? filteredConclusions.length : 0) +
    (sectionTab === 'all' || sectionTab === 'templates' ? filteredTemplates.length : 0) +
    (sectionTab === 'all' || sectionTab === 'matrices' ? filteredMatrices.length : 0) +
    (sectionTab === 'all' || sectionTab === 'traps' ? filteredTraps.length : 0);

  const handleExportMd = () => {
    const md = exportCramSheetMarkdown();
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = '模拟电子技术_考前必背高回报速查手册.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('已导出《模电考前必背速查手册.md》');
  };

  const handleResetFilters = () => {
    setSectionTab('all');
    setChapterFilter('all');
    setTierFilter('all');
    setSearchQuery('');
    setOnlyUnmastered(false);
  };

  const SECTION_TABS: Array<{
    id: CramSectionTab;
    label: string;
    count: number;
    icon: typeof Zap;
  }> = [
    {
      id: 'all',
      label: '全部高回报总览',
      count:
        filteredUnits.length +
        filteredFormulas.length +
        filteredConclusions.length +
        filteredTemplates.length +
        filteredMatrices.length +
        filteredTraps.length,
      icon: Zap,
    },
    { id: 'units', label: '常数·单位·换算', count: filteredUnits.length, icon: Ruler },
    { id: 'formulas', label: '核心必背公式', count: filteredFormulas.length, icon: Sigma },
    { id: 'conclusions', label: '秒杀二级结论', count: filteredConclusions.length, icon: Sparkles },
    { id: 'templates', label: '大题标准模板', count: filteredTemplates.length, icon: ClipboardList },
    { id: 'matrices', label: '速判对照矩阵', count: filteredMatrices.length, icon: Table2 },
    { id: 'traps', label: '考场避坑红黑榜', count: filteredTraps.length, icon: AlertTriangle },
  ];

  const renderClozeBlock = (revealKey: string, content: React.ReactNode, hintText = '点击揭晓答案') => {
    const hidden = isHidden(revealKey);
    if (!recallMode) return <>{content}</>;
    return (
      <button
        type="button"
        className={hidden ? 'cram-cloze cram-cloze--masked' : 'cram-cloze cram-cloze--revealed'}
        onClick={() => toggleReveal(revealKey)}
        aria-pressed={!hidden}
        title={hidden ? '点击翻开核对' : '点击重新遮挡'}
      >
        {hidden ? (
          <span className="cram-cloze__mask">
            <Eye size={13} aria-hidden="true" />
            <span>{hintText}</span>
          </span>
        ) : (
          <span className="cram-cloze__inner">{content}</span>
        )}
      </button>
    );
  };

  return (
    <div className="cram-page">
      {toastMsg && (
        <div className="toast-notice no-print" role="status" aria-live="polite">
          {toastMsg}
        </div>
      )}

      {/* Print-only A4 Header */}
      <header className="print-only-header">
        <h1>广工《模拟电子技术》考前必背高回报速查手册（全 9 章 · A4 打印版）</h1>
        <p>
          涵盖 20 项常数/单位/dB 换算、41 条核心公式、30 条秒杀二级结论、10 套大题模板、6 张速判总表与 20 条血泪避坑 · 重点覆盖第 5 章负反馈 30 分
        </p>
      </header>

      {/* Hero Banner */}
      <section className="cram-hero no-print" aria-label="考前必背高回报总览">
        <div className="cram-hero__top">
          <div className="cram-hero__copy">
            <div className="badge-row">
              <span className="badge badge--ink">
                <Flame size={13} aria-hidden="true" />
                <span>考前 48 小时最高 ROI 死记硬背专区</span>
              </span>
              <span className="badge badge--warning num">S 级必背 {sTierCount} 项</span>
              <span className="badge num">共 {totalCount} 项</span>
            </div>
            <h1 className="cram-hero__title">考前必背 · 公式、单位换算、二级结论与大题套路</h1>
            <p className="cram-hero__lead">
              凡是考前死记硬背就能直接换分的内容全部浓缩于此：防错 10³ 倍单位配对、分贝 dB 速查、全 9 章必背公式、选择判断秒杀二级结论、10 套大题采分模板与 20 条血泪避坑。开启<strong>「遮挡自测」</strong>即可逐项默背翻卡，勾选<strong>「已背牢」</strong>考前精准清零盲区！
            </p>
          </div>

          <div className="cram-hero__actions">
            <button
              type="button"
              className={recallMode ? 'btn btn--primary btn--sm' : 'btn btn--secondary btn--sm'}
              aria-pressed={recallMode}
              onClick={() => {
                setRecallMode((v) => {
                  const next = !v;
                  if (next) setRevealedMap({});
                  showToast(next ? '已开启「遮挡自测」模式：点击任意灰墨条即可翻开核对' : '已切换回完整浏览模式');
                  return next;
                });
              }}
            >
              {recallMode ? <EyeOff size={14} aria-hidden="true" /> : <Eye size={14} aria-hidden="true" />}
              <span>{recallMode ? '退出遮挡自测' : '开启遮挡自测'}</span>
            </button>

            {recallMode && (
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                onClick={() => setRevealedMap({})}
                title="重新盖住所有已翻开的卡片"
              >
                <RotateCcw size={14} aria-hidden="true" />
                <span>全部重新盖住</span>
              </button>
            )}

            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={handleExportMd}
              title={`将全部 ${totalCount} 项高回报必背内容导出为 Markdown 笔记文件`}
            >
              <Download size={14} aria-hidden="true" />
              <span>导出 .md 手册</span>
            </button>

            <button
              type="button"
              className="btn btn--secondary btn--sm"
              onClick={() => {
                if (recallMode) {
                  setRecallMode(false);
                  window.setTimeout(() => window.print(), 120);
                } else {
                  window.print();
                }
              }}
              title="直接排版打印成紧凑 A4 考前速背纸"
            >
              <Printer size={14} aria-hidden="true" />
              <span>打印 A4 速背纸</span>
            </button>

            <UsageTipPopover
              summary="建议两轮过完：第 1 轮筛选「S 级必背」，勾选已经滚瓜烂熟的条目；第 2 轮同时打开「遮挡自测」+「仅看未背牢」，逐项默背再点开核对，直到未背牢清零！"
              showRoleLegend={false}
            />
          </div>
        </div>

        {/* Mastery Progress Bar + Quick Jumps */}
        <div className="cram-progress-strip">
          <div className="cram-progress-strip__left">
            <div className="cram-progress-strip__meta num">
              <span>
                个人背诵进度：<strong>{masteredCount}</strong> / {totalCount} 项（<strong>{masteredPct}%</strong>）
              </span>
              <span className="cram-progress-strip__sep">·</span>
              <span>剩余未背牢 {totalCount - masteredCount} 项</span>
            </div>
            <div className="mini-progress mini-progress--md">
              <span className="mini-progress__fill" style={{ width: `${masteredPct}%` }} />
            </div>
          </div>

          <div className="cram-progress-strip__right">
            <button
              type="button"
              className={onlyUnmastered ? 'chip chip--active chip--sm' : 'chip chip--sm'}
              aria-pressed={onlyUnmastered}
              onClick={() => setOnlyUnmastered((v) => !v)}
            >
              只看未背牢 ({totalCount - masteredCount})
            </button>
            <button
              type="button"
              className="chip chip--sm"
              onClick={onSwitchToFeedback}
              title="直达第 5 章负反馈 30 分专项攻坚工作台"
            >
              ★ 去负反馈 30 分专项 →
            </button>
          </div>
        </div>
      </section>

      {/* Filter Toolbar */}
      <section className="cram-controls no-print" aria-label="必背内容筛选栏">
        {/* Section Tabs */}
        <ScrollStrip role="tablist" ariaLabel="按高回报类别切换" className="cram-tabs-strip">
          {SECTION_TABS.map((t) => {
            const Icon = t.icon;
            const active = sectionTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={active ? 'cram-tab cram-tab--active' : 'cram-tab'}
                onClick={() => setSectionTab(t.id)}
              >
                <Icon size={14} aria-hidden="true" />
                <span>{t.label}</span>
                <span className="cram-tab__count num">{t.count}</span>
              </button>
            );
          })}
        </ScrollStrip>

        {/* Chapter + Tier + Search */}
        <div className="cram-filter-row">
          <ScrollStrip role="group" ariaLabel="按章节筛选" className="cram-chapter-strip">
            {CRAM_CHAPTER_OPTIONS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                className={chapterFilter === ch.id ? 'chip chip--active chip--sm' : 'chip chip--sm'}
                aria-pressed={chapterFilter === ch.id}
                onClick={() => setChapterFilter(ch.id)}
              >
                {ch.label}
              </button>
            ))}
          </ScrollStrip>

          <div className="cram-filter-row__right">
            <div className="segmented" role="group" aria-label="按考场回报率筛选">
              {(['all', 'S', 'A', 'B'] as const).map((tier) => (
                <button
                  key={tier}
                  type="button"
                  className="segmented__btn"
                  aria-pressed={tierFilter === tier}
                  onClick={() => setTierFilter(tier)}
                >
                  {tier === 'all' ? '全级' : `${tier}级`}
                </button>
              ))}
            </div>

            <div className="search-field search-field--list">
              <Search size={14} className="search-field__icon" aria-hidden="true" />
              <input
                type="search"
                className="search-field__input"
                placeholder="秒搜公式/单位/口诀（如 rbe、dB、2Re、7915）"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              {searchQuery && (
                <button
                  type="button"
                  className="icon-btn icon-btn--xs"
                  aria-label="清空搜索"
                  onClick={() => setSearchQuery('')}
                >
                  <X size={13} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Empty Filter Result */}
      {visibleTotal === 0 && (
        <div className="cram-empty">
          <p>当前筛选条件下没有匹配条目（可能已全部背牢，或搜索词过窄）。</p>
          <button type="button" className="btn btn--secondary btn--sm" onClick={handleResetFilters}>
            重置全部筛选
          </button>
        </div>
      )}

      {/* =================================================================
          SECTION 1 · 物理常数、黄金量级配对、分贝 dB 与整流/稳压速查
         ================================================================= */}
      {(sectionTab === 'all' || sectionTab === 'units') && filteredUnits.length > 0 && (
        <section className="cram-section" aria-label="物理常数单位换算与分贝速查">
          <div className="cram-section__head">
            <div>
              <h2 className="cram-section__title">
                <Ruler size={18} aria-hidden="true" />
                <span>一、物理常数、防错 10³ 倍单位换算、dB 分贝与整流/稳压速查</span>
              </h2>
              <p className="cram-section__sub">
                考场上最冤枉的丢分是「公式背对了但数量级算错 1000 倍、分贝用错 10lg、7915 漏负号」——把这 4 组表背成条件反射！
              </p>
            </div>
            <span className="badge badge--ink num">{filteredUnits.length} 项</span>
          </div>

          <div className="cram-unit-groups">
            {UNIT_GROUP_META.map((grp) => {
              const rows = filteredUnits.filter((r) => r.group === grp.key);
              if (rows.length === 0) return null;
              return (
                <div key={grp.key} className="table-card cram-table-card">
                  <div className="table-card__head">
                    <div>
                      <h3>{grp.title}</h3>
                      <p className="cram-table-card__sub">{grp.desc}</p>
                    </div>
                    <span className="badge num">{rows.length} 条</span>
                  </div>
                  <div className="table-scroll">
                    <table className="data-table cram-table">
                      <thead>
                        <tr>
                          <th style={{ width: '74px' }}>级别</th>
                          <th style={{ minWidth: '185px' }}>项目</th>
                          <th style={{ minWidth: '280px' }}>必背数值 / 黄金换算式</th>
                          <th style={{ minWidth: '240px' }}>考场防错提醒</th>
                          <th className="no-print" style={{ width: '92px' }}>已背牢</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((r) => {
                          const done = Boolean(masteredMap[r.id]);
                          return (
                            <tr key={r.id} className={done ? 'cram-row--done' : undefined}>
                              <td>
                                <span className={tierBadgeClass(r.tier)}>{tierLabel(r.tier)}</span>
                              </td>
                              <td className="cram-cell-item">
                                <RichInline text={r.item} />
                              </td>
                              <td className="cram-cell-value">
                                {renderClozeBlock(
                                  `unit:${r.id}`,
                                  <RichInline text={r.value} />,
                                  '点击揭晓数值/换算',
                                )}
                              </td>
                              <td className="cram-cell-note">
                                <RichInline text={r.note} />
                              </td>
                              <td className="no-print">
                                <button
                                  type="button"
                                  className={done ? 'cram-check-btn cram-check-btn--done' : 'cram-check-btn'}
                                  aria-pressed={done}
                                  onClick={() => toggleMastered(r.id)}
                                >
                                  {done ? <Check size={13} aria-hidden="true" /> : null}
                                  <span>{done ? '已背牢' : '打卡'}</span>
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* =================================================================
          SECTION 2 · 全 9 章核心必背公式（38 条）
         ================================================================= */}
      {(sectionTab === 'all' || sectionTab === 'formulas') && filteredFormulas.length > 0 && (
        <section className="cram-section" aria-label="全9章核心必背公式">
          <div className="cram-section__head">
            <div>
              <h2 className="cram-section__title">
                <Sigma size={18} aria-hidden="true" />
                <span>二、全 9 章核心必背公式卡</span>
              </h2>
              <p className="cram-section__sub">
                每条公式均标清「适用前提」与「考场秒算变形」；遮挡自测模式下看标题默写公式，再点开逐符号核对。
              </p>
            </div>
            <span className="badge badge--ink num">{filteredFormulas.length} 条</span>
          </div>

          <div className="cram-card-grid">
            {filteredFormulas.map((f) => {
              const done = Boolean(masteredMap[f.id]);
              return (
                <article
                  key={f.id}
                  className={done ? 'cram-card cram-card--formula cram-card--done' : 'cram-card cram-card--formula'}
                >
                  <header className="cram-card__head">
                    <div className="cram-card__badges">
                      <span className={tierBadgeClass(f.tier)}>{tierLabel(f.tier)}</span>
                      <span className={f.chapterId === 'ch5' ? 'badge badge--warning' : 'badge'}>
                        {chapterLabel(f.chapterId)}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={done ? 'cram-check-btn cram-check-btn--done no-print' : 'cram-check-btn no-print'}
                      aria-pressed={done}
                      onClick={() => toggleMastered(f.id)}
                    >
                      {done && <Check size={13} aria-hidden="true" />}
                      <span>{done ? '已背牢' : '标已背'}</span>
                    </button>
                  </header>

                  <h3 className="cram-card__title">
                    <RichInline text={f.title} />
                  </h3>

                  <div className="cram-formula-box">
                    {renderClozeBlock(
                      `formula:${f.id}`,
                      <RichInline text={f.formula} />,
                      '点击揭晓必背公式',
                    )}
                  </div>

                  <FormulaSchematicCard formulaId={f.id} compact />

                  <p className="cram-card__meta">
                    <strong>适用前提：</strong>
                    <RichInline text={f.condition} />
                  </p>

                  <div className="cram-card__tip">
                    <strong>考场秒算：</strong>
                    <RichInline text={f.shortcut} />
                  </div>

                  <footer className="cram-card__foot no-print">
                    {f.linkedProblemId && (
                      <button
                        type="button"
                        className="btn btn--ghost btn--xs"
                        onClick={() => onJumpToProblem(f.linkedProblemId!)}
                      >
                        <span>看对应真题</span>
                        <ArrowUpRight size={12} aria-hidden="true" />
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn--ghost btn--xs"
                      onClick={() => onJumpToChapterQuiz(f.chapterId)}
                    >
                      <Layers size={12} aria-hidden="true" />
                      <span>刷本章题</span>
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost btn--xs"
                      onClick={() => onJumpToChapterCards(f.chapterId)}
                    >
                      <BookMarked size={12} aria-hidden="true" />
                      <span>看教材勾画</span>
                    </button>
                  </footer>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* =================================================================
          SECTION 3 · 秒杀二级结论（30 条，金橙拙楷强调）
         ================================================================= */}
      {(sectionTab === 'all' || sectionTab === 'conclusions') && filteredConclusions.length > 0 && (
        <section className="cram-section" aria-label="考场秒杀二级结论">
          <div className="cram-section__head">
            <div>
              <h2 className="cram-section__title">
                <Sparkles size={18} aria-hidden="true" />
                <span>三、选择 / 判断 / 填空秒杀二级结论</span>
              </h2>
              <p className="cram-section__sub">
                记住题眼与结论的直接对应关系，填空 15 空与单选 10 题迅速锁定准确答案，省下充足时间攻克 4 道共 65 分的计算大题。
              </p>
            </div>
            <span className="badge badge--ink num">{filteredConclusions.length} 条</span>
          </div>

          <div className="cram-card-grid">
            {filteredConclusions.map((c) => {
              const done = Boolean(masteredMap[c.id]);
              return (
                <article
                  key={c.id}
                  className={done ? 'cram-card cram-card--conclusion cram-card--done' : 'cram-card cram-card--conclusion'}
                >
                  <header className="cram-card__head">
                    <div className="cram-card__badges">
                      <span className={tierBadgeClass(c.tier)}>{tierLabel(c.tier)}</span>
                      <span className={c.chapterId === 'ch5' ? 'badge badge--warning' : 'badge'}>
                        {chapterLabel(c.chapterId)}
                      </span>
                      <span className="badge">{c.tag}</span>
                    </div>
                    <button
                      type="button"
                      className={done ? 'cram-check-btn cram-check-btn--done no-print' : 'cram-check-btn no-print'}
                      aria-pressed={done}
                      onClick={() => toggleMastered(c.id)}
                    >
                      {done && <Check size={13} aria-hidden="true" />}
                      <span>{done ? '已背牢' : '标已背'}</span>
                    </button>
                  </header>

                  <h3 className="cram-card__title">
                    <RichInline text={c.cue} />
                  </h3>

                  <div className="cram-conclusion-highlight">
                    {renderClozeBlock(
                      `conc:${c.id}`,
                      <span className="cram-conclusion-text">
                        <RichInline text={c.conclusion} />
                      </span>,
                      '点击揭晓二级结论',
                    )}
                  </div>

                  <p className="cram-card__why">
                    <strong>一句话本质：</strong>
                    <RichInline text={c.why} />
                  </p>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* =================================================================
          SECTION 4 · 10 套大题标准解题模板与套路
         ================================================================= */}
      {(sectionTab === 'all' || sectionTab === 'templates') && filteredTemplates.length > 0 && (
        <section className="cram-section" aria-label="大题标准解题模板与套路">
          <div className="cram-section__head">
            <div>
              <h2 className="cram-section__title">
                <ClipboardList size={18} aria-hidden="true" />
                <span>四、10 套大题标准解题模板与套路（按步骤直接写拿满分）</span>
              </h2>
              <p className="cram-section__sub">
                每道计算/画图大题的固定得分骨架：背熟每一步的列式顺序与「交卷前 5 秒必查」，就算中间算错数也能拿满步骤分！
              </p>
            </div>
            <span className="badge badge--ink num">{filteredTemplates.length} 套</span>
          </div>

          <div className="cram-template-list">
            {filteredTemplates.map((t) => {
              const done = Boolean(masteredMap[t.id]);
              return (
                <article
                  key={t.id}
                  className={done ? 'cram-template cram-card--done' : 'cram-template'}
                >
                  <header className="cram-template__head">
                    <div className="cram-template__head-main">
                      <div className="cram-card__badges">
                        <span className={tierBadgeClass(t.tier)}>{tierLabel(t.tier)}</span>
                        <span className={t.chapterId === 'ch5' ? 'badge badge--warning' : 'badge'}>
                          {chapterLabel(t.chapterId)}
                        </span>
                        <span className="badge badge--ink">{t.examWeight}</span>
                      </div>
                      <h3 className="cram-template__title">
                        <RichInline text={t.title} />
                      </h3>
                    </div>

                    <div className="cram-template__actions no-print">
                      {t.linkedProblemId && (
                        <button
                          type="button"
                          className="btn btn--secondary btn--xs"
                          onClick={() => onJumpToProblem(t.linkedProblemId!)}
                        >
                          <span>演练对应真题</span>
                          <ArrowUpRight size={12} aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        className={done ? 'cram-check-btn cram-check-btn--done' : 'cram-check-btn'}
                        aria-pressed={done}
                        onClick={() => toggleMastered(t.id)}
                      >
                        {done && <Check size={13} aria-hidden="true" />}
                        <span>{done ? '模板已熟' : '标已熟'}</span>
                      </button>
                    </div>
                  </header>

                  <p className="cram-template__trigger">
                    <strong>审题触发词：</strong>
                    <RichInline text={t.trigger} />
                  </p>

                  <ol className="cram-template__steps">
                    {t.steps.map((step, sIdx) => (
                      <li key={`${t.id}-s-${sIdx}`} className="cram-template__step">
                        {renderClozeBlock(
                          `tpl:${t.id}:${sIdx}`,
                          <RichInline text={step} />,
                          `点击揭晓第 ${sIdx + 1} 步标准写法`,
                        )}
                      </li>
                    ))}
                  </ol>

                  <div className="cram-template__check">
                    <CheckCircle2 size={15} aria-hidden="true" />
                    <div>
                      <strong>交卷前 5 秒必查：</strong>
                      <RichInline text={t.mustCheck} />
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* =================================================================
          SECTION 5 · 6 张高频速判对照矩阵
         ================================================================= */}
      {(sectionTab === 'all' || sectionTab === 'matrices') && filteredMatrices.length > 0 && (
        <section className="cram-section" aria-label="六大高频速判对照矩阵">
          <div className="cram-section__head">
            <div>
              <h2 className="cram-section__title">
                <Table2 size={18} aria-hidden="true" />
                <span>五、六大高频速判对照矩阵（考前 10 分钟扫一眼全通透）</span>
              </h2>
              <p className="cram-section__sub">
                把最容易记混的横向对比浓缩成 6 张总表；遮挡自测模式下首列留题、右列全部变灰，逐格点击自测！
              </p>
            </div>
            <span className="badge badge--ink num">{filteredMatrices.length} 张</span>
          </div>

          <div className="cram-matrix-list">
            {filteredMatrices.map((m) => {
              const done = Boolean(masteredMap[m.id]);
              return (
                <div key={m.id} className={done ? 'table-card cram-table-card cram-card--done' : 'table-card cram-table-card'}>
                  <div className="table-card__head">
                    <div>
                      <div className="cram-card__badges" style={{ marginBottom: '4px' }}>
                        <span className={tierBadgeClass(m.tier)}>{tierLabel(m.tier)}</span>
                        <span className={m.chapterId === 'ch5' ? 'badge badge--warning' : 'badge'}>
                          {chapterLabel(m.chapterId)}
                        </span>
                      </div>
                      <h3>
                        <RichInline text={m.title} />
                      </h3>
                      <p className="cram-table-card__sub">
                        <RichInline text={m.subtitle} />
                      </p>
                    </div>
                    <button
                      type="button"
                      className={done ? 'cram-check-btn cram-check-btn--done no-print' : 'cram-check-btn no-print'}
                      aria-pressed={done}
                      onClick={() => toggleMastered(m.id)}
                    >
                      {done && <Check size={13} aria-hidden="true" />}
                      <span>{done ? '整表已熟' : '整表打卡'}</span>
                    </button>
                  </div>
                  <div className="table-scroll">
                    <table className="data-table cram-table">
                      <thead>
                        <tr>
                          {m.headers.map((h, hIdx) => (
                            <th key={`${m.id}-h-${hIdx}`}>
                              <RichInline text={h} />
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {m.rows.map((row, rIdx) => (
                          <tr key={`${m.id}-r-${rIdx}`}>
                            {row.map((cell, cIdx) => (
                              <td key={`${m.id}-c-${rIdx}-${cIdx}`}>
                                {cIdx === 0 ? (
                                  <RichInline text={cell} />
                                ) : (
                                  renderClozeBlock(
                                    `mat:${m.id}:${rIdx}:${cIdx}`,
                                    <RichInline text={cell} />,
                                    '点开',
                                  )
                                )}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* =================================================================
          SECTION 6 · 20 条考场血泪避坑红黑榜
         ================================================================= */}
      {(sectionTab === 'all' || sectionTab === 'traps') && filteredTraps.length > 0 && (
        <section className="cram-section" aria-label="考场血泪避坑红黑榜">
          <div className="cram-section__head">
            <div>
              <h2 className="cram-section__title">
                <AlertTriangle size={18} aria-hidden="true" />
                <span>六、20 条考场血泪避坑红黑榜（少踩 3 个坑直接多拿 15 分）</span>
              </h2>
              <p className="cram-section__sub">
                汇总历年广工期末真题与全套刷题库中出错率最高的 20 个扣分点，左侧看错因，右侧记正解。
              </p>
            </div>
            <span className="badge badge--ink num">{filteredTraps.length} 条</span>
          </div>

          <div className="cram-trap-grid">
            {filteredTraps.map((tr) => {
              const done = Boolean(masteredMap[tr.id]);
              return (
                <article
                  key={tr.id}
                  className={done ? 'cram-trap cram-card--done' : 'cram-trap'}
                >
                  <header className="cram-card__head">
                    <div className="cram-card__badges">
                      <span className={tierBadgeClass(tr.tier)}>{tierLabel(tr.tier)}</span>
                      <span className={tr.chapterId === 'ch5' ? 'badge badge--warning' : 'badge'}>
                        {chapterLabel(tr.chapterId)}
                      </span>
                    </div>
                    <button
                      type="button"
                      className={done ? 'cram-check-btn cram-check-btn--done no-print' : 'cram-check-btn no-print'}
                      aria-pressed={done}
                      onClick={() => toggleMastered(tr.id)}
                    >
                      {done && <Check size={13} aria-hidden="true" />}
                      <span>{done ? '已排雷' : '标已排雷'}</span>
                    </button>
                  </header>

                  <h3 className="cram-card__title">
                    <RichInline text={tr.title} />
                  </h3>

                  <div className="cram-trap__split">
                    <div className="cram-trap__bad">
                      <span className="cram-trap__pill cram-trap__pill--bad">✕ 常见错解</span>
                      <p>
                        <RichInline text={tr.wrong} />
                      </p>
                    </div>
                    <div className="cram-trap__good">
                      <span className="cram-trap__pill cram-trap__pill--good">✓ 考场正解</span>
                      <div className="cram-trap__good-body">
                        {renderClozeBlock(
                          `trap:${tr.id}`,
                          <RichInline text={tr.right} />,
                          '点击揭晓排雷正解',
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
