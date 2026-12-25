import { useMemo, useState } from 'react';
import { ArrowRight, ChevronDown, ChevronUp, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  CRAM_CHAPTER_OPTIONS,
  CRAM_CONSTANTS_AND_UNITS,
  CRAM_FORMULAS,
  CRAM_SECONDARY_CONCLUSIONS,
  CRAM_TEMPLATES,
  type CramChapterId,
  type CramFormulaItem,
} from '../data/cramSheetData';
import type { VisualQuestionInput } from '../utils/questionVisualAnalyzer';
import { RichInline } from './RichExamContent';
import { QuestionVisualStudio } from './QuestionVisualStudio';

interface MinimalFormulaStudioProps {
  onJumpToPractice: (chapterId: string) => void;
}

const CHAPTER_DISPLAY_NAME: Record<Exclude<CramChapterId, 'all'>, string> = {
  ch1: '第 1 章 · 半导体二极管',
  ch2: '第 2 章 · 三极管与基本放大电路',
  ch3: '第 3 章 · 场效应管及其放大电路',
  ch4: '第 4 章 · 差分放大与集成运放',
  ch5: '第 5 章 · 放大电路中的负反馈',
  ch6: '第 6 章 · 集成运放线性与非线性应用',
  ch7: '第 7 章 · 波形发生电路',
  ch8: '第 8 章 · 功率放大电路',
  ch9: '第 9 章 · 直流稳压电源',
};

const CHAPTER_VISUAL_SEED: Record<Exclude<CramChapterId, 'all'>, VisualQuestionInput> = {
  ch1: {
    id: 'formula-seed-ch1',
    chapterId: 'ch1',
    type: '原理图解',
    stemMarkdown: '二极管正向导通限幅与稳压管反向击穿稳压特性，硅管 0.7 V，UZ = 5.1 V',
    answerMarkdown: '### 1. 判断偏置\n### 2. 恒压降替代\n### 3. 计算电流与限流电阻',
  },
  ch2: {
    id: 'formula-seed-ch2',
    chapterId: 'ch2',
    type: '原理图解',
    stemMarkdown: '共射极放大电路直流静态工作点 Q 点、直流负载线与交流负载线，VCC = 12 V，Rc = 3 kΩ，β = 50',
    answerMarkdown: '### 1. 求静态工作点 Q\n### 2. 算输入电阻 rbe\n### 3. 算 Au、Ri、Ro',
  },
  ch3: {
    id: 'formula-seed-ch3',
    chapterId: 'ch3',
    type: '原理图解',
    stemMarkdown: 'N 沟道增强型 MOSFET 与 JFET 转移特性曲线，跨导 gm = 2 mS，共漏源极跟随器',
    answerMarkdown: '### 1. 转移平方律求 Q 点\n### 2. 求跨导 gm\n### 3. 列共源或共漏动态指标',
  },
  ch4: {
    id: 'formula-seed-ch4',
    chapterId: 'ch4',
    type: '原理图解',
    stemMarkdown: '恒流源尾偏置差分放大电路，差模半电路虚地与共模抑制比 KCMR',
    answerMarkdown: '### 1. 差模半电路求解\n### 2. 共模半电路分析\n### 3. 计算共模抑制比',
  },
  ch5: {
    id: 'formula-seed-ch5',
    chapterId: 'ch5',
    type: '原理图解',
    stemMarkdown: '电压串联负反馈组态识别、瞬时极性追踪与深度负反馈闭环增益估算',
    answerMarkdown: '### 1. 分画直交流通路\n### 2. 瞬时极性判正负\n### 3. 判四种组态\n### 4. 深度负反馈估算',
  },
  ch6: {
    id: 'formula-seed-ch6',
    chapterId: 'ch6',
    type: '原理图解',
    stemMarkdown: '滞回电压比较器正反馈双门限 UT+ 与 UT-、电压传输特性与输出翻转波形，UZ = 6 V',
    answerMarkdown: '### 1. 确定输出钳位电平\n### 2. 令 u+ = u- 求门限\n### 3. 绘制传输特性',
  },
  ch7: {
    id: 'formula-seed-ch7',
    chapterId: 'ch7',
    type: '原理图解',
    stemMarkdown: 'RC 桥式正弦波振荡电路选频网络幅频与相频特性，f0 = 1/(2πRC)，Au ≥ 3',
    answerMarkdown: '### 1. 检验相位平衡\n### 2. 检验起振幅值\n### 3. 计算振荡频率 f0',
  },
  ch8: {
    id: 'formula-seed-ch8',
    chapterId: 'ch8',
    type: '原理图解',
    stemMarkdown: 'OCL 互补对称功率放大电路效率曲线与最坏管耗点，VCC = 12 V，RL = 8 Ω',
    answerMarkdown: '### 1. 算最大输出功率 Pom\n### 2. 算电源功率与效率\n### 3. 核算单管最坏管耗',
  },
  ch9: {
    id: 'formula-seed-ch9',
    chapterId: 'ch9',
    type: '原理图解',
    stemMarkdown: '桥式整流、电容滤波与串联负反馈稳压电源波形演变',
    answerMarkdown: '### 1. 变压器副边降压\n### 2. 桥式全波整流\n### 3. 电容滤波稳压',
  },
};

export function MinimalFormulaStudio({ onJumpToPractice }: MinimalFormulaStudioProps) {
  const [chapter, setChapter] = useState<CramChapterId>('all');
  const [query, setQuery] = useState('');
  const [showChapterVisual, setShowChapterVisual] = useState(true);
  const [showConstants, setShowConstants] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);

  const normQ = query.trim().toLowerCase();

  const filteredFormulas = useMemo(() => {
    return CRAM_FORMULAS.filter((item) => {
      if (chapter !== 'all' && item.chapterId !== chapter) return false;
      if (!normQ) return true;
      return `${item.title} ${item.formula} ${item.condition} ${item.shortcut}`
        .toLowerCase()
        .includes(normQ);
    });
  }, [chapter, normQ]);

  const groupedFormulas = useMemo(() => {
    const order: Array<Exclude<CramChapterId, 'all'>> = [
      'ch5',
      'ch1',
      'ch2',
      'ch3',
      'ch4',
      'ch6',
      'ch7',
      'ch8',
      'ch9',
    ];
    const map = new Map<Exclude<CramChapterId, 'all'>, CramFormulaItem[]>();
    for (const f of filteredFormulas) {
      const list = map.get(f.chapterId) ?? [];
      list.push(f);
      map.set(f.chapterId, list);
    }
    return order
      .filter((ch) => (map.get(ch)?.length ?? 0) > 0)
      .map((ch) => ({ chapterId: ch, label: CHAPTER_DISPLAY_NAME[ch], items: map.get(ch)! }));
  }, [filteredFormulas]);

  const filteredConstants = useMemo(() => {
    return CRAM_CONSTANTS_AND_UNITS.filter((row) => {
      if (chapter !== 'all' && row.chapterId !== 'all' && row.chapterId !== chapter) return false;
      if (!normQ) return true;
      return `${row.item} ${row.value} ${row.note}`.toLowerCase().includes(normQ);
    });
  }, [chapter, normQ]);

  const filteredConclusions = useMemo(() => {
    return CRAM_SECONDARY_CONCLUSIONS.filter((item) => {
      if (chapter !== 'all' && item.chapterId !== chapter) return false;
      if (!normQ) return true;
      return `${item.tag} ${item.cue} ${item.conclusion} ${item.why}`.toLowerCase().includes(normQ);
    });
  }, [chapter, normQ]);

  const filteredTemplates = useMemo(() => {
    return CRAM_TEMPLATES.filter((item) => {
      if (chapter !== 'all' && item.chapterId !== chapter) return false;
      if (!normQ) return true;
      return `${item.title} ${item.trigger} ${item.steps.join(' ')}`.toLowerCase().includes(normQ);
    });
  }, [chapter, normQ]);

  const activeVisualSeed = chapter !== 'all' ? CHAPTER_VISUAL_SEED[chapter] : CHAPTER_VISUAL_SEED.ch5;

  return (
    <div className="mf-page">
      {/* Quiet Control Strip: Chapter tabs + Inline Search */}
      <div className="mf-toolbar">
        <div className="mf-chapters" role="tablist" aria-label="按章筛选公式">
          {CRAM_CHAPTER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="tab"
              className={chapter === opt.id ? 'mf-chapter-btn mf-chapter-btn--active' : 'mf-chapter-btn'}
              aria-selected={chapter === opt.id}
              onClick={() => setChapter(opt.id)}
            >
              {opt.id === 'all' ? '全部' : opt.id === 'ch5' ? '第5章 负反馈' : opt.shortLabel}
            </button>
          ))}
        </div>

        <div className="mf-search-wrap">
          <Search size={14} className="mf-search-icon" aria-hidden="true" />
          <input
            type="text"
            className="mf-search-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="筛公式、符号或应用场景…"
            aria-label="筛选公式或应用场景"
          />
          {query && (
            <button
              type="button"
              className="mf-search-clear"
              onClick={() => setQuery('')}
              aria-label="清空筛选"
            >
              <X size={13} aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Chapter Visual Explorer */}
      <section className="mf-visual-section" aria-label="章节交互原理图解">
        <div className="mf-visual-bar">
          <span className="mf-visual-bar__label">
            <SlidersHorizontal size={14} aria-hidden="true" />
            <span>
              {chapter === 'all' ? '核心交互图解 · 第 5 章负反馈' : `核心交互图解 · ${CHAPTER_DISPLAY_NAME[chapter]}`}
            </span>
          </span>
          <button
            type="button"
            className="mf-quiet-btn"
            onClick={() => setShowChapterVisual((v) => !v)}
          >
            <span>{showChapterVisual ? '收起图解' : '展开图解'}</span>
            {showChapterVisual ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </button>
        </div>
        {showChapterVisual && <QuestionVisualStudio key={activeVisualSeed.id} question={activeVisualSeed} compact />}
      </section>

      {/* Main Ledger: Formulas & Application Scenarios */}
      {groupedFormulas.length === 0 ? (
        <div className="mf-empty">
          <p>当前筛选条件下没有匹配的公式，清空搜索词可恢复全部公式。</p>
        </div>
      ) : (
        <div className="mf-groups">
          {groupedFormulas.map((group) => (
            <section key={group.chapterId} className="mf-group" aria-label={group.label}>
              <header className="mf-group__head">
                <h2 className="mf-group__title">{group.label}</h2>
                <button
                  type="button"
                  className="mf-practice-link"
                  onClick={() => onJumpToPractice(group.chapterId)}
                >
                  <span>去刷该章题目</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </button>
              </header>

              <div className="mf-list">
                {group.items.map((item) => (
                  <article key={item.id} className="mf-row">
                    <div className="mf-row__formula-col">
                      <h3 className="mf-row__title">
                        <RichInline text={item.title} />
                      </h3>
                      <div className="mf-row__math">
                        <RichInline text={item.formula} />
                      </div>
                    </div>

                    <div className="mf-row__scene-col">
                      <div className="mf-field">
                        <span className="mf-field__key">应用场景</span>
                        <div className="mf-field__val">
                          <RichInline text={item.condition} />
                        </div>
                      </div>
                      <div className="mf-field">
                        <span className="mf-field__key">解题要点</span>
                        <div className="mf-field__val">
                          <RichInline text={item.shortcut} />
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Quiet Collapsible Reference Appendices */}
      <div className="mf-appendices">
        <section className="mf-drawer">
          <button
            type="button"
            className="mf-drawer__trigger"
            aria-expanded={showConstants}
            onClick={() => setShowConstants((v) => !v)}
          >
            <span>常用物理常数与单位换算</span>
            <span className="mf-drawer__meta num">
              {filteredConstants.length} 条 {showConstants ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </span>
          </button>
          {showConstants && (
            <div className="mf-drawer__body">
              <div className="mf-const-list">
                {filteredConstants.map((row) => (
                  <div key={row.id} className="mf-const-row">
                    <div className="mf-const-row__name">
                      <RichInline text={row.item} />
                    </div>
                    <div className="mf-const-row__val">
                      <RichInline text={row.value} />
                    </div>
                    <div className="mf-const-row__note">
                      <RichInline text={row.note} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="mf-drawer">
          <button
            type="button"
            className="mf-drawer__trigger"
            aria-expanded={showTemplates}
            onClick={() => setShowTemplates((v) => !v)}
          >
            <span>高频二级结论与解题步骤模板</span>
            <span className="mf-drawer__meta num">
              {filteredConclusions.length + filteredTemplates.length} 条{' '}
              {showTemplates ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
            </span>
          </button>
          {showTemplates && (
            <div className="mf-drawer__body">
              {filteredTemplates.length > 0 && (
                <div className="mf-subblock">
                  <h3 className="mf-subblock__title">计算题解题步骤模板</h3>
                  <div className="mf-list">
                    {filteredTemplates.map((tpl) => (
                      <article key={tpl.id} className="mf-row">
                        <div className="mf-row__formula-col">
                          <h4 className="mf-row__title">
                            <RichInline text={tpl.title} />
                          </h4>
                          <div className="mf-field">
                            <span className="mf-field__key">适用题型</span>
                            <div className="mf-field__val">
                              <RichInline text={tpl.trigger} />
                            </div>
                          </div>
                        </div>
                        <div className="mf-row__scene-col">
                          <ol className="mf-steps">
                            {tpl.steps.map((st, idx) => (
                              <li key={idx}>
                                <RichInline text={st} />
                              </li>
                            ))}
                          </ol>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>
              )}

              {filteredConclusions.length > 0 && (
                <div className="mf-subblock">
                  <h3 className="mf-subblock__title">常用二级结论</h3>
                  <div className="mf-const-list">
                    {filteredConclusions.map((item) => (
                      <div key={item.id} className="mf-const-row">
                        <div className="mf-const-row__name">
                          <RichInline text={item.cue} />
                        </div>
                        <div className="mf-const-row__val">
                          <RichInline text={item.conclusion} />
                        </div>
                        <div className="mf-const-row__note">
                          <RichInline text={item.why} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
