import type { MockPracticeState, MockQuestion } from '../types';
import { classifyAeQuestion } from './aeReinforcementEngine';
import { TEACHER_CORE_ID_SET, TEACHER_RELATED_ID_SET } from '../data/teacherFocusData';

export type ComposePreset = 'balanced' | 'highfreq' | 'unseen' | 'teacher';

export interface ComposeHistoryEntry {
  seed: number;
  ts: number;
  dedupeKeys: string[];
  categories: string[];
  sections: string[];
}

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
  uniqueCategoryCount: number;
  repeatedFromRecentCount: number;
  historyWindowSize: number;
}

export const AE_EXAM_MCQ_COUNT = 20;
export const AE_EXAM_MCQ_SCORE = 2;
export const AE_EXAM_JUDGE_COUNT = 0;
export const AE_EXAM_JUDGE_SCORE = 0;
export const AE_EXAM_CALC_COUNT = 6;
export const AE_EXAM_CALC_SCORE = 10;
export const AE_EXAM_TOTAL_SCORE =
  AE_EXAM_MCQ_COUNT * AE_EXAM_MCQ_SCORE +
  AE_EXAM_JUDGE_COUNT * AE_EXAM_JUDGE_SCORE +
  AE_EXAM_CALC_COUNT * AE_EXAM_CALC_SCORE; // 40 + 0 + 60 = 100

const COMPOSE_HISTORY_STORAGE_KEY = 'ae-exam-studio-compose-history-v1';
const MAX_COMPOSE_HISTORY = 4;

export function loadComposeHistory(): ComposeHistoryEntry[] {
  try {
    const raw = window.localStorage.getItem(COMPOSE_HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((e) => e && typeof e.seed === 'number' && Array.isArray(e.dedupeKeys))
      .slice(0, MAX_COMPOSE_HISTORY) as ComposeHistoryEntry[];
  } catch {
    return [];
  }
}

export function saveComposeHistory(entries: ComposeHistoryEntry[]): void {
  try {
    window.localStorage.setItem(
      COMPOSE_HISTORY_STORAGE_KEY,
      JSON.stringify(entries.slice(0, MAX_COMPOSE_HISTORY)),
    );
  } catch {
    // Ignore storage quota issues
  }
}

export function buildComposeHistoryEntry(result: ComposedAeExamResult): ComposeHistoryEntry {
  const dedupeKeys = result.questions.map((q) => q.dedupeKey);
  const categories = new Set<string>();
  const sections = new Set<string>();
  for (const q of result.questions) {
    const prof = classifyAeQuestion(q);
    prof.categories.forEach((c) => categories.add(c));
    prof.sections.forEach((s) => sections.add(s));
  }
  return {
    seed: result.seed,
    ts: Date.now(),
    dedupeKeys,
    categories: [...categories],
    sections: [...sections],
  };
}

export function pushComposeHistory(
  prev: ComposeHistoryEntry[],
  result: ComposedAeExamResult,
): ComposeHistoryEntry[] {
  const entry = buildComposeHistoryEntry(result);
  const filtered = prev.filter((e) => e.seed !== result.seed);
  const next = [entry, ...filtered].slice(0, MAX_COMPOSE_HISTORY);
  saveComposeHistory(next);
  return next;
}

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
  const isCore =
    Boolean(q.isRealExam) ||
    q.paperId === 27 ||
    q.paperId === 28 ||
    q.paperId === 29 ||
    Boolean(q.relatedProblemId);
  const isRich = q.hasDiagram || q.freq >= 2;

  if (preset === 'teacher') {
    if (TEACHER_CORE_ID_SET.has(q.id)) return 0;
    if (TEACHER_RELATED_ID_SET.has(q.id)) return 1;
    if (isCore) return 2;
    return 3;
  }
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

interface DiversityContext {
  recentKeyWeight: Map<string, number>; // newer recent paper => higher penalty
  recentCatWeight: Map<string, number>;
  recentSecWeight: Map<string, number>;
  currentCatCount: Map<string, number>;
  currentSecCount: Map<string, number>;
  profileCache: Map<string, ReturnType<typeof classifyAeQuestion>>;
}

function getProfile(
  q: MockQuestion,
  ctx: DiversityContext,
): ReturnType<typeof classifyAeQuestion> {
  const hit = ctx.profileCache.get(q.dedupeKey);
  if (hit) return hit;
  const prof = classifyAeQuestion(q);
  ctx.profileCache.set(q.dedupeKey, prof);
  return prof;
}

/**
 * Greedy diversity-aware selector:
 * 1) Strongly avoids questions appearing in the last 1–4 composed papers (recentKeyWeight).
 * 2) Actively spreads out AE taxonomy knowledge points & textbook sections BOTH away from
 *    recent papers (recentCatWeight / recentSecWeight) AND within the current paper
 *    (currentCatCount / currentSecCount), while respecting preset tiers and deterministic jitter.
 */
function pickDiverseFromPool(
  candidates: MockQuestion[],
  count: number,
  tierFn: (q: MockQuestion) => number,
  rand: () => number,
  usedDedupe: Set<string>,
  ctx: DiversityContext,
): MockQuestion[] {
  const available = candidates.filter((q) => !usedDedupe.has(q.dedupeKey));
  if (available.length === 0 || count <= 0) return [];

  // Pre-assign deterministic jitter per candidate so each seed explores fresh combinations
  const jitter = new Map<string, number>();
  for (const q of available) {
    jitter.set(q.dedupeKey, rand() * 3.8);
  }

  const picked: MockQuestion[] = [];
  const remaining = [...available];

  for (let step = 0; step < count && remaining.length > 0; step += 1) {
    let bestIdx = 0;
    let bestPenalty = Number.POSITIVE_INFINITY;

    for (let i = 0; i < remaining.length; i += 1) {
      const q = remaining[i];
      const prof = getProfile(q, ctx);
      const recentQPen = (ctx.recentKeyWeight.get(q.dedupeKey) ?? 0) * 60;

      let recentCatPen = 0;
      for (const cat of prof.categories) {
        recentCatPen += (ctx.recentCatWeight.get(cat) ?? 0) * 9;
      }
      let recentSecPen = 0;
      for (const sec of prof.sections) {
        recentSecPen += (ctx.recentSecWeight.get(sec) ?? 0) * 4;
      }

      let curCatPen = 0;
      for (const cat of prof.categories) {
        curCatPen += (ctx.currentCatCount.get(cat) ?? 0) * 14;
      }
      let curSecPen = 0;
      for (const sec of prof.sections) {
        curSecPen += (ctx.currentSecCount.get(sec) ?? 0) * 6;
      }

      const tierPen = tierFn(q) * 2.2;
      const totalPenalty =
        recentQPen + recentCatPen + recentSecPen + curCatPen + curSecPen + tierPen + (jitter.get(q.dedupeKey) ?? 0);

      if (totalPenalty < bestPenalty) {
        bestPenalty = totalPenalty;
        bestIdx = i;
      }
    }

    const chosen = remaining.splice(bestIdx, 1)[0];
    usedDedupe.add(chosen.dedupeKey);
    picked.push(chosen);

    const prof = getProfile(chosen, ctx);
    for (const cat of prof.categories) {
      ctx.currentCatCount.set(cat, (ctx.currentCatCount.get(cat) ?? 0) + 1);
    }
    for (const sec of prof.sections) {
      ctx.currentSecCount.set(sec, (ctx.currentSecCount.get(sec) ?? 0) + 1);
    }
  }

  return picked;
}

/**
 * Compose an authentic 100-point GDUT Analog Electronics Final Exam:
 *   Part I  (40 pts): 20 Single-Choice MCQs × 2 pts  [Ch1:2, Ch2:3, Ch3:2, Ch4:2, Ch5:5(10pt), Ch6:2, Ch7:2, Ch8:1, Ch9:1]
 *   Part II (60 pts):  6 Calculation Problems × 10 pts
 *       C1: Ch1/Ch2 二极管或 BJT 共射/分压 Q 点与微变分析 (10pt)
 *       C2: Ch3/Ch4 场效应管放大或差分放大计算 (10pt)
 *       C3: Ch5 负反馈极性/组态看图判别与补画改错 (10pt)
 *       C4: Ch5 深度负反馈增益估算与性能指标大题 (10pt)
 *       C5: Ch6/Ch7 集成运放线性运算/比较器或波形发生 (10pt)
 *       C6: Ch8/Ch9 OCL/OTL 功放或整流滤波串联稳压电源 (10pt)
 *   => Exact total = 40 + 60 = 100 pts, Ch5 Negative Feedback weight = 10 + 20 = 30 / 100 pts!
 *   => Automatically staggers questions & 26 AE knowledge points away from recent composed papers!
 */
export function composeAeStandardExam(
  allQuestions: MockQuestion[],
  preset: ComposePreset,
  seed: number,
  practiceState: MockPracticeState,
  recentHistory: ComposeHistoryEntry[] = [],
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

  // Build recency-weighted diversity penalty maps from previous composed papers (excluding current seed)
  const effectiveHistory = recentHistory.filter((h) => h.seed !== seed).slice(0, MAX_COMPOSE_HISTORY);
  const recentKeyWeight = new Map<string, number>();
  const recentCatWeight = new Map<string, number>();
  const recentSecWeight = new Map<string, number>();
  const recentAllKeys = new Set<string>();

  effectiveHistory.forEach((entry, idx) => {
    // Most recent paper gets weight 4, previous 3, 2, 1
    const w = Math.max(1, MAX_COMPOSE_HISTORY - idx);
    for (const dk of entry.dedupeKeys) {
      recentAllKeys.add(dk);
      recentKeyWeight.set(dk, (recentKeyWeight.get(dk) ?? 0) + w);
    }
    for (const cat of entry.categories) {
      recentCatWeight.set(cat, (recentCatWeight.get(cat) ?? 0) + w * 0.65);
    }
    for (const sec of entry.sections) {
      recentSecWeight.set(sec, (recentSecWeight.get(sec) ?? 0) + w * 0.45);
    }
  });

  const ctx: DiversityContext = {
    recentKeyWeight,
    recentCatWeight,
    recentSecWeight,
    currentCatCount: new Map(),
    currentSecCount: new Map(),
    profileCache: new Map(),
  };

  // Part I: 20 Single-Choice MCQs × 2 pts = 40 pts (Ch5 = 5 MCQs = 10 pts!)
  const allMcqs = pool.filter(
    (q) => q.type === '单选题' && q.answerKeys && q.answerKeys.length === 1 && q.options.length >= 2,
  );
  const used = new Set<string>();
  const mcqQuotas: Array<[string, number]> =
    preset === 'teacher'
      ? [
          ['ch2', 4],
          ['ch3', 3],
          ['ch4', 3],
          ['ch5', 5],
          ['ch6', 2],
          ['ch7', 3],
        ]
      : [
          ['ch1', 2],
          ['ch2', 3],
          ['ch3', 2],
          ['ch4', 2],
          ['ch5', 5],
          ['ch6', 2],
          ['ch7', 2],
          ['ch8', 1],
          ['ch9', 1],
        ];
  const pickedMcqs: MockQuestion[] = [];
  for (const [ch, need] of mcqQuotas) {
    pickedMcqs.push(
      ...pickDiverseFromPool(
        allMcqs.filter((q) => q.chapterId === ch),
        need,
        (q) => getPriorityTier(q, preset, practiceState, false),
        rand,
        used,
        ctx,
      ),
    );
  }
  if (pickedMcqs.length < AE_EXAM_MCQ_COUNT) {
    pickedMcqs.push(
      ...pickDiverseFromPool(
        allMcqs,
        AE_EXAM_MCQ_COUNT - pickedMcqs.length,
        (q) => getPriorityTier(q, preset, practiceState, false),
        rand,
        used,
        ctx,
      ),
    );
  }
  pickedMcqs.sort((a, b) => (chOrder[a.chapterId] ?? 9) - (chOrder[b.chapterId] ?? 9));

  // Part II: 6 Calculation Problems × 10 pts = 60 pts (Ch5 holds 2 full 10-pt slots = 20 pts!)
  const allCalcs = pool.filter(isAeCalculationQuestion);
  const isTeacherPool = (q: MockQuestion) =>
    TEACHER_CORE_ID_SET.has(q.id) || TEACHER_RELATED_ID_SET.has(q.id);
  const slotDefs: Array<{
    label: string;
    pred: (q: MockQuestion) => boolean;
    fallbackPred: (q: MockQuestion) => boolean;
  }> =
    preset === 'teacher'
      ? [
          {
            label: '★ 第2章 BJT 工作区/Q点/图解/两级放大（对标 2-6~2-10）',
            pred: (q) => q.chapterId === 'ch2' && isTeacherPool(q),
            fallbackPred: (q) => q.chapterId === 'ch2',
          },
          {
            label: '★ 第3–4章 场效应管偏置或差分放大计算（对标 3-7~4-9）',
            pred: (q) =>
              (seed % 2 === 0 ? q.chapterId === 'ch3' : q.chapterId === 'ch4') && isTeacherPool(q),
            fallbackPred: (q) =>
              (q.chapterId === 'ch3' || q.chapterId === 'ch4') && isTeacherPool(q),
          },
          {
            label: '★ 第5章 负反馈极性组态判别与补画连线（对标 5-5/5-8/5-9）',
            pred: (q) =>
              q.chapterId === 'ch5' &&
              isTeacherPool(q) &&
              /判别|判断|瞬时极性|补画|连线|改错|开关|组态|按要求引入/.test(
                `${q.stemMarkdown} ${q.sourceLabel ?? ''}`,
              ),
            fallbackPred: (q) => q.chapterId === 'ch5' && isTeacherPool(q),
          },
          {
            label: '★ 第5章 深度负反馈增益估算大题（对标 5-4/5-7）',
            pred: (q) =>
              q.chapterId === 'ch5' &&
              isTeacherPool(q) &&
              /深度负反馈|估算|A_\{?uf\}?|A_\{?usf\}?|理想运放|电压放大倍数/.test(
                `${q.stemMarkdown} ${q.sourceLabel ?? ''}`,
              ),
            fallbackPred: (q) => q.chapterId === 'ch5' && isTeacherPool(q),
          },
          {
            label: '★ 第6章 理想运放组合运算与电压比较器（对标 6-7/6-13/6-16）',
            pred: (q) => q.chapterId === 'ch6' && isTeacherPool(q),
            fallbackPred: (q) => q.chapterId === 'ch6',
          },
          {
            label: '★ 第7章 RC 桥式振荡与积分滞回/PWM 波形（对标 7-4~7-13）',
            pred: (q) => q.chapterId === 'ch7' && isTeacherPool(q),
            fallbackPred: (q) => q.chapterId === 'ch7',
          },
        ]
      : [
          {
            label: '第1–2章 二极管或 BJT 放大电路静/动态计算',
            pred: (q) => (seed % 2 === 0 ? q.chapterId === 'ch1' || q.chapterId === 'ch2' : q.chapterId === 'ch2'),
            fallbackPred: (q) => q.chapterId === 'ch1' || q.chapterId === 'ch2',
          },
          {
            label: '第3–4章 场效应管或差分放大电路计算',
            pred: (q) => (seed % 2 === 0 ? q.chapterId === 'ch3' : q.chapterId === 'ch4'),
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
              /深度负反馈|估算|A_\{?uf\}?|A_\{?usf\}?|T\s*型|R_\{?if\}?|R_\{?of\}?|自激|补偿/.test(
                `${q.stemMarkdown} ${q.sourceLabel ?? ''}`,
              ),
            fallbackPred: (q) => q.chapterId === 'ch5',
          },
          {
            label: '第6–7章 集成运放运算/比较器或波形发生电路',
            pred: (q) => (seed % 2 === 0 ? q.chapterId === 'ch7' : q.chapterId === 'ch6'),
            fallbackPred: (q) => q.chapterId === 'ch6' || q.chapterId === 'ch7',
          },
          {
            label: '第8–9章 OCL/OTL 功放或整流滤波串联稳压电源',
            pred: (q) => (seed % 2 === 0 ? q.chapterId === 'ch9' : q.chapterId === 'ch8'),
            fallbackPred: (q) => q.chapterId === 'ch8' || q.chapterId === 'ch9',
          },
        ];

  const pickedCalcs: MockQuestion[] = [];
  for (const slot of slotDefs) {
    let chosen = pickDiverseFromPool(
      allCalcs.filter(slot.pred),
      1,
      (q) => getPriorityTier(q, preset, practiceState, true),
      rand,
      used,
      ctx,
    );
    if (chosen.length === 0) {
      chosen = pickDiverseFromPool(
        allCalcs.filter(slot.fallbackPred),
        1,
        (q) => getPriorityTier(q, preset, practiceState, true),
        rand,
        used,
        ctx,
      );
    }
    if (chosen.length > 0) pickedCalcs.push(chosen[0]);
  }
  if (pickedCalcs.length < AE_EXAM_CALC_COUNT) {
    pickedCalcs.push(
      ...pickDiverseFromPool(
        allCalcs,
        AE_EXAM_CALC_COUNT - pickedCalcs.length,
        (q) => getPriorityTier(q, preset, practiceState, true),
        rand,
        used,
        ctx,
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

  const composedCalcs: MockQuestion[] = pickedCalcs.slice(0, AE_EXAM_CALC_COUNT).map((q, idx) => ({
    ...q,
    id: `AE-COMP-${seed}-C${String(idx + 1).padStart(2, '0')}`,
    paperId: -500,
    num: AE_EXAM_MCQ_COUNT + idx + 1,
    score: `${AE_EXAM_CALC_SCORE}分`,
    sourceLabel: `考场组卷 · 大题第 ${idx + 1} 题 · ${slotDefs[idx]?.label ?? '综合计算'}`,
  }));

  const questions = [...composedMcqs, ...composedCalcs];
  const ch5Score =
    composedMcqs.filter((q) => q.chapterId === 'ch5').length * AE_EXAM_MCQ_SCORE +
    composedCalcs.filter((q) => q.chapterId === 'ch5').length * AE_EXAM_CALC_SCORE;

  const uniqueCats = new Set<string>();
  let repeatedFromRecentCount = 0;
  for (const q of questions) {
    if (recentAllKeys.has(q.dedupeKey)) repeatedFromRecentCount += 1;
    const prof = getProfile(q, ctx);
    prof.categories.forEach((c) => uniqueCats.add(c));
  }

  return {
    questions,
    mcqCount: composedMcqs.length,
    judgeCount: 0,
    calcCount: composedCalcs.length,
    mcqUnitScore: AE_EXAM_MCQ_SCORE,
    judgeUnitScore: AE_EXAM_JUDGE_SCORE,
    calcUnitScore: AE_EXAM_CALC_SCORE,
    totalScore:
      composedMcqs.length * AE_EXAM_MCQ_SCORE +
      composedCalcs.length * AE_EXAM_CALC_SCORE,
    ch5Score,
    preset,
    seed,
    uniqueCategoryCount: uniqueCats.size,
    repeatedFromRecentCount,
    historyWindowSize: effectiveHistory.length,
  };
}

export function exportComposedAeExamMarkdown(result: ComposedAeExamResult): string {
  const presetNames: Record<ComposePreset, string> = {
    balanced: '均衡全真模考（全 9 章 · 第 5 章占 30 分）',
    highfreq: '历年真题母题与高频冲刺',
    unseen: '错题与未刷优先组卷',
    teacher: '老师强调 23 题同风格 100 分模拟卷（Ch2–7 核心 · 第 5 章占 30 分）',
  };
  const mcqs = result.questions.slice(0, result.mcqCount);
  const calcs = result.questions.slice(result.mcqCount);

  const lines: string[] = [
    `# 模拟电子技术考场标准模拟卷（${presetNames[result.preset]} · 卷号 #${result.seed}）`,
    '',
    `> **试卷结构**：共 **${result.questions.length} 题**，满分 **${result.totalScore} 分**（一、单选 ${result.mcqCount}×${result.mcqUnitScore}=${result.mcqCount * result.mcqUnitScore} 分；二、综合计算大题 ${result.calcCount}×${result.calcUnitScore}=${result.calcCount * result.calcUnitScore} 分；其中第 5 章负反馈占比 **${result.ch5Score}/${result.totalScore} 分**，覆盖 **${result.uniqueCategoryCount} 个核心知识点**）。`,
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

  lines.push(
    `## 二、综合分析与计算大题（共 ${result.calcCount} 题，每题 ${result.calcUnitScore} 分，共 ${result.calcCount * result.calcUnitScore} 分）`,
    '',
  );
  calcs.forEach((q, idx) => {
    lines.push(`### 大题 ${idx + 1}（全卷第 ${result.mcqCount + idx + 1} 题 · ${result.calcUnitScore}分）`);
    lines.push('');
    lines.push(q.stemMarkdown);
    lines.push('');
  });

  lines.push('---', '', '## 参考答案与逐选项解析', '', '### 一、单项选择题答案与解析', '');
  mcqs.forEach((q, i) => {
    lines.push(`#### 第 ${i + 1} 题（答案：**${q.answerKeys?.join('') ?? '见解析'}**）`, '', q.answerMarkdown, '');
  });
  lines.push('### 二、综合分析与计算大题参考解答', '');
  calcs.forEach((q, idx) => {
    lines.push(`#### 大题 ${idx + 1}（全卷第 ${result.mcqCount + idx + 1} 题 · ${result.calcUnitScore}分）`, '', q.answerMarkdown, '');
  });

  return lines.join('\n');
}
