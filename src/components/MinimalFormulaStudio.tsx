import { useMemo } from 'react';
import { ChevronRight } from 'lucide-react';
import {
  CRAM_CONSTANTS_AND_UNITS,
  CRAM_FORMULAS,
  type CramChapterId,
} from '../data/cramSheetData';
import type { VisualQuestionInput } from '../utils/questionVisualAnalyzer';
import { FocusedQuestionVisual } from './FocusedQuestionVisual';
import { FormulaSchematicCard } from './FormulaSchematicCard';
import { RichInline } from './RichExamContent';

export type FormulaChapterId = Exclude<CramChapterId, 'all'>;

export const FORMULA_CHAPTER_LIST: Array<{ id: FormulaChapterId; short: string; title: string }> = [
  { id: 'ch5', short: '第5章 负反馈', title: '第 5 章 放大电路中的负反馈' },
  { id: 'ch1', short: '第1章', title: '第 1 章 半导体二极管' },
  { id: 'ch2', short: '第2章', title: '第 2 章 三极管与基本放大电路' },
  { id: 'ch3', short: '第3章', title: '第 3 章 场效应管及其放大电路' },
  { id: 'ch4', short: '第4章', title: '第 4 章 差分放大与集成运放' },
  { id: 'ch6', short: '第6章', title: '第 6 章 集成运放运算与比较器' },
  { id: 'ch7', short: '第7章', title: '第 7 章 波形发生电路' },
  { id: 'ch8', short: '第8章', title: '第 8 章 功率放大电路' },
  { id: 'ch9', short: '第9章', title: '第 9 章 直流稳压电源' },
];

const CHAPTER_VISUAL_SEED: Record<FormulaChapterId, VisualQuestionInput> = {
  ch1: {
    id: 'formula-ch1',
    chapterId: 'ch1',
    type: '原理图解',
    stemMarkdown: '二极管正向导通限幅与稳压管反向击穿稳压特性，硅管 0.7 V，UZ = 5.1 V',
    answerMarkdown: '### 1. 判断偏置\n### 2. 恒压降替代\n### 3. 计算限流电阻',
  },
  ch2: {
    id: 'AE-TB-C02-Q16',
    chapterId: 'ch2',
    type: '原理图解',
    stemMarkdown: 'BJT 截止、放大与饱和三区判别与直流负载线',
    answerMarkdown: '',
  },
  ch3: {
    id: 'AE-TB-C03-Q28',
    chapterId: 'ch3',
    type: '原理图解',
    stemMarkdown: 'JFET 转移特性曲线与偏置直线双交点去伪根',
    answerMarkdown: '',
  },
  ch4: {
    id: 'formula-ch4',
    chapterId: 'ch4',
    type: '原理图解',
    stemMarkdown: '恒流源尾偏置差分放大电路，差模半电路虚地与共模抑制比 KCMR',
    answerMarkdown: '### 1. 差模半电路求解\n### 2. 共模半电路分析\n### 3. 计算共模抑制比',
  },
  ch5: {
    id: 'AE-TB-C05-Q16',
    chapterId: 'ch5',
    type: '原理图解',
    stemMarkdown: '四级直接耦合共射电路瞬时极性链与负反馈补线',
    answerMarkdown: '',
  },
  ch6: {
    id: 'AE-TB-C06-Q23',
    chapterId: 'ch6',
    type: '原理图解',
    stemMarkdown: '五类电压比较器传输特性曲线与输出翻转波形',
    answerMarkdown: '',
  },
  ch7: {
    id: 'AE-TB-C07-Q12',
    chapterId: 'ch7',
    type: '原理图解',
    stemMarkdown: 'RC 文氏电桥选频网络幅频相频特性与起振阈值',
    answerMarkdown: '',
  },
  ch8: {
    id: 'formula-ch8',
    chapterId: 'ch8',
    type: '原理图解',
    stemMarkdown: 'OCL 互补对称功率放大电路效率曲线与最坏管耗点，VCC = 12 V，RL = 8 Ω',
    answerMarkdown: '### 1. 算最大输出功率\n### 2. 算效率\n### 3. 核算单管最坏管耗',
  },
  ch9: {
    id: 'formula-ch9',
    chapterId: 'ch9',
    type: '原理图解',
    stemMarkdown: '桥式整流、电容滤波与串联负反馈稳压电源波形演变',
    answerMarkdown: '### 1. 变压器降压\n### 2. 桥式全波整流\n### 3. 电容滤波稳压',
  },
};

interface MinimalFormulaStudioProps {
  chapter: FormulaChapterId;
  onJumpToPractice: (chapterId: string) => void;
}

export function MinimalFormulaStudio({ chapter, onJumpToPractice }: MinimalFormulaStudioProps) {
  const currentChapterMeta =
    FORMULA_CHAPTER_LIST.find((c) => c.id === chapter) ?? FORMULA_CHAPTER_LIST[0];

  const formulas = useMemo(
    () => CRAM_FORMULAS.filter((item) => item.chapterId === chapter),
    [chapter],
  );

  const constants = useMemo(
    () => CRAM_CONSTANTS_AND_UNITS.filter((row) => row.chapterId === chapter),
    [chapter],
  );

  const visualSeed = CHAPTER_VISUAL_SEED[chapter];

  return (
    <div className="min-formulas-wrap">
      <div className="min-spread">
        {/* Left: Chapter Interactive Visualization */}
        <section className="min-col-left" aria-label="章节实时交互可视化">
          <div className="min-pane-head">
            <span className="min-pane-head__label">公式与交互图解</span>
            <span className="min-pane-head__topic">{currentChapterMeta.title}</span>
          </div>

          <FocusedQuestionVisual key={visualSeed.id} question={visualSeed} />

          {constants.length > 0 && (
            <div className="min-const-box" aria-label="该章常用数值与换算">
              <div className="min-const-box__head">常用数值与换算</div>
              {constants.map((row) => (
                <div key={row.id} className="min-const-row">
                  <span className="min-const-row__k">
                    <RichInline text={row.item} />
                  </span>
                  <span className="min-const-row__v">
                    <RichInline text={row.value} />
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Right: Clean Hairline-Separated Formula & Scenario Ledger */}
        <section className="min-col-right" aria-label="该章全部核心公式与应用场景">
          <div className="min-qcard">
            <div className="min-qcard__head">
              <div className="min-qcard__meta">
                <strong className="min-qcard__accent">核心公式与应用场景</strong>
                <span>{formulas.length} 条</span>
              </div>
              <button
                type="button"
                className="min-ghost-btn"
                onClick={() => onJumpToPractice(chapter)}
              >
                <span>看对应题目</span>
                <ChevronRight size={14} aria-hidden="true" />
              </button>
            </div>

            <div className="min-f-list">
              {formulas.map((item) => (
                <article key={item.id} className="min-f-item">
                  <h2 className="min-f-item__title">
                    <RichInline text={item.title} />
                  </h2>
                  <div className="min-formula-hero min-formula-hero--inline">
                    <div className="min-formula-hero__math">
                      <RichInline text={item.formula} />
                    </div>
                  </div>
                  <FormulaSchematicCard formulaId={item.id} compact />
                  <p className="min-f-item__scene">
                    <span className="min-f-key">应用场景</span>
                    <RichInline text={item.condition} />
                  </p>
                  <p className="min-f-item__tip">
                    <span className="min-f-key">解题要点</span>
                    <RichInline text={item.shortcut} />
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
