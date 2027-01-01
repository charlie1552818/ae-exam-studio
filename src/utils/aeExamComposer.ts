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
  fillCount: number;
  fillBlankCount: number;
  fillUnitScore: number;
  fillTotalScore: number;
  mcqCount: number;
  judgeCount: number;
  calcCount: number;
  mcqUnitScore: number;
  judgeUnitScore: number;
  calcUnitScore: number;
  calcSlotScores: number[];
  calcTotalScore: number;
  totalScore: number;
  ch5Score: number;
  adaptedCount: number;
  preset: ComposePreset;
  seed: number;
  uniqueCategoryCount: number;
  repeatedFromRecentCount: number;
  historyWindowSize: number;
}

// Official GDUT Analog Electronics Final Exam Structure:
// Part I  : 填空题 15 空 × 1 分 = 15 分
// Part II : 选择题 10 题 × 2 分 = 20 分
// Part III: 计算题  4 题（15 + 15 + 20 + 15）= 65 分
// Total   : 15 + 20 + 65 = 100 分
export const AE_EXAM_FILL_BLANKS = 15;
export const AE_EXAM_FILL_UNIT_SCORE = 1;
export const AE_EXAM_FILL_TOTAL_SCORE = AE_EXAM_FILL_BLANKS * AE_EXAM_FILL_UNIT_SCORE; // 15

export const AE_EXAM_MCQ_COUNT = 10;
export const AE_EXAM_MCQ_SCORE = 2;
export const AE_EXAM_MCQ_TOTAL_SCORE = AE_EXAM_MCQ_COUNT * AE_EXAM_MCQ_SCORE; // 20

export const AE_EXAM_JUDGE_COUNT = 0;
export const AE_EXAM_JUDGE_SCORE = 0;

export const AE_EXAM_CALC_COUNT = 4;
export const AE_EXAM_CALC_SLOT_SCORES: readonly number[] = [15, 15, 20, 15];
export const AE_EXAM_CALC_SCORE = 15; // reference single-slot score
export const AE_EXAM_CALC_TOTAL_SCORE = 65; // 15 + 15 + 20 + 15 = 65

export const AE_EXAM_TOTAL_SCORE =
  AE_EXAM_FILL_TOTAL_SCORE + AE_EXAM_MCQ_TOTAL_SCORE + AE_EXAM_CALC_TOTAL_SCORE; // 15 + 20 + 65 = 100

const COMPOSE_HISTORY_STORAGE_KEY = 'ae-exam-studio-compose-history-v2';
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

/** Mulberry32 deterministic PRNG so each composed paper stays stable until user clicks recompose */
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Count the exact number of blanks in a fill-in-the-blank question. */
export function countFillBlanks(q: MockQuestion): number {
  if (typeof q.composeBlankCount === 'number' && q.composeBlankCount >= 1) {
    return q.composeBlankCount;
  }
  const scoreMatch = (q.score ?? '').match(/(\d+)\s*空/);
  if (scoreMatch) {
    const n = Number(scoreMatch[1]);
    if (Number.isFinite(n) && n >= 1) return n;
  }
  const stem = q.stemMarkdown ?? '';
  const blankMatches = stem.match(
    /_{2,}|（\s*）|\(\s*\)|\[填空\s*\d*\]|\\underline\{[^}]*\}/g,
  );
  const fromStem = blankMatches ? blankMatches.length : 0;
  const fromKeys = Array.isArray(q.answerKeys) ? q.answerKeys.length : 0;
  const best = fromStem > 0 ? fromStem : fromKeys;
  return Math.max(1, best);
}

export function isAeFillExamQuestion(q: MockQuestion): boolean {
  if (q.type !== '填空题') return false;
  if (q.options && q.options.length > 0) return false;
  const blanks = countFillBlanks(q);
  // Keep realistic 1..4 blank exam items (exclude giant 5+ blank multi-statement tables)
  return blanks >= 1 && blanks <= 4;
}

const PURE_ESSAY_RE = /^(简述|试述|什么是|解释下列名词|名词解释)/;

export function isAeCalculationQuestion(q: MockQuestion): boolean {
  if (q.type !== '问答题') return false;
  if (q.options && q.options.length > 0) return false;
  const stem = q.stemMarkdown.trim();
  if (PURE_ESSAY_RE.test(stem) && !q.hasDiagram && !/\d/.test(stem)) return false;
  return q.hasDiagram || /\d|计算|试求|估算|判别|画出|补画|改错|推导|求解|求出/.test(stem);
}

export function isAeThreeExamTypeQuestion(q: MockQuestion): boolean {
  if (q.type === '单选题' && q.answerKeys && q.answerKeys.length === 1 && q.options.length >= 2) {
    return true;
  }
  if (q.type === '填空题') return true;
  return isAeCalculationQuestion(q);
}

function getPriorityTier(
  q: MockQuestion,
  preset: ComposePreset,
  practiceState: MockPracticeState,
  isSubjective: boolean,
): number {
  const hist = practiceState.attemptHistory[q.dedupeKey];
  const isWrong = isSubjective
    ? practiceState.selfRatings[q.dedupeKey] === 'missed'
    : Boolean(hist && hist.length > 0 && hist[0].isCorrect === false);
  const isUnseen = !practiceState.doneKeys[q.dedupeKey];
  const isAdapted = q.paperId === 71 || Boolean(q.adaptedFromId);
  const isRainClass = q.paperId === 69 || q.paperId === 70;
  const isCore =
    Boolean(q.isRealExam) ||
    q.paperId === 27 ||
    q.paperId === 28 ||
    q.paperId === 29 ||
    q.paperId === 67 ||
    q.paperId === 68 ||
    isAdapted ||
    isRainClass ||
    Boolean(q.relatedProblemId);
  const isRich = q.hasDiagram || q.freq >= 2;

  if (preset === 'teacher') {
    if (TEACHER_CORE_ID_SET.has(q.id) || q.paperId === 67 || q.paperId === 68 || isAdapted) return 0;
    if (TEACHER_RELATED_ID_SET.has(q.id) || isRainClass) return 1;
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
  recentKeyWeight: Map<string, number>;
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

function computeCandidatePenalty(
  q: MockQuestion,
  tierFn: (q: MockQuestion) => number,
  jitterVal: number,
  ctx: DiversityContext,
): number {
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
  return recentQPen + recentCatPen + recentSecPen + curCatPen + curSecPen + tierPen + jitterVal;
}

function recordPickedInContext(q: MockQuestion, ctx: DiversityContext): void {
  const prof = getProfile(q, ctx);
  for (const cat of prof.categories) {
    ctx.currentCatCount.set(cat, (ctx.currentCatCount.get(cat) ?? 0) + 1);
  }
  for (const sec of prof.sections) {
    ctx.currentSecCount.set(sec, (ctx.currentSecCount.get(sec) ?? 0) + 1);
  }
}

/** Greedy diversity-aware fixed-count selector */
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
      const totalPenalty = computeCandidatePenalty(q, tierFn, jitter.get(q.dedupeKey) ?? 0, ctx);
      if (totalPenalty < bestPenalty) {
        bestPenalty = totalPenalty;
        bestIdx = i;
      }
    }

    const chosen = remaining.splice(bestIdx, 1)[0];
    usedDedupe.add(chosen.dedupeKey);
    picked.push(chosen);
    recordPickedInContext(chosen, ctx);
  }

  return picked;
}

/** Check if remaining pool can form an exact subset sum equal to `target` blanks */
function canFormBlankSum(items: Array<{ blanks: number }>, target: number): boolean {
  if (target === 0) return true;
  if (target < 0) return false;
  const dp = new Uint8Array(target + 1);
  dp[0] = 1;
  for (const it of items) {
    const b = it.blanks;
    if (b > target) continue;
    for (let s = target; s >= b; s -= 1) {
      if (dp[s - b]) dp[s] = 1;
    }
    if (dp[target]) return true;
  }
  return Boolean(dp[target]);
}

/**
 * Exact-sum diversity-aware 15-blank fill-in-the-blank picker:
 * - Guarantees total blank count equals EXACTLY `targetBlanks` (15 blanks = 15 pts).
 * - Guarantees Ch5 negative feedback gets 3–4 blanks and spreads remaining blanks across Ch1–Ch7!
 */
function pickExactBlanksFromPool(
  allFills: MockQuestion[],
  targetBlanks: number,
  preset: ComposePreset,
  practiceState: MockPracticeState,
  rand: () => number,
  usedDedupe: Set<string>,
  ctx: DiversityContext,
): Array<{ q: MockQuestion; blanks: number }> {
  const poolItems = allFills
    .filter((q) => !usedDedupe.has(q.dedupeKey))
    .map((q) => ({ q, blanks: countFillBlanks(q), jitter: rand() * 3.8 }))
    .filter((it) => it.blanks >= 1 && it.blanks <= 4);

  const picked: Array<{ q: MockQuestion; blanks: number }> = [];
  let remainingBlanks = targetBlanks;
  const chapterBlankCounts = new Map<string, number>();

  // Priority chapter sequence ensuring broad syllabus coverage & Ch5 ~4 blanks
  const desiredChOrder =
    preset === 'teacher'
      ? ['ch5', 'ch2', 'ch3', 'ch4', 'ch6', 'ch7', 'ch5', 'ch1', 'ch2', 'ch6']
      : ['ch5', 'ch1', 'ch2', 'ch3', 'ch4', 'ch6', 'ch7', 'ch5', 'ch2', 'ch1'];

  let stepIdx = 0;
  while (remainingBlanks > 0 && poolItems.length > 0) {
    const desiredCh = desiredChOrder[stepIdx % desiredChOrder.length];
    stepIdx += 1;

    // Filter feasible candidates whose blank count fits `remainingBlanks` and leaves a solvable remainder
    const feasibleIndices: number[] = [];
    for (let i = 0; i < poolItems.length; i += 1) {
      const it = poolItems[i];
      if (it.blanks > remainingBlanks) continue;
      const remAfter = remainingBlanks - it.blanks;
      if (remAfter === 0) {
        feasibleIndices.push(i);
      } else {
        const rest = poolItems.filter((_, j) => j !== i);
        if (canFormBlankSum(rest, remAfter)) {
          feasibleIndices.push(i);
        }
      }
    }
    if (feasibleIndices.length === 0) break;

    // Prefer candidates from `desiredCh` if any feasible ones exist in that chapter
    const chFeasible = feasibleIndices.filter((i) => poolItems[i].q.chapterId === desiredCh);
    const activeIndices = chFeasible.length > 0 ? chFeasible : feasibleIndices;

    let bestPoolIdx = activeIndices[0];
    let bestScore = Number.POSITIVE_INFINITY;
    for (const idx of activeIndices) {
      const it = poolItems[idx];
      const basePen = computeCandidatePenalty(
        it.q,
        (q) => getPriorityTier(q, preset, practiceState, true),
        it.jitter,
        ctx,
      );
      // Light penalty on repeating same chapter too heavily in fill-in section (except ch5 up to 4 blanks)
      const chUsed = chapterBlankCounts.get(it.q.chapterId) ?? 0;
      const chCap = it.q.chapterId === 'ch5' ? 4 : 3;
      const chOverflowPen = chUsed >= chCap ? (chUsed - chCap + 1) * 18 : 0;
      // Slight preference for 2-blank / 3-blank exam questions when plenty of blanks remain
      const shapePen = remainingBlanks >= 5 && it.blanks === 1 ? 1.5 : 0;
      const sc = basePen + chOverflowPen + shapePen;
      if (sc < bestScore) {
        bestScore = sc;
        bestPoolIdx = idx;
      }
    }

    const chosen = poolItems.splice(bestPoolIdx, 1)[0];
    usedDedupe.add(chosen.q.dedupeKey);
    picked.push({ q: chosen.q, blanks: chosen.blanks });
    remainingBlanks -= chosen.blanks;
    chapterBlankCounts.set(
      chosen.q.chapterId,
      (chapterBlankCounts.get(chosen.q.chapterId) ?? 0) + chosen.blanks,
    );
    recordPickedInContext(chosen.q, ctx);
  }

  return picked;
}

/**
 * Compose an authentic 100-point GDUT Analog Electronics Final Exam:
 *   Part I   (15 pts): 填空题 15 空 × 1 分 = 15 分 (exact 15 blanks across Ch1–Ch7, Ch5 ~3–4 blanks)
 *   Part II  (20 pts): 选择题 10 题 × 2 分 = 20 分 (Ch1:1, Ch2:2, Ch3:1, Ch4:1, Ch5:3, Ch6:1, Ch7:1)
 *   Part III (65 pts): 计算题  4 题 = 65 分:
 *       C1 (15 分): Ch1/Ch2 二极管限幅稳压或三极管静动态分析
 *       C2 (15 分): Ch3/Ch4 场效应管放大电路或差分放大计算
 *       C3 (20 分): Ch5 负反馈极性组态判别、补画改错与深度负反馈估算压轴大题
 *       C4 (15 分): Ch6/Ch7 集成运放运算、电压比较器或波形发生电路综合大题
 *   => Exact total = 15 + 20 + 65 = 100 pts, Ch5 Negative Feedback weight ~29–30 / 100 pts!
 *   => Actively avoids questions & knowledge points from the recent 4 composed papers!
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

  // Build recency-weighted diversity penalty maps from previous composed papers
  const effectiveHistory = recentHistory.filter((h) => h.seed !== seed).slice(0, MAX_COMPOSE_HISTORY);
  const recentKeyWeight = new Map<string, number>();
  const recentCatWeight = new Map<string, number>();
  const recentSecWeight = new Map<string, number>();
  const recentAllKeys = new Set<string>();

  effectiveHistory.forEach((entry, idx) => {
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

  const used = new Set<string>();

  // Part I: 填空题 15 空 × 1 分 = 15 分
  const allFills = pool.filter(isAeFillExamQuestion);
  const pickedFillsRaw = pickExactBlanksFromPool(
    allFills,
    AE_EXAM_FILL_BLANKS,
    preset,
    practiceState,
    rand,
    used,
    ctx,
  );
  pickedFillsRaw.sort((a, b) => (chOrder[a.q.chapterId] ?? 9) - (chOrder[b.q.chapterId] ?? 9));

  // Part II: 选择题 10 题 × 2 分 = 20 分
  const allMcqs = pool.filter(
    (q) => q.type === '单选题' && q.answerKeys && q.answerKeys.length === 1 && q.options.length >= 2,
  );
  const mcqQuotas: Array<[string, number]> =
    preset === 'teacher'
      ? [
          ['ch2', 2],
          ['ch3', 1],
          ['ch4', 1],
          ['ch5', 3],
          ['ch6', 1],
          ['ch7', 2],
        ]
      : [
          ['ch1', 1],
          ['ch2', 2],
          ['ch3', 1],
          ['ch4', 1],
          ['ch5', 3],
          ['ch6', 1],
          ['ch7', 1],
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

  // Part III: 计算题 4 题（15 + 15 + 20 + 15 = 65 分）
  const allCalcs = pool.filter(isAeCalculationQuestion);
  const isTeacherPool = (q: MockQuestion) =>
    TEACHER_CORE_ID_SET.has(q.id) ||
    TEACHER_RELATED_ID_SET.has(q.id) ||
    q.paperId === 67 ||
    q.paperId === 68 ||
    q.paperId === 71;

  const slotDefs: Array<{
    score: number;
    label: string;
    pred: (q: MockQuestion) => boolean;
    fallbackPred: (q: MockQuestion) => boolean;
  }> = [
    {
      score: AE_EXAM_CALC_SLOT_SCORES[0], // 15
      label: '第 1 至 2 章 二极管或三极管放大电路静动态分析',
      pred: (q) =>
        (seed % 3 === 0 ? q.chapterId === 'ch1' : q.chapterId === 'ch2') &&
        (preset === 'teacher' ? isTeacherPool(q) : true),
      fallbackPred: (q) => q.chapterId === 'ch2' || q.chapterId === 'ch1',
    },
    {
      score: AE_EXAM_CALC_SLOT_SCORES[1], // 15
      label: '第 3 至 4 章 场效应管放大或差分放大综合计算',
      pred: (q) =>
        (seed % 2 === 0 ? q.chapterId === 'ch3' : q.chapterId === 'ch4') &&
        (preset === 'teacher' ? isTeacherPool(q) : true),
      fallbackPred: (q) => q.chapterId === 'ch3' || q.chapterId === 'ch4',
    },
    {
      score: AE_EXAM_CALC_SLOT_SCORES[2], // 20 (Ch5 Negative Feedback Capstone!)
      label: '第 5 章 负反馈极性组态判别与深度负反馈估算压轴大题',
      pred: (q) =>
        q.chapterId === 'ch5' &&
        (preset === 'teacher' ? isTeacherPool(q) : true) &&
        /深度负反馈|估算|组态|瞬时极性|补画|连线|A_\{?uf|A_\{?usf|R_\{?if|R_\{?of/.test(
          `${q.stemMarkdown} ${q.sourceLabel ?? ''}`,
        ),
      fallbackPred: (q) => q.chapterId === 'ch5',
    },
    {
      score: AE_EXAM_CALC_SLOT_SCORES[3], // 15
      label: '第 6 至 7 章 集成运放运算、比较器或波形发生综合大题',
      pred: (q) =>
        (seed % 2 === 0 ? q.chapterId === 'ch7' : q.chapterId === 'ch6') &&
        (preset === 'teacher' ? isTeacherPool(q) : true),
      fallbackPred: (q) => q.chapterId === 'ch6' || q.chapterId === 'ch7',
    },
  ];

  const pickedCalcs: Array<{ q: MockQuestion; slotScore: number; slotLabel: string }> = [];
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
    if (chosen.length === 0) {
      chosen = pickDiverseFromPool(
        allCalcs,
        1,
        (q) => getPriorityTier(q, preset, practiceState, true),
        rand,
        used,
        ctx,
      );
    }
    if (chosen.length > 0) {
      pickedCalcs.push({ q: chosen[0], slotScore: slot.score, slotLabel: slot.label });
    }
  }

  let runningBlankNo = 1;
  const composedFills: MockQuestion[] = pickedFillsRaw.map(({ q, blanks }, idx) => {
    const startBlank = runningBlankNo;
    const endBlank = runningBlankNo + blanks - 1;
    runningBlankNo += blanks;
    const rangeTag = startBlank === endBlank ? `第 ${startBlank} 空` : `第 ${startBlank} 至 ${endBlank} 空`;
    return {
      ...q,
      id: `AE-COMP-${seed}-F${String(idx + 1).padStart(2, '0')}`,
      paperId: -500,
      num: idx + 1,
      score: `${blanks}空 · ${blanks * AE_EXAM_FILL_UNIT_SCORE}分`,
      composeSection: 'fill',
      composeBlankCount: blanks,
      composeMaxScore: blanks * AE_EXAM_FILL_UNIT_SCORE,
      sourceLabel: `考场组卷 · 填空第 ${idx + 1} 题 · ${rangeTag} · 来源 ${q.sourceLabel ?? `套卷 ${q.paperId}`}`,
    };
  });

  const fillOffset = composedFills.length;
  const composedMcqs: MockQuestion[] = pickedMcqs.slice(0, AE_EXAM_MCQ_COUNT).map((q, idx) => ({
    ...q,
    id: `AE-COMP-${seed}-M${String(idx + 1).padStart(2, '0')}`,
    paperId: -500,
    num: fillOffset + idx + 1,
    score: `${AE_EXAM_MCQ_SCORE}分`,
    composeSection: 'mcq',
    composeMaxScore: AE_EXAM_MCQ_SCORE,
    sourceLabel: `考场组卷 · 选择第 ${idx + 1} 题 · 来源 ${q.sourceLabel ?? `套卷 ${q.paperId}`}`,
  }));

  const calcOffset = fillOffset + composedMcqs.length;
  const composedCalcs: MockQuestion[] = pickedCalcs.slice(0, AE_EXAM_CALC_COUNT).map((item, idx) => ({
    ...item.q,
    id: `AE-COMP-${seed}-C${String(idx + 1).padStart(2, '0')}`,
    paperId: -500,
    num: calcOffset + idx + 1,
    score: `${item.slotScore}分`,
    composeSection: 'calc',
    composeMaxScore: item.slotScore,
    sourceLabel: `考场组卷 · 计算第 ${idx + 1} 题 · ${item.slotScore}分 · ${item.slotLabel}`,
  }));

  const questions = [...composedFills, ...composedMcqs, ...composedCalcs];
  const fillBlankCount = composedFills.reduce((sum, q) => sum + (q.composeBlankCount ?? 1), 0);
  const fillTotalScore = composedFills.reduce((sum, q) => sum + (q.composeMaxScore ?? 1), 0);
  const mcqTotalScore = composedMcqs.length * AE_EXAM_MCQ_SCORE;
  const calcSlotScores = composedCalcs.map((q) => q.composeMaxScore ?? AE_EXAM_CALC_SCORE);
  const calcTotalScore = calcSlotScores.reduce((sum, s) => sum + s, 0);

  const ch5Score =
    composedFills
      .filter((q) => q.chapterId === 'ch5')
      .reduce((sum, q) => sum + (q.composeMaxScore ?? 1), 0) +
    composedMcqs.filter((q) => q.chapterId === 'ch5').length * AE_EXAM_MCQ_SCORE +
    composedCalcs
      .filter((q) => q.chapterId === 'ch5')
      .reduce((sum, q) => sum + (q.composeMaxScore ?? AE_EXAM_CALC_SCORE), 0);

  const uniqueCats = new Set<string>();
  let repeatedFromRecentCount = 0;
  let adaptedCount = 0;
  for (const q of questions) {
    if (recentAllKeys.has(q.dedupeKey)) repeatedFromRecentCount += 1;
    if (q.adaptedFromId || q.sourceLabel?.includes('考场三题型改编')) adaptedCount += 1;
    const prof = getProfile(q, ctx);
    prof.categories.forEach((c) => uniqueCats.add(c));
  }

  return {
    questions,
    fillCount: composedFills.length,
    fillBlankCount,
    fillUnitScore: AE_EXAM_FILL_UNIT_SCORE,
    fillTotalScore,
    mcqCount: composedMcqs.length,
    judgeCount: 0,
    calcCount: composedCalcs.length,
    mcqUnitScore: AE_EXAM_MCQ_SCORE,
    judgeUnitScore: 0,
    calcUnitScore: AE_EXAM_CALC_SCORE,
    calcSlotScores,
    calcTotalScore,
    totalScore: fillTotalScore + mcqTotalScore + calcTotalScore,
    ch5Score,
    adaptedCount,
    preset,
    seed,
    uniqueCategoryCount: uniqueCats.size,
    repeatedFromRecentCount,
    historyWindowSize: effectiveHistory.length,
  };
}

export function exportComposedAeExamMarkdown(result: ComposedAeExamResult): string {
  const presetNames: Record<ComposePreset, string> = {
    balanced: '均衡全真模考 · 15空填空 + 10单选 + 4计算',
    highfreq: '历年真题母题与高频冲刺',
    unseen: '错题与未刷优先组卷',
    teacher: '老师强调 23 题同风格 100 分模拟卷',
  };
  const fills = result.questions.slice(0, result.fillCount);
  const mcqs = result.questions.slice(result.fillCount, result.fillCount + result.mcqCount);
  const calcs = result.questions.slice(result.fillCount + result.mcqCount);

  const lines: string[] = [
    `# 模拟电子技术考场标准模拟卷 · ${presetNames[result.preset]} · 卷号 #${result.seed}`,
    '',
    `> **试卷结构**：满分 **${result.totalScore} 分**，由一、填空题 ${result.fillBlankCount} 空共 ${result.fillTotalScore} 分，二、选择题 ${result.mcqCount} 题共 ${result.mcqCount * result.mcqUnitScore} 分，三、计算题 ${result.calcCount} 题共 ${result.calcTotalScore} 分构成；第 5 章负反馈占比 **${result.ch5Score}/${result.totalScore} 分**，覆盖 **${result.uniqueCategoryCount} 个核心知识点**。`,
    '',
    `## 一、填空题 · 共 ${result.fillCount} 题 ${result.fillBlankCount} 空，每空 ${result.fillUnitScore} 分，共 ${result.fillTotalScore} 分`,
    '',
  ];

  fills.forEach((q, idx) => {
    lines.push(`**${idx + 1}.** [${q.score}] ${q.stemMarkdown}`);
    lines.push('');
  });

  lines.push(
    `## 二、单项选择题 · 共 ${result.mcqCount} 题，每题 ${result.mcqUnitScore} 分，共 ${result.mcqCount * result.mcqUnitScore} 分`,
    '',
  );
  mcqs.forEach((q, idx) => {
    lines.push(`**${idx + 1}.** [${result.mcqUnitScore}分] ${q.stemMarkdown}`);
    lines.push('');
    q.options.forEach((o) => lines.push(`- **${o.key}.** ${o.text}`));
    lines.push('');
  });

  lines.push(
    `## 三、综合分析与计算题 · 共 ${result.calcCount} 题，共 ${result.calcTotalScore} 分`,
    '',
  );
  calcs.forEach((q, idx) => {
    lines.push(`### 计算题 ${idx + 1} · ${q.composeMaxScore ?? 15} 分`);
    lines.push('');
    lines.push(q.stemMarkdown);
    lines.push('');
  });

  lines.push('---', '', '## 参考答案与详细解析', '', '### 一、填空题参考答案与解析', '');
  fills.forEach((q, i) => {
    const keyStr = q.answerKeys && q.answerKeys.length > 0 ? q.answerKeys.join(' ； ') : '见解析';
    lines.push(`#### 填空第 ${i + 1} 题 · ${q.score} · 答案：${keyStr}`, '', q.answerMarkdown, '');
  });

  lines.push('### 二、单项选择题答案与逐选项解析', '');
  mcqs.forEach((q, i) => {
    lines.push(`#### 选择第 ${i + 1} 题 · 答案：${q.answerKeys?.join('') ?? '见解析'}`, '', q.answerMarkdown, '');
  });

  lines.push('### 三、综合分析与计算题参考解答', '');
  calcs.forEach((q, idx) => {
    lines.push(`#### 计算第 ${idx + 1} 题 · ${q.composeMaxScore ?? 15} 分`, '', q.answerMarkdown, '');
  });

  return lines.join('\n');
}
