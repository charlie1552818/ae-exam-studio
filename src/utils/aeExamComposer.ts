import type { MockPracticeState, MockQuestion } from '../types';

export type ComposePreset = 'balanced' | 'highfreq' | 'unseen';

export interface ComposedAeExamResult {
  questions: MockQuestion[];
  mcqCount: number;
  judgeCount: number;
  calcCount: number;
  mcqUnitScore: number;
  judgeUnitScore: number;
  calcUnitScore: number;
  totalScore: number;
  ch5Score: number;
  preset: ComposePreset;
  seed: number;
}

export const AE_EXAM_MCQ_COUNT = 15;
export const AE_EXAM_MCQ_SCORE = 2;
export const AE_EXAM_JUDGE_COUNT = 10;
export const AE_EXAM_JUDGE_SCORE = 1;
export const AE_EXAM_CALC_COUNT = 6;
export const AE_EXAM_CALC_SCORE = 10;
export const AE_EXAM_TOTAL_SCORE =
  AE_EXAM_MCQ_COUNT * AE_EXAM_MCQ_SCORE +
  AE_EXAM_JUDGE_COUNT * AE_EXAM_JUDGE_SCORE +
  AE_EXAM_CALC_COUNT * AE_EXAM_CALC_SCORE; // 30 + 10 + 60 = 100

/** Mulberry32 deterministic PRNG so each composed paper stays stable until user clicks "重新随机组一套" */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function seededShuffle<T>(arr: T[], rand: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const PURE_ESSAY_RE = /^(简述|试述|什么是|解释下列名词|名词解释)/;

export function isAeCalculationQuestion(q: MockQuestion): boolean {
  if (q.type !== '问答题') return false;
  if (q.options && q.options.length > 0) return false;
  const stem = q.stemMarkdown.trim();
  if (PURE_ESSAY_RE.test(stem) && !q.hasDiagram && !/\d/.test(stem)) return false;
  return q.hasDiagram || /\d|计算|试求|估算|判别|画出|补画|改错|推导|求解|求出/.test(stem);
}

function getPriorityTier(
  q: MockQuestion,
  preset: ComposePreset,
  practiceState: MockPracticeState,
  isCalc: boolean,
): number {
  const hist = practiceState.attemptHistory[q.dedupeKey];
  const isWrong = isCalc
    ? practiceState.selfRatings[q.dedupeKey] === 'missed'
    : Boolean(hist && hist.length > 0 && hist[0].isCorrect === false);
  const isUnseen = !practiceState.doneKeys[q.dedupeKey];
  const isCore = Boolean(q.isRealExam) || q.paperId === 27 || q.paperId === 28 || q.paperId === 29 || Boolean(q.relatedProblemId);
  const isRich = q.hasDiagram || q.freq >= 2;

  if (preset === 'unseen') {
    if (isWrong) return 0;
    if (isUnseen && isCore) return 1;
    if (isUnseen) return 2;
    return 3;
  }
  if (preset === 'highfreq') {
    if (isCore) return 0;
    if (isRich) return 1;
    return 2;
  }
  return isCore ? 0 : isRich ? 1 : 2;
}

function pickFromTieredPool(
  candidates: MockQuestion[],
  count: number,
  tierFn: (q: MockQuestion) => number,
  rand: () => number,
  usedDedupe: Set<string>,
): MockQuestion[] {
  const tiers = new Map<number, MockQuestion[]>();
  for (const q of candidates) {
    if (usedDedupe.has(q.dedupeKey)) continue;
    const t = tierFn(q);
    const list = tiers.get(t);
    if (list) list.push(q);
    else tiers.set(t, [q]);
  }
  const picked: MockQuestion[] = [];
  for (const t of [...tiers.keys()].sort((a, b) => a - b)) {
    const shuffled = seededShuffle(tiers.get(t) ?? [], rand);
    for (const q of shuffled) {
      if (picked.length >= count) break;
      if (!usedDedupe.has(q.dedupeKey)) {
        usedDedupe.add(q.dedupeKey);
        picked.push(q);
      }
    }
    if (picked.length >= count) break;
  }
  return picked;
}

/**
 * Compose an authentic 100-point GDUT Analog Electronics Final Exam:
 *   Part I  (30 pts): 15 Single-Choice MCQs × 2 pts  [Ch1:2, Ch2:2, Ch3:1, Ch4:1, Ch5:4(8pt), Ch6:2, Ch7:1, Ch8:1, Ch9:1]
 *   Part II (10 pts): 10 True/False Judges  × 1 pt   [Ch1:1, Ch2:1, Ch3:1, Ch4:1, Ch5:2(2pt), Ch6:1, Ch7:1, Ch8:1, Ch9:1]
 *   Part III(60 pts):  6 Calculation Problems × 10 pts
 *       C1: Ch1/Ch2 二极管或 BJT 共射/分压 Q 点与微变分析 (10pt)
 *       C2: Ch3/Ch4 场效应管放大或差分放大计算 (10pt)
 *       C3: Ch5 负反馈极性/组态看图判别与补画改错 (10pt)
 *       C4: Ch5 深度负反馈增益估算与性能指标大题 (10pt)
 *       C5: Ch6/Ch7 集成运放线性运算/比较器或波形发生 (10pt)
 *       C6: Ch8/Ch9 OCL/OTL 功放或整流滤波串联稳压电源 (10pt)
 *   => Exact Ch5 Negative Feedback weight = 8 + 2 + 20 = 30 / 100 pts!
 */
export function composeAeStandardExam(
  allQuestions: MockQuestion[],
  preset: ComposePreset,
  seed: number,
  practiceState: MockPracticeState,
): ComposedAeExamResult {
  const rand = mulberry32(seed);

  const dedupeMap = new Map<string, MockQuestion>();
  for (const q of allQuestions) {
    const prev = dedupeMap.get(q.dedupeKey);
    if (!prev) {
      dedupeMap.set(q.dedupeKey, q);
    } else {
      const prevRank = (prev.isRealExam ? 2 : 0) + (prev.hasDiagram ? 1 : 0);
      const curRank = (q.isRealExam ? 2 : 0) + (q.hasDiagram ? 1 : 0);
      if (curRank > prevRank) dedupeMap.set(q.dedupeKey, q);
    }
  }
  const pool = [...dedupeMap.values()];
  const chOrder: Record<string, number> = {
    ch1: 1, ch2: 2, ch3: 3, ch4: 4, ch5: 5, ch6: 6, ch7: 7, ch8: 8, ch9: 9,
  };

  // Part I: 15 Single-Choice MCQs × 2 pts = 30 pts
  const allMcqs = pool.filter(
    (q) => q.type === '单选题' && q.answerKeys && q.answerKeys.length === 1 && q.options.length >= 2,
  );
  const used = new Set<string>();
  const mcqQuotas: Array<[string, number]> = [
    ['ch1', 2],
    ['ch2', 2],
    ['ch3', 1],
    ['ch4', 1],
    ['ch5', 4],
    ['ch6', 2],
    ['ch7', 1],
    ['ch8', 1],
    ['ch9', 1],
  ];
  const pickedMcqs: MockQuestion[] = [];
  for (const [ch, need] of mcqQuotas) {
    pickedMcqs.push(
      ...pickFromTieredPool(
        allMcqs.filter((q) => q.chapterId === ch),
        need,
        (q) => getPriorityTier(q, preset, practiceState, false),
        rand,
        used,
      ),
    );
  }
  if (pickedMcqs.length < AE_EXAM_MCQ_COUNT) {
    pickedMcqs.push(
      ...pickFromTieredPool(
        allMcqs,
        AE_EXAM_MCQ_COUNT - pickedMcqs.length,
        (q) => getPriorityTier(q, preset, practiceState, false),
        rand,
        used,
      ),
    );
  }
  pickedMcqs.sort((a, b) => (chOrder[a.chapterId] ?? 9) - (chOrder[b.chapterId] ?? 9));

  // Part II: 10 Judges × 1 pt = 10 pts
  const allJudges = pool.filter(
    (q) => q.type === '判断题' && q.answerKeys && q.answerKeys.length === 1 && q.options.length >= 2,
  );
  const judgeQuotas: Array<[string, number]> = [
    ['ch1', 1],
    ['ch2', 1],
    ['ch3', 1],
    ['ch4', 1],
    ['ch5', 2],
    ['ch6', 1],
    ['ch7', 1],
    ['ch8', 1],
    ['ch9', 1],
  ];
  const pickedJudges: MockQuestion[] = [];
  for (const [ch, need] of judgeQuotas) {
    pickedJudges.push(
      ...pickFromTieredPool(
        allJudges.filter((q) => q.chapterId === ch),
        need,
        (q) => getPriorityTier(q, preset, practiceState, false),
        rand,
        used,
      ),
    );
  }
  if (pickedJudges.length < AE_EXAM_JUDGE_COUNT) {
    pickedJudges.push(
      ...pickFromTieredPool(
        allJudges,
        AE_EXAM_JUDGE_COUNT - pickedJudges.length,
        (q) => getPriorityTier(q, preset, practiceState, false),
        rand,
        used,
      ),
    );
  }
  pickedJudges.sort((a, b) => (chOrder[a.chapterId] ?? 9) - (chOrder[b.chapterId] ?? 9));

  // Part III: 6 Calculation Problems × 10 pts = 60 pts (Ch5 holds 2 full 10-pt slots = 20 pts!)
  const allCalcs = pool.filter(isAeCalculationQuestion);
  const slotDefs: Array<{ label: string; pred: (q: MockQuestion) => boolean; fallbackPred: (q: MockQuestion) => boolean }> = [
    {
      label: '第1–2章 二极管或 BJT 放大电路静/动态计算',
      pred: (q) => q.chapterId === 'ch2',
      fallbackPred: (q) => q.chapterId === 'ch1' || q.chapterId === 'ch2',
    },
    {
      label: '第3–4章 场效应管或差分放大电路计算',
      pred: (q) => q.chapterId === 'ch3' || q.chapterId === 'ch4',
      fallbackPred: (q) => q.chapterId === 'ch3' || q.chapterId === 'ch4',
    },
    {
      label: '★ 第5章 负反馈极性/组态看图判别与补画改错',
      pred: (q) =>
        q.chapterId === 'ch5' &&
        /判别|判断|瞬时极性|补画|连线|改错|组态|按要求引入/.test(`${q.stemMarkdown} ${q.sourceLabel ?? ''}`),
      fallbackPred: (q) => q.chapterId === 'ch5',
    },
    {
      label: '★ 第5章 深度负反馈增益估算与指标压轴大题',
      pred: (q) =>
        q.chapterId === 'ch5' &&
        /深度负反馈|估算|A_\{?uf\}?|A_\{?usf\}?|T\s*型|R_\{?if\}?|R_\{?of\}?|自激|补偿/.test(`${q.stemMarkdown} ${q.sourceLabel ?? ''}`),
      fallbackPred: (q) => q.chapterId === 'ch5',
    },
    {
      label: '第6–7章 集成运放运算/比较器或波形发生电路',
      pred: (q) => q.chapterId === 'ch6' || q.chapterId === 'ch7',
      fallbackPred: (q) => q.chapterId === 'ch6' || q.chapterId === 'ch7',
    },
    {
      label: '第8–9章 OCL/OTL 功放或整流滤波串联稳压电源',
      pred: (q) => q.chapterId === 'ch8' || q.chapterId === 'ch9',
      fallbackPred: (q) => q.chapterId === 'ch8' || q.chapterId === 'ch9',
    },
  ];

  const pickedCalcs: MockQuestion[] = [];
  for (const slot of slotDefs) {
    let chosen = pickFromTieredPool(
      allCalcs.filter(slot.pred),
      1,
      (q) => getPriorityTier(q, preset, practiceState, true),
      rand,
      used,
    );
    if (chosen.length === 0) {
      chosen = pickFromTieredPool(
        allCalcs.filter(slot.fallbackPred),
        1,
        (q) => getPriorityTier(q, preset, practiceState, true),
        rand,
        used,
      );
    }
    if (chosen.length > 0) pickedCalcs.push(chosen[0]);
  }
  if (pickedCalcs.length < AE_EXAM_CALC_COUNT) {
    pickedCalcs.push(
      ...pickFromTieredPool(
        allCalcs,
        AE_EXAM_CALC_COUNT - pickedCalcs.length,
        (q) => getPriorityTier(q, preset, practiceState, true),
        rand,
        used,
      ),
    );
  }

  const composedMcqs: MockQuestion[] = pickedMcqs.slice(0, AE_EXAM_MCQ_COUNT).map((q, idx) => ({
    ...q,
    id: `AE-COMP-${seed}-M${String(idx + 1).padStart(2, '0')}`,
    paperId: -500,
    num: idx + 1,
    score: `${AE_EXAM_MCQ_SCORE}分`,
    sourceLabel: `考场组卷 · 单选第 ${idx + 1} 题（原源：${q.sourceLabel ?? `套卷${q.paperId}`}）`,
  }));

  const composedJudges: MockQuestion[] = pickedJudges.slice(0, AE_EXAM_JUDGE_COUNT).map((q, idx) => ({
    ...q,
    id: `AE-COMP-${seed}-J${String(idx + 1).padStart(2, '0')}`,
    paperId: -500,
    num: AE_EXAM_MCQ_COUNT + idx + 1,
    score: `${AE_EXAM_JUDGE_SCORE}分`,
    sourceLabel: `考场组卷 · 判断第 ${idx + 1} 题（原源：${q.sourceLabel ?? `套卷${q.paperId}`}）`,
  }));

  const composedCalcs: MockQuestion[] = pickedCalcs.slice(0, AE_EXAM_CALC_COUNT).map((q, idx) => ({
    ...q,
    id: `AE-COMP-${seed}-C${String(idx + 1).padStart(2, '0')}`,
    paperId: -500,
    num: AE_EXAM_MCQ_COUNT + AE_EXAM_JUDGE_COUNT + idx + 1,
    score: `${AE_EXAM_CALC_SCORE}分`,
    sourceLabel: `考场组卷 · 计算第 ${idx + 1} 题 · ${slotDefs[idx]?.label ?? '综合计算'}`,
  }));

  const questions = [...composedMcqs, ...composedJudges, ...composedCalcs];
  const ch5Score =
    composedMcqs.filter((q) => q.chapterId === 'ch5').length * AE_EXAM_MCQ_SCORE +
    composedJudges.filter((q) => q.chapterId === 'ch5').length * AE_EXAM_JUDGE_SCORE +
    composedCalcs.filter((q) => q.chapterId === 'ch5').length * AE_EXAM_CALC_SCORE;

  return {
    questions,
    mcqCount: composedMcqs.length,
    judgeCount: composedJudges.length,
    calcCount: composedCalcs.length,
    mcqUnitScore: AE_EXAM_MCQ_SCORE,
    judgeUnitScore: AE_EXAM_JUDGE_SCORE,
    calcUnitScore: AE_EXAM_CALC_SCORE,
    totalScore:
      composedMcqs.length * AE_EXAM_MCQ_SCORE +
      composedJudges.length * AE_EXAM_JUDGE_SCORE +
      composedCalcs.length * AE_EXAM_CALC_SCORE,
    ch5Score,
    preset,
    seed,
  };
}

export function exportComposedAeExamMarkdown(result: ComposedAeExamResult): string {
  const presetNames: Record<ComposePreset, string> = {
    balanced: '均衡全真模考（全 9 章 · 第 5 章占 30 分）',
    highfreq: '历年真题母题与高频冲刺',
    unseen: '错题与未刷优先组卷',
  };
  const mcqs = result.questions.slice(0, result.mcqCount);
  const judges = result.questions.slice(result.mcqCount, result.mcqCount + result.judgeCount);
  const calcs = result.questions.slice(result.mcqCount + result.judgeCount);

  const lines: string[] = [
    `# 模拟电子技术考场标准模拟卷（${presetNames[result.preset]} · 卷号 #${result.seed}）`,
    '',
    `> **试卷结构**：共 **${result.questions.length} 题**，满分 **${result.totalScore} 分**（一、单选 ${result.mcqCount}×${result.mcqUnitScore}=${result.mcqCount * result.mcqUnitScore} 分；二、判断 ${result.judgeCount}×${result.judgeUnitScore}=${result.judgeCount * result.judgeUnitScore} 分；三、综合计算 ${result.calcCount}×${result.calcUnitScore}=${result.calcCount * result.calcUnitScore} 分；其中第 5 章负反馈占比 **${result.ch5Score}/${result.totalScore} 分**）。`,
    '',
    `## 一、单项选择题（共 ${result.mcqCount} 题，每题 ${result.mcqUnitScore} 分，共 ${result.mcqCount * result.mcqUnitScore} 分）`,
    '',
  ];

  mcqs.forEach((q, idx) => {
    lines.push(`**${idx + 1}.**（${result.mcqUnitScore}分）${q.stemMarkdown}`);
    lines.push('');
    q.options.forEach((o) => lines.push(`- **${o.key}.** ${o.text}`));
    lines.push('');
  });

  lines.push(`## 二、判断题（共 ${result.judgeCount} 题，每题 ${result.judgeUnitScore} 分，共 ${result.judgeCount * result.judgeUnitScore} 分）`);
  lines.push('');
  judges.forEach((q, idx) => {
    lines.push(`**${result.mcqCount + idx + 1}.**（${result.judgeUnitScore}分）${q.stemMarkdown}`);
    lines.push('');
  });

  lines.push(`## 三、综合分析与计算题（共 ${result.calcCount} 题，每题 ${result.calcUnitScore} 分，共 ${result.calcCount * result.calcUnitScore} 分）`);
  lines.push('');
  calcs.forEach((q, idx) => {
    lines.push(`### 计算题 ${idx + 1}（全卷第 ${result.mcqCount + result.judgeCount + idx + 1} 题 · ${result.calcUnitScore}分）`);
    lines.push('');
    lines.push(q.stemMarkdown);
    lines.push('');
  });

  lines.push('---', '', '## 参考答案与解析', '', '### 一、单项选择题答案', '');
  lines.push(mcqs.map((q, i) => `${i + 1}. **${q.answerKeys?.join('') ?? '见解析'}**`).join(' ｜ '));
  lines.push('', '### 二、判断题答案', '');
  lines.push(judges.map((q, i) => `${result.mcqCount + i + 1}. **${q.answerKeys?.includes('A') ? '✓' : '✕'}**`).join(' ｜ '));
  lines.push('', '### 三、综合分析与计算题参考解答', '');
  calcs.forEach((q, idx) => {
    lines.push(`#### 计算题 ${idx + 1}（全卷第 ${result.mcqCount + result.judgeCount + idx + 1} 题 · ${result.calcUnitScore}分）`, '', q.answerMarkdown, '');
  });

  return lines.join('\n');
}
