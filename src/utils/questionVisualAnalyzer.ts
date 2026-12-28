import type { MockQuestion, Problem } from '../types';

export type VisualCircuitFamily =
  | 'diode_zener'
  | 'diode_limiter'
  | 'diode_rectifier'
  | 'diode_pn'
  | 'bjt_cc'
  | 'bjt_cb'
  | 'bjt_distortion'
  | 'bjt_ce'
  | 'fet_cd'
  | 'fet_emos'
  | 'fet_dmos'
  | 'fet_jfet'
  | 'diff_amp'
  | 'ch4_current_source'
  | 'opamp_ideal'
  | 'fb_vs'
  | 'fb_vp'
  | 'fb_cs'
  | 'fb_cp'
  | 'fb_pos'
  | 'fb_dc'
  | 'opamp_comp_hyst'
  | 'opamp_comp_single'
  | 'opamp_int_diff'
  | 'opamp_filter'
  | 'opamp_linear'
  | 'osc_wien'
  | 'osc_lc'
  | 'osc_nonsine'
  | 'power_ocl'
  | 'power_otl'
  | 'psu_cascade';

export interface VisualQuestionInput {
  id: string;
  chapterId: string;
  type: string;
  stemMarkdown: string;
  answerMarkdown: string;
  options?: Array<{ key: string; text: string }>;
  answerKeys?: string[];
  searchKeyword?: string;
}

export interface ExtractedCircuitParams {
  vcc?: number; // V
  beta?: number;
  rc?: number; // kOhm
  rb?: number; // kOhm
  re?: number; // kOhm
  rl?: number; // kOhm
  gm?: number; // mS
  rbe?: number; // kOhm
  icq?: number; // mA
  uceq?: number; // V
  au?: number; // V/V
  ri?: number; // kOhm
  ro?: number; // kOhm
  uz?: number; // V
  utPlus?: number; // V
  utMinus?: number; // V
  f0Hz?: number; // Hz
  ugsOff?: number; // V (negative for NJFET/DMOS)
  ugsTh?: number; // V (positive for EMOS)
  idss?: number; // mA
  r1?: number; // kOhm
  rf?: number; // kOhm
  etaPct?: number; // %
  pom?: number; // W
  isGe: boolean;
  isPnp: boolean;
  inverting: boolean;
  fetDeviceType?: 'emos' | 'dmos' | 'jfet';
  fetChannel?: 'N' | 'P';
  isOtl?: boolean;
  isDifferentiator?: boolean;
  filterType?: 'lpf' | 'hpf' | 'bpf' | 'bef';
  isWindowComp?: boolean;
  isCrystal?: boolean;
  parsedCount: number;
}

export interface SignalFlowNode {
  label: string;
  sub: string;
  polarity?: '+' | '-' | '0';
  phase?: string;
  role: 'input' | 'stage' | 'output' | 'feedback';
}

export interface SignalFlowSpec {
  title: string;
  nodes: SignalFlowNode[];
  feedbackLoop?: {
    label: string;
    kind: 'negative' | 'positive' | 'dc';
    sampling: string;
    mixing: string;
  };
}

export type EquivModelKind =
  | 'bjt_ce'
  | 'bjt_cc'
  | 'bjt_cb'
  | 'fet_cs'
  | 'fet_cd'
  | 'diff_half'
  | 'ch4_current_mirror'
  | 'opamp_virtual'
  | 'feedback_block'
  | 'diode_piecewise'
  | 'power_pushpull'
  | 'psu_series';

export interface EquivModelSpec {
  kind: EquivModelKind;
  title: string;
  riFormula: string;
  roFormula: string;
  gainFormula: string;
  keyNotes: string[];
  riValue?: string;
  roValue?: string;
  gainValue?: string;
  isPositive?: boolean;
  isDcOnly?: boolean;
}

export type CurvePanelKind =
  | 'bjt_loadline'
  | 'fet_transfer'
  | 'diode_iv'
  | 'diff_cmrr'
  | 'ch4_current_source'
  | 'fb_impact'
  | 'opamp_vtc'
  | 'opamp_integrator_diff'
  | 'opamp_filter_bode'
  | 'osc_wien_bode'
  | 'osc_lc_tank'
  | 'osc_nonsine_wave'
  | 'power_ocl_eff'
  | 'psu_4stage';

export type WaveformKind =
  | 'amp_phase'
  | 'clip_distortion'
  | 'diode_clip'
  | 'diode_rect'
  | 'opamp_int'
  | 'comp_switch'
  | 'osc_square_tri'
  | 'class_b_crossover'
  | 'psu_ripple';

export interface MagnitudeBarItem {
  label: string;
  valueText: string;
  ratio: number; // 0.08..1.0
  tone: 'ink' | 'gold' | 'green' | 'red';
  note: string;
}

export interface FlowStepNode {
  index: number;
  tag: string;
  title: string;
  detail: string;
}

export interface FeedbackImpactSpec {
  topologyName: string;
  isPositive: boolean;
  isDcOnly: boolean;
  sampling: '电压取样' | '电流取样' | '无交流取样';
  mixing: '串联比较' | '并联比较' | '无交流比较';
  quadrant: -1 | 0 | 1 | 2 | 3; // -1: none, 0: VS, 1: VP, 2: CS, 3: CP
  metrics: Array<{
    name: string;
    direction: 'up' | 'down' | 'neutral';
    factor: string;
    barPct: number;
  }>;
}

export interface QuestionVisualSpec {
  questionId: string;
  chapterId: string;
  family: VisualCircuitFamily;
  familyLabel: string;
  params: ExtractedCircuitParams;
  signalFlow: SignalFlowSpec;
  equivModel: EquivModelSpec;
  curveKind: CurvePanelKind;
  waveformKind: WaveformKind;
  feedbackImpact?: FeedbackImpactSpec;
  magnitudeBars: MagnitudeBarItem[];
  flowSteps: FlowStepNode[];
  formulaChips: Array<{ label: string; latex: string }>;
}

/* -------------------------------------------------------------------------- */
/* Text Hygiene & 3-Tier Signal Extraction                                    */
/* -------------------------------------------------------------------------- */

function stripTex(raw: string): string {
  return raw
    .replace(/\\mathrm\{([^}]+)\}/g, '$1')
    .replace(/\\mathbf\{([^}]+)\}/g, '$1')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\dot\{([^}]+)\}/g, '$1')
    .replace(/\\approx/g, '≈')
    .replace(/\\pm/g, '±')
    .replace(/\\,|\\;|\\:|\\!/g, ' ')
    .replace(/\s+/g, ' ');
}

/**
 * Strip embedded option lists inside stemMarkdown (e.g. "原备选项：A... B...").
 */
function stripStemDistractors(stem: string): string {
  return stem.replace(/原备选项[：:][\s\S]*$/m, '').trim();
}

/**
 * Resolve correct option text from options + answerKeys, or from answer header.
 */
function extractCorrectOptionText(q: VisualQuestionInput): string {
  const parts: string[] = [];
  if (q.options && q.options.length > 0) {
    let keys = q.answerKeys && q.answerKeys.length > 0 ? q.answerKeys : [];
    if (keys.length === 0) {
      const m = q.answerMarkdown.match(/正确答案[：:]\s*(?:选项\s*)?([A-E](?:\s*[,、]\s*[A-E])*)/);
      if (m) {
        keys = m[1].split(/[,、\s]+/).filter(Boolean);
      }
    }
    for (const opt of q.options) {
      if (keys.includes(opt.key)) {
        parts.push(opt.text);
      }
    }
  }
  // For fill-in-the-blank or open questions, capture the top reference answer line
  const refMatch = q.answerMarkdown.match(/\*\*(?:正确答案|参考答案)[：:]?\*\*[^\n]*/);
  if (refMatch) {
    parts.push(refMatch[0].replace(/\*\*/g, ''));
  }
  return parts.join(' ');
}

/**
 * Extract primary topic lines from answerMarkdown while stripping ❌ distractor lines
 * and option-elimination sections.
 */
function stripAnswerDistractors(answer: string): string {
  const lines = answer.split('\n');
  const kept: string[] = [];
  let inDistractorBlock = false;
  let skippingWrongOption = false;

  for (const raw of lines) {
    const trimmed = raw.trim();
    if (/^\*\*【(?:逐选项|逐项排除|干扰项|易错对比|常见误区)/.test(trimmed)) {
      inDistractorBlock = true;
      continue;
    }
    if (inDistractorBlock && /^\*\*【/.test(trimmed)) {
      inDistractorBlock = false;
    }
    if (inDistractorBlock) {
      // Keep only explicitly marked ✅ correct option line inside option breakdown
      if (/✅/.test(trimmed) && !/❌/.test(trimmed)) {
        kept.push(raw);
      }
      continue;
    }

    if (/❌|干扰项|干扰\）|干扰\)|排除\s*[A-E]/.test(trimmed)) {
      skippingWrongOption = true;
      continue;
    }
    if (skippingWrongOption) {
      if (trimmed === '' || /^[-*#]|\*\*|^\d+\./.test(trimmed)) {
        skippingWrongOption = false;
      } else {
        continue;
      }
    }
    kept.push(raw);
  }
  return kept.join('\n');
}

/**
 * Extract the official syllabus topic lines (【严格对应考点】) when present.
 */
function extractSyllabusBlock(answer: string): string {
  const m = answer.match(/\*\*【严格对应考点】\*\*([\s\S]*?)(?=\n\s*\*\*【|\n#{2,4}\s|$)/);
  return m ? m[1] : '';
}

/* -------------------------------------------------------------------------- */
/* Unit-Safe Parameter Extraction                                             */
/* -------------------------------------------------------------------------- */

/**
 * Strictly inspect unit prefix BEFORE \Omega / Ω.
 * Never use substring `.includes('m')`, which matches 'm' inside '\omega'.
 */
function parseOhmToK(val: number, unit: string): number {
  const u = unit.trim();
  if (/^M/.test(u)) return val * 1000;
  if (/^k/i.test(u)) return val;
  return val / 1000;
}

function matchNumberWithUnit(text: string, pattern: RegExp): { val: number; unit: string } | undefined {
  const m = text.match(pattern);
  if (!m) return undefined;
  const val = parseFloat(m[1]);
  if (!Number.isFinite(val)) return undefined;
  return { val, unit: (m[2] || '').trim() };
}

const OHM_UNIT_SRC = '(M\\\\?Omega|k\\\\?Omega|\\\\?Omega|MΩ|kΩ|Ω)';

/**
 * Extract a scalar resistance value for a named variable without capturing
 * left operands of parallel expressions (e.g. `Rb || rbe = 29.43k || 1.4k`
 * or `Ro = 1000 Ω || 250 Ω = 200 Ω`).
 */
function matchCleanResistance(text: string, varRegexSrc: string): { val: number; unit: string } | undefined {
  const re = new RegExp(`(${varRegexSrc})\\s*[=≈]\\s*`, 'g');
  let m: RegExpExecArray | null;
  let fallback: { val: number; unit: string } | undefined;

  while ((m = re.exec(text)) !== null) {
    const startIdx = m.index;
    const before = text.slice(Math.max(0, startIdx - 24), startIdx).trimEnd();
    // Reject if preceded by a parallel operator or arithmetic operator (e.g. `Rb \parallel rbe = ...`)
    if (/(?:\\parallel|\/\/|\||[+\-*\/]|\\times|\\cdot)$/.test(before)) {
      continue;
    }
    // Reject if immediately preceded by a letter (accidental mid-identifier match)
    if (startIdx > 0 && /[A-Za-z]/.test(text[startIdx - 1])) {
      continue;
    }

    const afterStart = startIdx + m[0].length;
    // Take the equation chain up to sentence boundary, comma, semicolon, or closing math delimiter
    const rest = text.slice(afterStart, afterStart + 140);
    const clauseEnd = rest.search(/[，。；;\n$]|(?:\)\s*[，。；;])/);
    const clause = clauseEnd >= 0 ? rest.slice(0, clauseEnd) : rest;

    // Look for a direct scalar at the start of the clause NOT followed by an operator
    const directRe = new RegExp(`^(\\d+(?:\\.\\d+)?)\\s*${OHM_UNIT_SRC}(?!\\s*(?:\\\\parallel|\\/\\/|\\||\\+|\\-|\\*|\\\\times|\\\\cdot|\\/))`);
    const direct = clause.match(directRe);
    if (direct) {
      const val = parseFloat(direct[1]);
      if (Number.isFinite(val)) return { val, unit: direct[2].trim() };
    }

    // Otherwise scan equality chain `... = <finalVal> <unit>` and take the LAST standalone scalar
    const chainRe = new RegExp(`[=≈]\\s*(\\d+(?:\\.\\d+)?)\\s*${OHM_UNIT_SRC}(?!\\s*(?:\\\\parallel|\\/\\/|\\||\\+|\\-|\\*|\\\\times|\\\\cdot|\\/))`, 'g');
    let lastChain: { val: number; unit: string } | undefined;
    let cm: RegExpExecArray | null;
    while ((cm = chainRe.exec(clause)) !== null) {
      const v = parseFloat(cm[1]);
      if (Number.isFinite(v)) lastChain = { val: v, unit: cm[2].trim() };
    }
    if (lastChain) {
      fallback = lastChain;
    }
  }
  return fallback;
}

/**
 * Extract VCC / VDD while rejecting scaled expressions like `2V_CC = 30 V` or `(1/2)V_CC = 6 V`.
 */
function matchCleanVcc(stem: string, answerClean: string): number | undefined {
  const scan = (src: string): number | undefined => {
    const re = /V_?\{?(?:CC|DD)\}?\s*=\s*(?:±|\\pm|[+-])?\s*(\d+(?:\.\d+)?)\s*V/gi;
    let m: RegExpExecArray | null;
    while ((m = re.exec(src)) !== null) {
      const before = src.slice(Math.max(0, m.index - 16), m.index).trimEnd();
      // Reject multipliers like `2 V_CC`, `0.5 V_CC`, `\frac{1}{2} V_CC`, `1/2 V_CC`
      if (/(?:\d|\}|\/|\\cdot|\\times|\))$/.test(before)) {
        continue;
      }
      const val = parseFloat(m[1]);
      if (Number.isFinite(val) && val > 0) return val;
    }
    // Check explicit supply phrases in stem like "双电源 ±15 V" or "单电源 $+12 V$" or "电源电压为 24 V"
    const phrase = src.match(/(?:双电源\s*\$?\s*[±+-]?|单电源\s*\$?\s*\+?|电源电压为\s*\$?\s*[±+-]?)\s*(\d+(?:\.\d+)?)\s*V/i);
    if (phrase) {
      const val = parseFloat(phrase[1]);
      if (Number.isFinite(val) && val > 0) return val;
    }
    return undefined;
  };
  return scan(stem) ?? scan(answerClean);
}

/**
 * Extract voltage gain Au / Auf without truncating `10^4`, `1 + Rf/R1`, or `-10/2`.
 */
function matchCleanAu(stem: string, answerClean: string): number | undefined {
  const scan = (src: string): number | undefined => {
    const re = /A_?\{?u[dsf]*\}?\s*[=≈]\s*/gi;
    let m: RegExpExecArray | null;
    let best: number | undefined;

    while ((m = re.exec(src)) !== null) {
      const start = m.index + m[0].length;
      const rest = src.slice(start, start + 120);
      const endIdx = rest.search(/[，。；;\n$]/);
      const clause = endIdx >= 0 ? rest.slice(0, endIdx) : rest;

      // 1. Direct scientific notation e.g. `10^4` or `10^{4}`
      const sciDirect = clause.match(/^([+-]?)10\^\{?(\d+)\}?(?!\s*(?:[+\-*\/]|\\frac|\\dfrac|\\times|\\cdot|dB|[kM]?\\?Omega|[mμu]?[AVWΩ]))/);
      if (sciDirect) {
        const sign = sciDirect[1] === '-' ? -1 : 1;
        const val = sign * Math.pow(10, parseInt(sciDirect[2], 10));
        if (Number.isFinite(val)) {
          best = val;
          continue;
        }
      }

      // 2. Direct standalone numeric gain (rejecting operators, fractions, powers, units, dB)
      const numDirect = clause.match(/^([+-]?\d+(?:\.\d+)?)(?!\s*(?:\^|\+|\-|\/|\\frac|\\dfrac|\\times|\\cdot|dB|[kM]?\\?Omega|[mμu]?[AVWΩ]|%))/i);
      if (numDirect) {
        const val = parseFloat(numDirect[1]);
        if (Number.isFinite(val)) {
          best = val;
          continue;
        }
      }

      // 3. Final scalar at end of algebraic chain e.g. `1 + Rf/R1 = +6` or `-10/2 = -5`
      const chainRe = /[=≈]\s*([+-]?\d+(?:\.\d+)?)(?!\s*(?:\^|\+|\-|\/|\\frac|\\dfrac|\\times|\\cdot|dB|[kM]?\\?Omega|[mμu]?[AVWΩ]|%))/gi;
      let cm: RegExpExecArray | null;
      while ((cm = chainRe.exec(clause)) !== null) {
        const val = parseFloat(cm[1]);
        if (Number.isFinite(val)) best = val;
      }
    }
    return best;
  };
  // Prefer closed-loop / final answer value when present in answer, else stem
  return scan(answerClean) ?? scan(stem);
}

function extractParams(
  q: VisualQuestionInput,
  family: VisualCircuitFamily,
  tier0: string,
  tier1: string,
  answerClean: string,
): ExtractedCircuitParams {
  const cleanStem = stripTex(stripStemDistractors(q.stemMarkdown));
  const cleanTier0 = stripTex(tier0);
  const cleanTier1 = stripTex(tier1);
  const cleanAns = stripTex(answerClean);
  const cleanCombined = `${cleanStem}\n${cleanAns}`;
  const isFetChapter = q.chapterId === 'ch3' || family.startsWith('fet_');

  // Accurate isGe detection (stem + correct option only; never match Ge inside Si-vs-Ge distractor text)
  const mentionsSiStem = /硅管|硅二极管|0\.7\s*V/.test(cleanStem);
  const mentionsGeTier1 = /锗管|锗二极管|U_?\{?BEQ?\}?\s*=\s*-?0\.2\s*V|0\.2\s*V.*锗|锗.*0\.2/i.test(cleanTier1);
  const isGe = mentionsGeTier1 && (!mentionsSiStem || /锗管|锗二极管/.test(cleanTier0));

  // Accurate isPnp detection (never trigger on distractor comparisons like "若为PNP" or "NPN与PNP对比")
  const stemHasPnp = /\bPNP\b|负电源|-V_?\{?CC\}?/i.test(cleanStem);
  const stemHasNpn = /\bNPN\b/i.test(cleanStem);
  const tier0HasPnp = /\bPNP\b/i.test(cleanTier0) && !/\bNPN\b/i.test(cleanTier0);
  const isPnp = (stemHasPnp && !stemHasNpn) || tier0HasPnp;

  let parsedCount = 0;
  const count = <T,>(v: T | undefined): T | undefined => {
    if (v !== undefined) parsedCount += 1;
    return v;
  };

  const vccVal = matchCleanVcc(cleanStem, cleanAns);
  const betaM = matchNumberWithUnit(cleanCombined, /(?:\\beta|β)\s*=\s*(\d+(?:\.\d+)?)/i);
  const rcM = matchCleanResistance(cleanStem, 'R_?\\{?c\\}?') ?? matchCleanResistance(cleanAns, 'R_?\\{?c\\}?');
  const rbM = matchCleanResistance(cleanStem, 'R_?\\{?b1?\\}?') ?? matchCleanResistance(cleanAns, 'R_?\\{?b1?\\}?');
  // Strict reM: only match R_s in FET chapter (ch3) when not signal-source internal resistance
  const reVarPattern = isFetChapter ? 'R_?\\{?[sS]\\}?' : 'R_?\\{?[eE]\\}?';
  const stripSignalSourceRs = (s: string) =>
    s
      .replace(/(?:信号源内阻|源内阻|及|\\gg)\s*\$?\s*R_?\{?s\}?\s*[=≈]\s*\d+(?:\.\d+)?\s*(?:M\\?Omega|k\\?Omega|\\?Omega|MΩ|kΩ|Ω)/gi, '')
      .replace(/R_?\{?s\}?\s*[=≈]\s*\d+(?:\.\d+)?\s*(?:M\\?Omega|k\\?Omega|\\?Omega|MΩ|kΩ|Ω)\s*\$?\s*时的\s*\$?(?:源电压|A_?\{?us\}?)/gi, '');
  const stemForRe = isFetChapter ? stripSignalSourceRs(cleanStem) : cleanStem;
  const ansForRe = isFetChapter ? stripSignalSourceRs(cleanAns) : cleanAns;
  const reM = matchCleanResistance(stemForRe, reVarPattern) ?? matchCleanResistance(ansForRe, reVarPattern);
  const rlM = matchCleanResistance(cleanStem, 'R_?\\{?L\\}?') ?? matchCleanResistance(cleanAns, 'R_?\\{?L\\}?');
  const gmM = matchNumberWithUnit(cleanCombined, /g_?\{?m\}?\s*[=≈]\s*(\d+(?:\.\d+)?)\s*(mS|S)/i);
  const rbeM = matchCleanResistance(cleanStem, 'r_?\\{?be\\}?') ?? matchCleanResistance(cleanAns, 'r_?\\{?be\\}?');
  const icqM = matchNumberWithUnit(cleanCombined, /I_?\{?[CD]Q\}?\s*[=≈]\s*(\d+(?:\.\d+)?)\s*(mA|μA|uA)/i);
  const uceqM = matchNumberWithUnit(cleanCombined, /U_?\{?(?:CE|DS)Q\}?\s*[=≈]\s*(-?\d+(?:\.\d+)?)\s*(V)/i);
  const auVal = matchCleanAu(cleanStem, cleanAns);
  const riM = matchCleanResistance(cleanAns, 'R_?\\{?i[df]?\\}?') ?? matchCleanResistance(cleanStem, 'R_?\\{?i[df]?\\}?');
  const roM = matchCleanResistance(cleanAns, 'R_?\\{?o[f]?\\}?') ?? matchCleanResistance(cleanStem, 'R_?\\{?o[f]?\\}?');
  const uzM =
    matchNumberWithUnit(cleanCombined, /[UV]_?\{?(?:\\mathrm\{)?Z\}?\}?\s*[=≈]\s*[±+-]?\s*(\d+(?:\.\d+)?)\s*(V)/i) ??
    matchNumberWithUnit(cleanCombined, /限幅(?:为|在|至)?\s*[±]\s*(\d+(?:\.\d+)?)\s*(V)/i);
  const utPlusM = matchNumberWithUnit(
    cleanCombined,
    /[UV]_?\{?(?:\\mathrm\{)?T\s*\+\}?\}?\s*[=≈]\s*([+-]?\d+(?:\.\d+)?)\s*(V)/i,
  );
  const utMinusM = matchNumberWithUnit(
    cleanCombined,
    /[UV]_?\{?(?:\\mathrm\{)?T\s*-\}?\}?\s*[=≈]\s*([+-]?\d+(?:\.\d+)?)\s*(V)/i,
  );
  const f0M = matchNumberWithUnit(cleanCombined, /f_?\{?0\}?\s*[=≈]\s*(\d+(?:\.\d+)?)\s*(MHz|kHz|Hz)/i);
  const ugsOffM = matchNumberWithUnit(cleanCombined, /U_?\{?GS\(off\)\}?\s*=\s*(-?\d+(?:\.\d+)?)\s*(V)/i);
  const ugsThM = matchNumberWithUnit(cleanCombined, /U_?\{?GS\(th\)\}?\s*=\s*(-?\d+(?:\.\d+)?)\s*(V)/i);
  const idssM = matchNumberWithUnit(cleanCombined, /I_?\{?DSS\}?\s*=\s*(\d+(?:\.\d+)?)\s*(mA)/i);
  const r1M = matchCleanResistance(cleanStem, 'R_?\\{?1\\}?') ?? matchCleanResistance(cleanAns, 'R_?\\{?1\\}?');
  const rfM = matchCleanResistance(cleanStem, 'R_?\\{?[f2]\\}?') ?? matchCleanResistance(cleanAns, 'R_?\\{?[f2]\\}?');
  const etaM = matchNumberWithUnit(cleanCombined, /(?:\\eta|η)\s*[=≈]\s*(\d+(?:\.\d+)?)\s*\\?%/i);
  const pomM = matchNumberWithUnit(cleanCombined, /P_?\{?o[m]?\}?\s*[=≈]\s*(\d+(?:\.\d+)?)\s*(W)/i);

  const f0Hz = f0M
    ? f0M.unit.toLowerCase() === 'mhz'
      ? f0M.val * 1e6
      : f0M.unit.toLowerCase() === 'khz'
        ? f0M.val * 1e3
        : f0M.val
    : undefined;

  // Accurate inverting flag (never trigger on "反相端" / "反相输入端" in Voltage Follower!)
  const forcedNonInverting =
    family === 'bjt_cc' ||
    family === 'bjt_cb' ||
    family === 'fet_cd' ||
    /电压跟随|同相比例|同相放大|同相输入|同相滞回|同相单限|同相比较/.test(cleanTier1);

  const explicitInverting =
    /反相(?!端|输入端)(?:比例|放大|加法|求和|积分|微分|滞回|比较|输出|输入比例|输入滞回|输入比较)|共射|共源/.test(cleanTier1) ||
    /输出与输入反相/.test(cleanAns);

  const inverting = forcedNonInverting
    ? false
    : family === 'bjt_ce' ||
        family === 'bjt_distortion' ||
        family === 'fet_emos' ||
        family === 'fet_dmos' ||
        family === 'fet_jfet' ||
        explicitInverting ||
        (auVal !== undefined && auVal < 0);

  // Decoupled FET device type & channel polarity
  let fetDeviceType: 'emos' | 'dmos' | 'jfet' | undefined;
  let fetChannel: 'N' | 'P' | undefined;
  if (isFetChapter) {
    if (/增强型|EMOS|E-MOS|开启电压|U_?\{?GS\(th\)\}?/i.test(cleanTier1)) {
      fetDeviceType = 'emos';
    } else if (/耗尽型|DMOS|D-MOS/i.test(cleanTier1)) {
      fetDeviceType = 'dmos';
    } else if (/结型|JFET/i.test(cleanTier1)) {
      fetDeviceType = 'jfet';
    } else if (/增强型|EMOS|E-MOS/i.test(cleanAns)) {
      fetDeviceType = 'emos';
    } else if (/耗尽型|DMOS|D-MOS/i.test(cleanAns)) {
      fetDeviceType = 'dmos';
    } else {
      fetDeviceType = family === 'fet_emos' ? 'emos' : family === 'fet_dmos' ? 'dmos' : 'jfet';
    }
    const hasP = /P\s*沟道|PMOS/i.test(cleanTier1);
    const hasN = /N\s*沟道|NMOS/i.test(cleanTier1);
    fetChannel = hasP && !hasN ? 'P' : 'N';
  }

  // Differentiator vs Integrator
  const isDifferentiator =
    family === 'opamp_int_diff' &&
    /微分|尖顶波|尖脉冲/.test(cleanTier1) &&
    !/积分运算电路|方波.*三角波|三角波/.test(cleanTier0);

  // Active Filter type
  let filterType: 'lpf' | 'hpf' | 'bpf' | 'bef' | undefined;
  if (family === 'opamp_filter') {
    if (/带阻|陷波|50\s*Hz.*干扰|电网.*干扰/.test(cleanTier1)) filterType = 'bef';
    else if (/带通|10\s*[~～-]\s*12\s*kHz/.test(cleanTier1)) filterType = 'bpf';
    else if (/高通|抑制.*低[于频]/.test(cleanTier1)) filterType = 'hpf';
    else filterType = 'lpf';
  }

  const isWindowComp = family === 'opamp_comp_single' && /窗口/.test(cleanTier1);
  const isCrystal = family === 'osc_lc' && /石英|晶体|压电|f_?\{?s\}?|f_?\{?p\}?/i.test(cleanTier1);
  const isOtl = family === 'power_otl';

  return {
    vcc: count(vccVal),
    beta: count(betaM?.val),
    rc: count(rcM ? parseOhmToK(rcM.val, rcM.unit) : undefined),
    rb: count(rbM ? parseOhmToK(rbM.val, rbM.unit) : undefined),
    re: count(reM ? parseOhmToK(reM.val, reM.unit) : undefined),
    rl: count(rlM ? parseOhmToK(rlM.val, rlM.unit) : undefined),
    gm: count(gmM ? (gmM.unit === 'S' ? gmM.val * 1000 : gmM.val) : undefined),
    rbe: count(rbeM ? parseOhmToK(rbeM.val, rbeM.unit) : undefined),
    icq: count(icqM ? (icqM.unit.toLowerCase().includes('m') ? icqM.val : icqM.val / 1000) : undefined),
    uceq: count(uceqM ? Math.abs(uceqM.val) : undefined),
    au: count(auVal),
    ri: count(riM ? parseOhmToK(riM.val, riM.unit) : undefined),
    ro: count(roM ? parseOhmToK(roM.val, roM.unit) : undefined),
    uz: count(uzM?.val),
    utPlus: count(utPlusM?.val),
    utMinus: count(utMinusM?.val),
    f0Hz: count(f0Hz),
    ugsOff: count(ugsOffM?.val),
    ugsTh: count(ugsThM?.val),
    idss: count(idssM?.val),
    r1: count(r1M ? parseOhmToK(r1M.val, r1M.unit) : undefined),
    rf: count(rfM ? parseOhmToK(rfM.val, rfM.unit) : undefined),
    etaPct: count(etaM?.val),
    pom: count(pomM?.val),
    isGe,
    isPnp,
    inverting,
    fetDeviceType,
    fetChannel,
    isOtl,
    isDifferentiator,
    filterType,
    isWindowComp,
    isCrystal,
    parsedCount,
  };
}

/* -------------------------------------------------------------------------- */
/* 3-Tier Family Classifier                                                   */
/* -------------------------------------------------------------------------- */

function countHits(text: string, re: RegExp): number {
  const m = text.match(new RegExp(re.source, re.flags.includes('g') ? re.flags : `${re.flags}g`));
  return m ? m.length : 0;
}

function classifyFamily(q: VisualQuestionInput): {
  family: VisualCircuitFamily;
  label: string;
  tier0: string;
  tier1: string;
  answerClean: string;
} {
  const ch = q.chapterId;
  const stemNoOpts = stripStemDistractors(q.stemMarkdown);
  const copt = extractCorrectOptionText(q);
  const kw = q.searchKeyword ?? '';
  const syllabus = extractSyllabusBlock(q.answerMarkdown);
  const answerClean = stripAnswerDistractors(q.answerMarkdown);

  // Tier 0: Correct option text + searchKeyword (highest precision)
  const tier0 = `${copt}\n${kw}`;
  // Tier 1: Stem (without distractor options) + Tier 0
  const tier1 = `${stemNoOpts}\n${tier0}`;

  const ret = (family: VisualCircuitFamily, label: string) => ({
    family,
    label,
    tier0,
    tier1,
    answerClean,
  });

  if (ch === 'ch1') {
    if (/稳压管|齐纳|低压稳压|稳压电路|U_?\{?Z\}?/i.test(tier1)) {
      return ret('diode_zener', '稳压管反向击穿特性');
    }
    if (/整流电路|桥式整流|半波整流|全波整流|倍压整流|整流桥/.test(tier1)) {
      return ret('diode_rectifier', '二极管整流电路');
    }
    if (/限幅|钳位|优先导通|双向限幅|削顶|判断.*导通|是否导通|求.*输出电压|画出.*波形/.test(tier1)) {
      return ret('diode_limiter', '二极管限幅与钳位');
    }
    // Check Tier 2 only for explicit primary topic (avoid incidental rectifier mentions in LED / capacitance questions)
    if (/稳压管|齐纳/.test(syllabus) && !/发光二极管|LED|结电容|单向导电|反向饱和/.test(tier1)) {
      return ret('diode_zener', '稳压管反向击穿特性');
    }
    if (/限幅|钳位|优先导通/.test(syllabus) && !/发光二极管|LED|结电容|单向导电|反向饱和/.test(tier1)) {
      return ret('diode_limiter', '二极管限幅与钳位');
    }
    return ret('diode_pn', 'PN 结与二极管伏安特性');
  }

  if (ch === 'ch2') {
    // Tier 0 (correct option + searchKeyword) resolves comparison questions like AE-P04-Q07
    const t0Cb = /共基|基极接地/.test(tier0);
    const t0Cc = /共集|射极跟随|射随|发射极输出/.test(tier0);
    const t0Ce = /共射/.test(tier0);

    if (t0Cb && !t0Cc && !t0Ce) return ret('bjt_cb', 'BJT 共基极放大电路');
    if (t0Cc && !t0Cb && !t0Ce) return ret('bjt_cc', 'BJT 共集射极跟随器');

    // Stem-level topology check (only when unambiguous)
    const sCb = /共基|基极接地/.test(stemNoOpts);
    const sCc = /共集|射极跟随|射随|发射极输出/.test(stemNoOpts);
    const sCe = /共射/.test(stemNoOpts);

    if (sCb && !sCc && !sCe) return ret('bjt_cb', 'BJT 共基极放大电路');
    if (sCc && !sCb && !sCe) return ret('bjt_cc', 'BJT 共集射极跟随器');

    if (/饱和失真|截止失真|双向失真|最大不失真|图解法|直流负载线|交流负载线|饱和区|截止区|工作状态|三区|Q\s*点|静态工作点/.test(tier1)) {
      return ret('bjt_distortion', 'BJT 静态工作点与负载线');
    }
    if (t0Cb) return ret('bjt_cb', 'BJT 共基极放大电路');
    if (t0Cc) return ret('bjt_cc', 'BJT 共集射极跟随器');
    return ret('bjt_ce', 'BJT 共射极放大与微变等效');
  }

  if (ch === 'ch3') {
    // Configuration: Common-Drain (source follower) only if explicitly CD in Tier 0, or in stem without CS
    const t0Cd = /共漏|源极跟随|源随/.test(tier0);
    const sCd = /共漏|源极跟随|源随/.test(stemNoOpts);
    const sCs = /共源/.test(stemNoOpts);
    if (t0Cd || (sCd && !sCs)) {
      return ret('fet_cd', '场效应管共漏源极跟随器');
    }

    // Device type priority on Tier 0 first (handles comparison MCQs like AE-P01-Q02)
    const t0Dmos = /耗尽型|DMOS|D-MOS/i.test(tier0);
    const t0Emos = /增强型|EMOS|E-MOS|开启电压|U_?\{?GS\(th\)\}?/i.test(tier0);
    const t0Jfet = /结型|JFET|夹断电压|U_?\{?GS\(off\)\}?/i.test(tier0);

    if (t0Dmos && !t0Emos) return ret('fet_dmos', '耗尽型 MOSFET 放大电路');
    if (t0Emos && !t0Dmos) return ret('fet_emos', '增强型 MOSFET 放大电路');
    if (t0Jfet && !t0Dmos && !t0Emos) return ret('fet_jfet', '结型场效应管 JFET 放大电路');

    // Stem-level device type check
    const sDmos = /耗尽型|DMOS|D-MOS/i.test(stemNoOpts);
    const sEmos = /增强型|EMOS|E-MOS|开启电压|U_?\{?GS\(th\)\}?/i.test(stemNoOpts);
    const sJfet = /结型|JFET|夹断电压|U_?\{?GS\(off\)\}?/i.test(stemNoOpts);

    if (sDmos && !sEmos) return ret('fet_dmos', '耗尽型 MOSFET 放大电路');
    if (sEmos && !sDmos) return ret('fet_emos', '增强型 MOSFET 放大电路');
    if (sJfet) return ret('fet_jfet', '结型场效应管 JFET 放大电路');

    // Tier 2 fallback (syllabus + clean answer)
    if (/耗尽型|DMOS/i.test(syllabus)) return ret('fet_dmos', '耗尽型 MOSFET 放大电路');
    if (/增强型|EMOS|U_?\{?GS\(th\)\}?/i.test(syllabus)) return ret('fet_emos', '增强型 MOSFET 放大电路');
    return ret('fet_jfet', '结型场效应管 JFET 放大电路');
  }

  if (ch === 'ch4') {
    const hasDiffInTier1 = /差分|差动|共模|K_?\{?CMR\}?|零点漂移|温漂|调零|双端输入|单端输出|长尾/i.test(tier1);
    const hasCsInTier0 = /镜像电流源|微电流源|比例电流源|多路电流源|电流源|有源负载|电流放大器/.test(tier0);
    const hasCsInStem = /镜像电流源|微电流源|比例电流源|多路电流源|电流源|有源负载/.test(stemNoOpts);

    if ((hasCsInTier0 || hasCsInStem) && !hasDiffInTier1) {
      return ret('ch4_current_source', '集成电流源与有源负载');
    }
    if (hasDiffInTier1 || /差分|差动|共模|K_?\{?CMR\}?/i.test(syllabus)) {
      return ret('diff_amp', '差分放大电路与共模抑制');
    }
    if (/电流源|有源负载/.test(syllabus)) {
      return ret('ch4_current_source', '集成电流源与有源负载');
    }
    return ret('opamp_ideal', '集成运放内部结构与理想化条件');
  }

  if (ch === 'ch5') {
    // 1. Positive feedback / self-oscillation checked FIRST on Tier 0 and targeted stem
    const posRe = /(?:(?<!正|正、)正反馈|自激|相位裕度|消振|相位补偿)/;
    if (posRe.test(tier0)) {
      return ret('fb_pos', '正反馈与自激振荡判据');
    }

    // 2. Pure DC feedback checked SECOND on Tier 0 (e.g. AE-FB-P27-Q06 "仅引入直流电压串联负反馈，无交流级间反馈")
    const pureDcRe = /仅引入直流|纯直流负反馈|只直不交|无交流(?:级间)?反馈|存在于直流通路|在直流通路中的负反馈|直流负反馈.*交流负反馈/;
    if (pureDcRe.test(tier0)) {
      return ret('fb_dc', '直流负反馈与静态工作点稳定');
    }

    // Helper: pick topology from a text tier using frequency + order
    const pickAcTopology = (src: string): { family: VisualCircuitFamily; label: string } | null => {
      const candidates: Array<{ family: VisualCircuitFamily; label: string; re: RegExp }> = [
        { family: 'fb_vs', label: '电压串联负反馈', re: /电压串联/g },
        { family: 'fb_vp', label: '电压并联负反馈', re: /电压并联/g },
        { family: 'fb_cs', label: '电流串联负反馈', re: /电流串联/g },
        { family: 'fb_cp', label: '电流并联负反馈', re: /电流并联/g },
      ];
      let best: { family: VisualCircuitFamily; label: string; score: number; firstIdx: number } | null = null;
      for (const c of candidates) {
        const hits = countHits(src, c.re);
        if (hits > 0) {
          const idx = src.search(c.re);
          if (!best || hits > best.score || (hits === best.score && idx < best.firstIdx)) {
            best = { family: c.family, label: c.label, score: hits, firstIdx: idx };
          }
        }
      }
      return best ? { family: best.family, label: best.label } : null;
    };

    // 3. Tier 0 AC topology match
    const t0Topo = pickAcTopology(tier0);
    if (t0Topo) return ret(t0Topo.family, t0Topo.label);

    // If Tier 0 explicitly focuses on DC feedback without an AC topology
    if (/直流(?:负)?反馈/.test(tier0)) {
      return ret('fb_dc', '直流负反馈与静态工作点稳定');
    }

    // 4. Stem-level checks (including stem figure alt text)
    if (posRe.test(stemNoOpts) && !/正负反馈|正、负反馈/.test(stemNoOpts)) {
      return ret('fb_pos', '正反馈与自激振荡判据');
    }
    if (pureDcRe.test(stemNoOpts)) {
      return ret('fb_dc', '直流负反馈与静态工作点稳定');
    }
    const stemTopo = pickAcTopology(stemNoOpts);
    if (stemTopo) return ret(stemTopo.family, stemTopo.label);

    // 5. Tier 2 (syllabus block first, then stripped answer)
    if (posRe.test(syllabus) && !/正负反馈|正、负反馈/.test(syllabus)) {
      return ret('fb_pos', '正反馈与自激振荡判据');
    }
    if (pureDcRe.test(syllabus)) {
      return ret('fb_dc', '直流负反馈与静态工作点稳定');
    }
    const sylTopo = pickAcTopology(syllabus);
    if (sylTopo) return ret(sylTopo.family, sylTopo.label);

    const ansTopo = pickAcTopology(answerClean);
    if (ansTopo) return ret(ansTopo.family, ansTopo.label);

    if (posRe.test(answerClean) && !/正负反馈|正、负反馈/.test(answerClean)) {
      return ret('fb_pos', '正反馈与自激振荡判据');
    }
    return ret('fb_dc', '直流负反馈与综合反馈分析');
  }

  if (ch === 'ch6') {
    // 1. Active filters first (LPF/HPF/BPF/BEF)
    if (/滤波|低通|高通|带通|带阻|陷波|VCVS/i.test(tier1)) {
      return ret('opamp_filter', '有源滤波电路幅频响应');
    }
    // 2. Hysteresis comparator on Tier 0 / Stem
    if (/滞回|回差|施密特|迟滞|U_?\{?T\+\}?/i.test(tier1)) {
      return ret('opamp_comp_hyst', '滞回电压比较器');
    }
    // 3. Single-threshold or window comparator (NEVER match bare "过零"!)
    if (/比较器|单限|单门限|过零比较|窗口比较/.test(tier1)) {
      return ret('opamp_comp_single', '单门限与窗口电压比较器');
    }
    // 4. Integrator & differentiator on Tier 0 / Stem
    if (/积分|微分|尖顶波/.test(tier1)) {
      return ret('opamp_int_diff', '积分与微分运算电路');
    }
    // 5. Linear operations (proportional, adder, subtractor, follower) on Tier 0 / Stem
    if (/比例|加法|求和|减法|差动|跟随|仪用/.test(tier1)) {
      return ret('opamp_linear', '集成运放线性运算电路');
    }
    // Tier 2 fallback (syllabus only, no distractors)
    if (/滤波/.test(syllabus)) return ret('opamp_filter', '有源滤波电路幅频响应');
    if (/滞回|回差/.test(syllabus)) return ret('opamp_comp_hyst', '滞回电压比较器');
    if (/比较器/.test(syllabus)) return ret('opamp_comp_single', '单门限与窗口电压比较器');
    if (/积分|微分/.test(syllabus)) return ret('opamp_int_diff', '积分与微分运算电路');
    return ret('opamp_linear', '集成运放线性运算电路');
  }

  if (ch === 'ch7') {
    const hasNonSineTier1 = /方波|三角波|锯齿波|非正弦|矩形波|占空比|脉宽调制|PWM/.test(tier1);
    const hasSineTier1 = /正弦波振荡|正弦振荡/.test(tier1);
    if (hasNonSineTier1 && !hasSineTier1) {
      return ret('osc_nonsine', '非正弦波发生电路');
    }
    if (/LC|三点式|三端式|电感三点|电容三点|哈特莱|考毕兹|石英|晶体|变压器反馈/i.test(tier1)) {
      return ret('osc_lc', 'LC 与石英晶体正弦振荡');
    }
    if (hasNonSineTier1) {
      return ret('osc_nonsine', '非正弦波发生电路');
    }
    return ret('osc_wien', 'RC 桥式正弦波振荡电路');
  }

  if (ch === 'ch8') {
    if (/OTL|单电源.*功放|单电源供电|LM1877/i.test(tier1)) {
      return ret('power_otl', '单电源 OTL 互补对称功放');
    }
    return ret('power_ocl', '双电源 OCL 互补对称功放');
  }

  return ret('psu_cascade', '整流滤波与串联稳压电源');
}

/* -------------------------------------------------------------------------- */
/* Builders for Feedback Impact, Signal Flow, Equiv Model, Curves & Chips     */
/* -------------------------------------------------------------------------- */

function buildFeedbackImpact(family: VisualCircuitFamily): FeedbackImpactSpec | undefined {
  if (!family.startsWith('fb_')) return undefined;

  if (family === 'fb_vs') {
    return {
      topologyName: '电压串联负反馈',
      isPositive: false,
      isDcOnly: false,
      sampling: '电压取样',
      mixing: '串联比较',
      quadrant: 0,
      metrics: [
        { name: '电压增益 |Auf|', direction: 'down', factor: '÷ (1 + AF)', barPct: 32 },
        { name: '输入电阻 Rif', direction: 'up', factor: '× (1 + AF)', barPct: 92 },
        { name: '输出电阻 Rof', direction: 'down', factor: '÷ (1 + AF)', barPct: 20 },
        { name: '通频带 fbw', direction: 'up', factor: '× (1 + AF)', barPct: 86 },
        { name: '增益稳定性', direction: 'up', factor: '提升 (1 + AF) 倍', barPct: 90 },
        { name: '非线性失真', direction: 'down', factor: '÷ (1 + AF)', barPct: 22 },
      ],
    };
  }
  if (family === 'fb_vp') {
    return {
      topologyName: '电压并联负反馈',
      isPositive: false,
      isDcOnly: false,
      sampling: '电压取样',
      mixing: '并联比较',
      quadrant: 1,
      metrics: [
        { name: '互阻增益 |Arf|', direction: 'down', factor: '÷ (1 + AF)', barPct: 32 },
        { name: '输入电阻 Rif', direction: 'down', factor: '÷ (1 + AF)', barPct: 22 },
        { name: '输出电阻 Rof', direction: 'down', factor: '÷ (1 + AF)', barPct: 20 },
        { name: '通频带 fbw', direction: 'up', factor: '× (1 + AF)', barPct: 86 },
        { name: '增益稳定性', direction: 'up', factor: '提升 (1 + AF) 倍', barPct: 90 },
        { name: '非线性失真', direction: 'down', factor: '÷ (1 + AF)', barPct: 22 },
      ],
    };
  }
  if (family === 'fb_cs') {
    return {
      topologyName: '电流串联负反馈',
      isPositive: false,
      isDcOnly: false,
      sampling: '电流取样',
      mixing: '串联比较',
      quadrant: 2,
      metrics: [
        { name: '互导增益 |Agf|', direction: 'down', factor: '÷ (1 + AF)', barPct: 32 },
        { name: '输入电阻 Rif', direction: 'up', factor: '× (1 + AF)', barPct: 92 },
        { name: '输出电阻 Rof', direction: 'up', factor: '× (1 + AF)', barPct: 90 },
        { name: '通频带 fbw', direction: 'up', factor: '× (1 + AF)', barPct: 86 },
        { name: '输出恒流能力', direction: 'up', factor: '稳定 io', barPct: 92 },
        { name: '非线性失真', direction: 'down', factor: '÷ (1 + AF)', barPct: 22 },
      ],
    };
  }
  if (family === 'fb_cp') {
    return {
      topologyName: '电流并联负反馈',
      isPositive: false,
      isDcOnly: false,
      sampling: '电流取样',
      mixing: '并联比较',
      quadrant: 3,
      metrics: [
        { name: '电流增益 |Aif|', direction: 'down', factor: '÷ (1 + AF)', barPct: 32 },
        { name: '输入电阻 Rif', direction: 'down', factor: '÷ (1 + AF)', barPct: 22 },
        { name: '输出电阻 Rof', direction: 'up', factor: '× (1 + AF)', barPct: 90 },
        { name: '通频带 fbw', direction: 'up', factor: '× (1 + AF)', barPct: 86 },
        { name: '输出恒流能力', direction: 'up', factor: '稳定 io', barPct: 92 },
        { name: '非线性失真', direction: 'down', factor: '÷ (1 + AF)', barPct: 22 },
      ],
    };
  }
  if (family === 'fb_pos') {
    return {
      topologyName: '正反馈与自激振荡风险',
      isPositive: true,
      isDcOnly: false,
      sampling: '电压取样',
      mixing: '串联比较',
      quadrant: -1,
      metrics: [
        { name: '环路净输入 Xi', direction: 'up', factor: '叠加增强', barPct: 96 },
        { name: '闭环增益 |Af|', direction: 'up', factor: '1 / (1 - AF)', barPct: 94 },
        { name: '线性工作区', direction: 'down', factor: '易饱和或自激', barPct: 16 },
        { name: '相位裕度 φm', direction: 'down', factor: '趋近 0°', barPct: 14 },
        { name: '幅值条件 |AF|', direction: 'up', factor: '≥ 1 起振', barPct: 88 },
        { name: '消振措施', direction: 'neutral', factor: '主极点滞后补偿', barPct: 60 },
      ],
    };
  }
  // fb_dc: pure DC negative feedback — no AC quadrant highlighted, AC impedances unchanged
  return {
    topologyName: '纯直流负反馈 · 稳定静态工作点',
    isPositive: false,
    isDcOnly: true,
    sampling: '无交流取样',
    mixing: '无交流比较',
    quadrant: -1,
    metrics: [
      { name: '静态点 Q 稳定度', direction: 'up', factor: '抑制温漂', barPct: 92 },
      { name: '集电极电流漂移', direction: 'down', factor: '受直流负反馈压低', barPct: 22 },
      { name: '交流输入电阻 Ri', direction: 'neutral', factor: '旁路后保持不变', barPct: 55 },
      { name: '交流输出电阻 Ro', direction: 'neutral', factor: '旁路后保持不变', barPct: 55 },
      { name: '中频交流增益 |Au|', direction: 'neutral', factor: '交流通路不受影响', barPct: 55 },
      { name: '直流偏置稳定性', direction: 'up', factor: '对抗 β 与温度变化', barPct: 90 },
    ],
  };
}

function fmtOhmK(kohm: number): string {
  if (kohm >= 1000) return `${+(kohm / 1000).toFixed(2)} MΩ`;
  if (kohm >= 1) return `${+kohm.toFixed(2)} kΩ`;
  return `${Math.round(kohm * 1000)} Ω`;
}

function fmtFreq(hz: number): string {
  if (hz >= 1e6) return `${+(hz / 1e6).toFixed(2)} MHz`;
  if (hz >= 1e3) return `${+(hz / 1e3).toFixed(2)} kHz`;
  return `${+hz.toFixed(1)} Hz`;
}

function buildSignalFlow(family: VisualCircuitFamily, params: ExtractedCircuitParams): SignalFlowSpec {
  switch (family) {
    case 'diode_zener':
      return {
        title: '稳压管限流与稳压路径',
        nodes: [
          { label: '输入电源 UI', sub: params.vcc ? `${params.vcc} V` : '波动直流', polarity: '+', role: 'input' },
          { label: '限流电阻 R', sub: '承担压差变化', role: 'stage' },
          { label: '稳压管 DZ', sub: params.uz ? `反偏击穿 ${params.uz} V` : '反向击穿区', role: 'stage' },
          { label: '负载输出 UO', sub: params.uz ? `钳位 ${params.uz} V` : '稳定直流', polarity: '+', role: 'output' },
        ],
      };
    case 'diode_limiter':
    case 'diode_rectifier':
    case 'diode_pn':
      return {
        title: '二极管导通状态与输出路径',
        nodes: [
          { label: '输入信号 ui', sub: '正负交替激励', polarity: '+', role: 'input' },
          { label: '断开判压', sub: params.isGe ? '锗管门限 0.2 V' : '硅管门限 0.7 V', role: 'stage' },
          { label: '分段等效', sub: '导通恒压 / 截止开路', role: 'stage' },
          { label: '输出波形 uo', sub: family === 'diode_rectifier' ? '单向脉动输出' : '钳位限幅输出', polarity: '+', role: 'output' },
        ],
      };
    case 'bjt_cc':
      return {
        title: '共集电极射极跟随信号流',
        nodes: [
          { label: '基极输入 ui', sub: params.ri ? `Ri ≈ ${fmtOhmK(params.ri)}` : '高输入电阻', polarity: '+', role: 'input' },
          { label: 'BJT 共集级', sub: params.beta ? `β = ${params.beta}` : '集电极交流接地', phase: '0° 同相', role: 'stage' },
          { label: '射极输出 uo', sub: params.ro ? `Ro ≈ ${fmtOhmK(params.ro)}` : '低输出电阻', polarity: '+', role: 'output' },
        ],
        feedbackLoop: {
          label: '发射极全量电压串联负反馈',
          kind: 'negative',
          sampling: '射极电压',
          mixing: 'b-e 串联',
        },
      };
    case 'bjt_cb':
      return {
        title: '共基极宽带同相放大流',
        nodes: [
          { label: '射极输入 ui', sub: params.ri ? `Ri ≈ ${fmtOhmK(params.ri)}` : '低输入电阻', polarity: '+', role: 'input' },
          { label: 'BJT 共基级', sub: '基极交流接地', phase: '0° 同相', role: 'stage' },
          { label: '集电极输出 uo', sub: params.ro ? `Ro ≈ ${fmtOhmK(params.ro)}` : '高电压增益', polarity: '+', role: 'output' },
        ],
      };
    case 'bjt_ce':
    case 'bjt_distortion':
      return {
        title: params.isPnp ? 'PNP 共射极反相放大信号流' : 'NPN 共射极反相放大信号流',
        nodes: [
          { label: '基极输入 ub', sub: params.rbe ? `rbe = ${fmtOhmK(params.rbe)}` : '输入微变信号', polarity: '+', role: 'input' },
          { label: '受控源 βib', sub: params.beta ? `β = ${params.beta}` : '电流放大', phase: '180° 反相', role: 'stage' },
          { label: '集电极负载 R\'L', sub: params.rc ? `Rc = ${fmtOhmK(params.rc)}` : 'Rc || RL', role: 'stage' },
          { label: '输出电压 uo', sub: params.au ? `Au ≈ ${params.au}` : '与输入反相', polarity: '-', role: 'output' },
        ],
      };
    case 'fet_cd':
      return {
        title: '场效应管共漏源极跟随信号流',
        nodes: [
          { label: '栅极输入 ui', sub: params.ri ? `Ri = ${fmtOhmK(params.ri)}` : '栅源交流开路', polarity: '+', role: 'input' },
          { label: 'FET 共漏级', sub: params.gm ? `gm = ${params.gm} mS` : '漏极交流接地', phase: '0° 同相', role: 'stage' },
          { label: '源极输出 uo', sub: params.ro ? `Ro = ${fmtOhmK(params.ro)}` : '0 < Au < 1', polarity: '+', role: 'output' },
        ],
        feedbackLoop: {
          label: '源极电压串联负反馈',
          kind: 'negative',
          sampling: '源极电压',
          mixing: 'g-s 串联',
        },
      };
    case 'fet_emos':
    case 'fet_dmos':
    case 'fet_jfet':
      return {
        title: '场效应管共源极反相放大信号流',
        nodes: [
          { label: '栅极输入 ugs', sub: '超高输入阻抗', polarity: '+', role: 'input' },
          { label: '受控源 gm·ugs', sub: params.gm ? `gm = ${params.gm} mS` : '压控电流源', phase: '180° 反相', role: 'stage' },
          { label: '漏极负载 R\'L', sub: 'Rd || RL', role: 'stage' },
          { label: '漏极输出 uo', sub: params.au ? `Au ≈ ${params.au}` : '反相电压放大', polarity: '-', role: 'output' },
        ],
      };
    case 'ch4_current_source':
      return {
        title: '集成镜像电流源与有源负载电流流向',
        nodes: [
          { label: '基准支路 IR', sub: '由 VCC 与 R 设定', polarity: '+', role: 'input' },
          { label: '匹配管 T1 / T2', sub: '共享 UBE 镜像复制', phase: '电流匹配', role: 'stage' },
          { label: '恒流输出 IC2', sub: '高交流内阻 rce', polarity: '+', role: 'output' },
        ],
      };
    case 'diff_amp':
      return {
        title: '差分放大对称半电路信号流',
        nodes: [
          { label: '差模输入 uId', sub: '+½uId / -½uId', polarity: '+', role: 'input' },
          { label: '左/右对称管', sub: '共射/共源反相', phase: '180° 反相', role: 'stage' },
          { label: '尾恒流源节点', sub: '差模虚地 / 共模高阻', phase: '虚地', role: 'stage' },
          { label: '差模输出 uOd', sub: params.au ? `Aud = ${params.au}` : '强抑共模温漂', polarity: '-', role: 'output' },
        ],
      };
    case 'opamp_ideal':
      return {
        title: '集成运放四级内部信号架构',
        nodes: [
          { label: '输入级', sub: '差分高阻抑温漂', polarity: '+', role: 'input' },
          { label: '中间级', sub: '有源负载高增益', phase: '主电压放大', role: 'stage' },
          { label: '输出级', sub: '互补射随低内阻', phase: '强带载驱动', role: 'stage' },
          { label: '偏置电路', sub: '恒流源稳定静态', polarity: '+', role: 'output' },
        ],
      };
    case 'opamp_filter':
      return {
        title: '二阶有源滤波频率选择与稳幅流',
        nodes: [
          { label: '输入信号 ui', sub: '含多频段成分', polarity: '+', role: 'input' },
          { label: 'RC 选频网络', sub: 'f0 = 1/(2πRC)', phase: '衰减阻带', role: 'stage' },
          { label: '同相比例级', sub: 'Auf < 3 稳定不自激', phase: '0° 同相', role: 'stage' },
          { label: '滤波输出 uo', sub: '低输出阻抗驱动', polarity: '+', role: 'output' },
        ],
        feedbackLoop: {
          label: '负反馈定通带增益与 Q 值',
          kind: 'negative',
          sampling: '输出电压',
          mixing: '串联分压',
        },
      };
    case 'opamp_linear':
    case 'opamp_int_diff':
      return {
        title: '理想运放虚短虚断信号流',
        nodes: [
          { label: '输入网络', sub: params.r1 ? `R1 = ${fmtOhmK(params.r1)}` : '电压/电流激励', polarity: '+', role: 'input' },
          { label: '运放输入端', sub: 'u+ = u-, i± = 0', phase: params.inverting ? '虚地' : '同相跟随', role: 'stage' },
          {
            label: '反馈运算网络',
            sub:
              family === 'opamp_int_diff'
                ? params.isDifferentiator
                  ? '输入电容微分'
                  : '反馈电容积分'
                : params.rf
                  ? `Rf = ${fmtOhmK(params.rf)}`
                  : '电阻比定增益',
            role: 'stage',
          },
          { label: '输出 uo', sub: params.inverting ? '反相线性输出' : '同相线性输出', polarity: params.inverting ? '-' : '+', role: 'output' },
        ],
        feedbackLoop: {
          label: '深度负反馈锁在线性区',
          kind: 'negative',
          sampling: '输出电压',
          mixing: '反相端比较',
        },
      };
    case 'opamp_comp_hyst':
    case 'opamp_comp_single':
      return {
        title: family === 'opamp_comp_hyst' ? '滞回比较器正反馈翻转流' : '开环比较器门限判决流',
        nodes: [
          { label: '输入信号 ui', sub: '与门限对比', polarity: '+', role: 'input' },
          {
            label: '阈值比较节点',
            sub: family === 'opamp_comp_hyst' ? '双门限 UT+ / UT-' : params.isWindowComp ? '窗口双门限' : '单门限 UT',
            role: 'stage',
          },
          { label: '非线性饱和输出', sub: params.uz ? `±${params.uz} V 跳变` : '±UOM / ±UZ', polarity: params.inverting ? '-' : '+', role: 'output' },
        ],
        feedbackLoop:
          family === 'opamp_comp_hyst'
            ? {
                label: '同相端正反馈加速跳变与抗干扰',
                kind: 'positive',
                sampling: '输出钳位电压',
                mixing: '同相端分压',
              }
            : undefined,
      };
    case 'fb_vs':
    case 'fb_vp':
    case 'fb_cs':
    case 'fb_cp':
    case 'fb_pos':
    case 'fb_dc': {
      const fb = buildFeedbackImpact(family)!;
      return {
        title: `瞬时极性追踪与${fb.topologyName}`,
        nodes: [
          { label: '输入激励 Xi', sub: fb.mixing, polarity: '+', role: 'input' },
          { label: '净输入 Xid', sub: fb.isPositive ? 'Xi + Xf 增强' : fb.isDcOnly ? '仅调节直流偏置' : 'Xi - Xf 削弱', polarity: '+', role: 'stage' },
          { label: '基本放大 A', sub: '逐级追踪极性', phase: fb.isPositive ? '同相叠加' : fb.isDcOnly ? '稳静态 Q 点' : '环路负相', role: 'stage' },
          { label: '输出量 Xo', sub: fb.sampling, polarity: '+', role: 'output' },
        ],
        feedbackLoop: {
          label: fb.topologyName,
          kind: fb.isPositive ? 'positive' : fb.isDcOnly ? 'dc' : 'negative',
          sampling: fb.sampling,
          mixing: fb.mixing,
        },
      };
    }
    case 'osc_wien':
    case 'osc_lc':
      return {
        title: family === 'osc_wien' ? 'RC 桥式正弦波自激起振环路' : params.isCrystal ? '石英晶体高 Q 选频振荡环路' : 'LC 三点式正弦波振荡环路',
        nodes: [
          {
            label: '选频网络 F(jω)',
            sub: family === 'osc_wien' ? 'f0处 φF=0°, |F|=1/3' : params.isCrystal ? 'fs < f < fp 呈感性' : '谐振选频 f0',
            polarity: '+',
            role: 'input',
          },
          { label: '放大环节 A', sub: family === 'osc_wien' ? 'Au > 3 起振' : '|AF| > 1 满足射同基反', phase: '0° 整数倍', role: 'stage' },
          { label: '稳幅与正弦输出', sub: params.f0Hz ? `f0 ≈ ${fmtFreq(params.f0Hz)}` : '等幅正弦波', polarity: '+', role: 'output' },
        ],
        feedbackLoop: {
          label: '仅在 f0 处满足相位平衡的正反馈',
          kind: 'positive',
          sampling: '输出电压',
          mixing: '同相正反馈',
        },
      };
    case 'osc_nonsine':
      return {
        title: '滞回比较器与 RC 充放电自激循环',
        nodes: [
          { label: '滞回比较器', sub: '输出 ±UZ 方波', polarity: '+', role: 'input' },
          { label: 'RC 积分 / 充放电', sub: 'uC 指数或线性变化', role: 'stage' },
          { label: '触及门限翻转', sub: 'uC 达 UT+ / UT-', role: 'output' },
        ],
        feedbackLoop: {
          label: '负反馈定时充放电与正反馈翻转',
          kind: 'negative',
          sampling: '方波驱动充放电',
          mixing: '门限自动翻转',
        },
      };
    case 'power_ocl':
    case 'power_otl':
      return {
        title: family === 'power_otl' ? '单电源 OTL 互补对称推挽功率流' : '双电源 OCL 互补对称推挽功率流',
        nodes: [
          { label: '输入推动级', sub: '二极管消交越失真', polarity: '+', role: 'input' },
          { label: 'NPN 上管导通', sub: family === 'power_otl' ? '正半周向输出电容充电' : '正半周向 RL 供电', polarity: '+', phase: '0° 射随', role: 'stage' },
          { label: 'PNP 下管导通', sub: family === 'power_otl' ? '负半周靠电容充当负源' : '负半周抽流合成', polarity: '-', phase: '0° 射随', role: 'stage' },
          { label: '负载功率 Po', sub: params.pom ? `Pom ≈ ${params.pom} W` : 'ηmax = 78.5%', polarity: '+', role: 'output' },
        ],
      };
    case 'psu_cascade':
      return {
        title: '直流稳压电源四级能量变换流',
        nodes: [
          { label: '降压变压器', sub: '220 V 变交流 u2', role: 'input' },
          { label: '桥式整流', sub: '0.9 U2 单向脉动', role: 'stage' },
          { label: '电容滤波', sub: '1.2 U2 削减纹波', role: 'stage' },
          { label: '串联负反馈稳压', sub: '稳定直流 UO', polarity: '+', role: 'output' },
        ],
        feedbackLoop: {
          label: '取样比较放大并调节管压降 UCE',
          kind: 'negative',
          sampling: '输出分压取样',
          mixing: '基准 UZ 比较',
        },
      };
  }
}

function buildEquivModel(family: VisualCircuitFamily, params: ExtractedCircuitParams): EquivModelSpec {
  const riValue = params.ri !== undefined ? fmtOhmK(params.ri) : undefined;
  const roValue = params.ro !== undefined ? fmtOhmK(params.ro) : undefined;
  const gainValue = params.au !== undefined ? `${params.au}` : undefined;

  if (family === 'bjt_cc') {
    return {
      kind: 'bjt_cc',
      title: '共集微变等效与端口看入阻抗',
      riFormula: 'Ri = Rb || [rbe + (1+β)R\'L]',
      roFormula: 'Ro = Re || [(rbe + R\'s) / (1+β)]',
      gainFormula: 'Au = (1+β)R\'L / [rbe + (1+β)R\'L] ≈ +1',
      keyNotes: ['发射极电阻折算到基极放大 (1+β) 倍', '基极电阻折算到射极缩小 (1+β) 倍', '求 Ro 时必须断开负载 RL'],
      riValue,
      roValue,
      gainValue,
    };
  }
  if (family === 'bjt_cb') {
    return {
      kind: 'bjt_cb',
      title: '共基极微变等效与高频宽带模型',
      riFormula: 'Ri = Re || [rbe / (1+β)]',
      roFormula: 'Ro ≈ Rc (RL 断开)',
      gainFormula: 'Au = +βR\'L / rbe',
      keyNotes: ['输入电阻极低，适合电流缓冲与高频放大', '集电极与发射极电压同相，增益为正', '无密勒电容倍增效应，上限频率高'],
      riValue,
      roValue,
      gainValue,
    };
  }
  if (family === 'bjt_ce' || family === 'bjt_distortion') {
    return {
      kind: 'bjt_ce',
      title: '共射极 H 参数微变等效电路',
      riFormula: 'Ri = Rb || rbe',
      roFormula: 'Ro ≈ Rc (RL 断开)',
      gainFormula: 'Au = -βR\'L / rbe',
      keyNotes: [
        '中频耦合电容与直流电源均交流短路接地',
        'rbe = rbb\' + (1+β)·26mV / IEQ',
        '求 Ro 时负载 RL 必须开路断除',
      ],
      riValue,
      roValue,
      gainValue,
    };
  }
  if (family === 'fet_cd') {
    return {
      kind: 'fet_cd',
      title: '共漏源极跟随器微变等效电路',
      riFormula: 'Ri = Rg1 || Rg2 (栅源交流开路)',
      roFormula: 'Ro = Rs || (1 / gm) (RL 断开)',
      gainFormula: 'Au = gmR\'L / (1 + gmR\'L) ≈ +1',
      keyNotes: ['栅源间交流开路 ig = 0，输入电阻极高', '1/gm (mS) 直接换算为 kΩ', '输出电阻不含外接负载 RL'],
      riValue,
      roValue,
      gainValue,
    };
  }
  if (family === 'fet_emos' || family === 'fet_dmos' || family === 'fet_jfet') {
    return {
      kind: 'fet_cs',
      title: '场效应管共源极微变等效电路',
      riFormula: 'Ri = Rg (或 Rg3 + Rg1||Rg2)',
      roFormula: 'Ro ≈ Rd (RL 断开)',
      gainFormula: 'Au = -gm(Rd || RL)',
      keyNotes: ['1 mS × 1 kΩ = 1 无量纲直接相乘', '跨导 gm 由静态点切线斜率决定', '栅极电流为零，输入阻抗取决于偏置电阻'],
      riValue,
      roValue,
      gainValue,
    };
  }
  if (family === 'ch4_current_source') {
    return {
      kind: 'ch4_current_mirror',
      title: '集成镜像与微电流源等效模型',
      riFormula: '基准支路 IR = (VCC - UBE) / R',
      roFormula: '输出交流内阻 Ro = rce (极高)',
      gainFormula: '镜像 IC2 ≈ IR · 微电流 IC2·Re2 = UT·ln(IR/IC2)',
      keyNotes: ['小直流压降同时提供极大交流等效电阻', '用作差分尾偏置可把共模抑制比大幅拉高', '用作中间级有源负载可显著提升单级增益'],
      riValue,
      roValue,
      gainValue,
    };
  }
  if (family === 'diff_amp') {
    return {
      kind: 'diff_half',
      title: '差分放大差模与共模半电路分解',
      riFormula: 'Rid = 2(Rb + rbe) 或 ∞ (MOS)',
      roFormula: '双出 Rod = 2Rc · 单出 Rod = Rc',
      gainFormula: '双出 |Aud| = 单管 |Au| · 单出减半',
      keyNotes: ['差模时尾恒流源节点呈交流虚地', '共模时尾电阻按 2Re 折算到每侧半电路', '共模抑制比 KCMR = |Aud / Auc|'],
      riValue,
      roValue,
      gainValue,
    };
  }
  if (family === 'fb_dc') {
    return {
      kind: 'feedback_block',
      title: '直流负反馈静态稳定与交流通路分离模型',
      riFormula: '纯直流反馈不改变交流输入电阻 Ri',
      roFormula: '纯直流反馈不改变交流输出电阻 Ro',
      gainFormula: '直流稳定 Q 点，交流按原微变通路求解',
      keyNotes: ['画直流通路令电容开路以判别直流反馈', '旁路电容短路交流反馈支路时仅剩直流反馈', '直流负反馈压低温度与 β 离散导致的静态漂移'],
      riValue,
      roValue,
      gainValue,
      isDcOnly: true,
    };
  }
  if (family === 'fb_pos') {
    return {
      kind: 'feedback_block',
      title: '正反馈闭环方框图与自激条件模型',
      riFormula: '净输入 Xid = Xi + Xf 同向叠加增强',
      roFormula: '环路易进入非线性饱和或持续自激',
      gainFormula: 'Af = A / (1 - AF)，临界条件 |AF| = 1',
      keyNotes: ['瞬时极性追踪若使净输入增大即为正反馈', '三级直接耦合放大器高频附加相移易过 180°', '采用滞后相位补偿可增大相位裕度并消振'],
      riValue,
      roValue,
      gainValue,
      isPositive: true,
    };
  }
  if (family.startsWith('fb_')) {
    const gainByTopo =
      family === 'fb_vs'
        ? 'Auf ≈ 1 / Fuu = 1 + Rf / R1'
        : family === 'fb_vp'
          ? 'Ruf ≈ 1 / Fiu，Ausf ≈ -Rf / Rs'
          : family === 'fb_cs'
            ? 'Guf ≈ 1 / Fui，Auf = ±Guf · R\'L'
            : 'Aif ≈ 1 / Fii，Ausf ≈ ±Aif · RL / Rs';
    return {
      kind: 'feedback_block',
      title: '负反馈闭环方框图与深度估算模型',
      riFormula: family === 'fb_vs' || family === 'fb_cs' ? 'Rif = (1 + AF)Ri' : 'Rif = Ri / (1 + AF)',
      roFormula: family === 'fb_vs' || family === 'fb_vp' ? 'Rof = Ro / (1 + AF)' : 'Rof = (1 + AF)Ro',
      gainFormula: gainByTopo,
      keyNotes: ['输出交流短路法区分电压取样与电流取样', '输入接点法区分串联比较与并联比较', '电压串联高入低出，电流并联低入高出'],
      riValue,
      roValue,
      gainValue,
    };
  }
  if (family.startsWith('diode_')) {
    return {
      kind: 'diode_piecewise',
      title: '二极管恒压降与微变等效模型',
      riFormula: '微变电阻 rd ≈ UT / ID = 26mV / ID',
      roFormula: '导通近似电压源 UD，截止开路',
      gainFormula: family === 'diode_zener' ? '反偏击穿 Uo = UZ' : '导通压降 Si: 0.7V · Ge: 0.2V',
      keyNotes: ['多管电路第一步全部断开，比较开路正向压差', '压差最大者优先导通，再回代复查其余管子'],
    };
  }
  if (family === 'power_otl') {
    return {
      kind: 'power_pushpull',
      title: 'OTL 单电源互补对称功率级能量平衡模型',
      riFormula: '单电源 +VCC 静态中点电位 VCC / 2',
      roFormula: '输出大电容耦合至低阻负载 RL',
      gainFormula: 'Pom = VCC² / (8RL) · ηmax = 78.5%',
      keyNotes: ['所有公式将 OCL 中的 VCC 替换为 VCC / 2', '单管最大管耗 PT1max ≈ 0.2 Pom', '选管耐压 U(BR)CEO > VCC，最大电流 ICM > VCC/(2RL)'],
    };
  }
  if (family === 'power_ocl') {
    return {
      kind: 'power_pushpull',
      title: 'OCL 双电源互补对称功率级能量平衡模型',
      riFormula: '双电源 ±VCC 乙类射随互补输入',
      roFormula: '射极推挽低输出阻直连负载 RL',
      gainFormula: 'Pom = (VCC - UCES)² / (2RL) · ηmax = 78.5%',
      keyNotes: ['电源功率 PV = 2·VCC·Uom / (πRL)', '单管最大功耗 PT1max ≈ 0.2 Pom (Uom ≈ 0.637 VCC)', '选管耐压 U(BR)CEO > 2VCC'],
    };
  }
  if (family === 'psu_cascade') {
    return {
      kind: 'psu_series',
      title: '串联负反馈直流稳压闭环模型',
      riFormula: '桥式电容滤波带载 UI ≈ 1.2 U2',
      roFormula: '深度电压串联负反馈大幅压低输出内阻',
      gainFormula: 'UO = (1 + R1/R2)·UZ (78xx / LM317 同理)',
      keyNotes: ['空载滤波电容电压升至 √2 U2 ≈ 1.414 U2', '滤波条件 RLC ≥ (3~5)·(T/2) = 30~50 ms', '调整管最大功耗承受高压差与大电流'],
    };
  }
  return {
    kind: 'opamp_virtual',
    title: family === 'opamp_filter' ? '二阶有源滤波与同相比例级模型' : '理想运放虚短虚断与比较器模型',
    riFormula: '虚断：i+ = i- = 0',
    roFormula: '深度电压负反馈下 Ro ≈ 0',
    gainFormula:
      family === 'opamp_comp_hyst'
        ? '令 u+ = u- 分别代入 ±UZ 求 UT+ 与 UT-'
        : family === 'opamp_comp_single'
          ? '开环饱和：令 u+ = u- 求翻转门限 UT'
          : family === 'opamp_filter'
            ? 'Auf = 1 + Rf/R1 < 3，Q = 1 / (3 - Auf)'
            : family === 'opamp_int_diff'
              ? params.isDifferentiator
                ? '反相微分 uo = -RC · dui/dt'
                : '反相积分 uo = -(1/RC) ∫ ui dt'
              : params.inverting
                ? '反相比例 Auf = -Rf / R1'
                : '同相比例 Auf = 1 + Rf / R1',
    keyNotes: ['仅当运放引入负反馈工作在线性区时成立虚短', '正反馈或开环比较器输出锁定于 ±UOM / ±UZ'],
    riValue,
    roValue,
    gainValue,
  };
}

function mapCurveAndWaveform(family: VisualCircuitFamily): { curveKind: CurvePanelKind; waveformKind: WaveformKind } {
  switch (family) {
    case 'diode_zener':
    case 'diode_pn':
    case 'diode_limiter':
      return { curveKind: 'diode_iv', waveformKind: 'diode_clip' };
    case 'diode_rectifier':
      return { curveKind: 'diode_iv', waveformKind: 'diode_rect' };
    case 'bjt_distortion':
      return { curveKind: 'bjt_loadline', waveformKind: 'clip_distortion' };
    case 'bjt_ce':
    case 'bjt_cc':
    case 'bjt_cb':
      return { curveKind: 'bjt_loadline', waveformKind: 'amp_phase' };
    case 'fet_cd':
    case 'fet_emos':
    case 'fet_dmos':
    case 'fet_jfet':
      return { curveKind: 'fet_transfer', waveformKind: 'amp_phase' };
    case 'diff_amp':
      return { curveKind: 'diff_cmrr', waveformKind: 'amp_phase' };
    case 'ch4_current_source':
    case 'opamp_ideal':
      return { curveKind: 'ch4_current_source', waveformKind: 'amp_phase' };
    case 'fb_vs':
    case 'fb_vp':
    case 'fb_cs':
    case 'fb_cp':
    case 'fb_pos':
    case 'fb_dc':
      return { curveKind: 'fb_impact', waveformKind: 'amp_phase' };
    case 'opamp_comp_hyst':
    case 'opamp_comp_single':
      return { curveKind: 'opamp_vtc', waveformKind: 'comp_switch' };
    case 'opamp_int_diff':
      return { curveKind: 'opamp_integrator_diff', waveformKind: 'opamp_int' };
    case 'opamp_filter':
      return { curveKind: 'opamp_filter_bode', waveformKind: 'amp_phase' };
    case 'opamp_linear':
      return { curveKind: 'opamp_vtc', waveformKind: 'amp_phase' };
    case 'osc_wien':
      return { curveKind: 'osc_wien_bode', waveformKind: 'amp_phase' };
    case 'osc_lc':
      return { curveKind: 'osc_lc_tank', waveformKind: 'amp_phase' };
    case 'osc_nonsine':
      return { curveKind: 'osc_nonsine_wave', waveformKind: 'osc_square_tri' };
    case 'power_ocl':
    case 'power_otl':
      return { curveKind: 'power_ocl_eff', waveformKind: 'class_b_crossover' };
    case 'psu_cascade':
      return { curveKind: 'psu_4stage', waveformKind: 'psu_ripple' };
  }
}

function buildMagnitudeBars(family: VisualCircuitFamily, p: ExtractedCircuitParams): MagnitudeBarItem[] {
  const bars: MagnitudeBarItem[] = [];

  if (p.ri !== undefined && p.ro !== undefined && p.ri > 0 && p.ro > 0) {
    const logRi = Math.log10(Math.max(0.01, p.ri * 1000));
    const logRo = Math.log10(Math.max(0.01, p.ro * 1000));
    const maxLog = Math.max(logRi, logRo, 1);
    bars.push({
      label: '输入电阻 Ri',
      valueText: fmtOhmK(p.ri),
      ratio: Math.min(1, Math.max(0.14, logRi / maxLog)),
      tone: 'green',
      note: '对数刻度',
    });
    bars.push({
      label: '输出电阻 Ro',
      valueText: fmtOhmK(p.ro),
      ratio: Math.min(1, Math.max(0.14, logRo / maxLog)),
      tone: 'gold',
      note: p.ri > p.ro ? `Ri / Ro ≈ ${Math.round(p.ri / p.ro)} 倍` : '对数刻度',
    });
  } else if (p.ri !== undefined) {
    bars.push({ label: '输入电阻 Ri', valueText: fmtOhmK(p.ri), ratio: 0.78, tone: 'green', note: '题面计算值' });
  } else if (p.ro !== undefined) {
    bars.push({ label: '输出电阻 Ro', valueText: fmtOhmK(p.ro), ratio: 0.45, tone: 'gold', note: '断开 RL 后' });
  }

  if (p.vcc !== undefined && p.uceq !== undefined && p.vcc > 0) {
    const ratio = Math.min(1, Math.max(0.1, p.uceq / p.vcc));
    bars.push({
      label: '电源电压 VCC',
      valueText: `${p.vcc} V`,
      ratio: 1,
      tone: 'ink',
      note: '静态总压降上限',
    });
    bars.push({
      label: '静态管压降 UCEQ',
      valueText: `${p.uceq} V`,
      ratio,
      tone: ratio > 0.25 && ratio < 0.75 ? 'green' : 'red',
      note: `占 VCC 的 ${Math.round(ratio * 100)}%`,
    });
  }

  if (p.au !== undefined) {
    const mag = Math.abs(p.au);
    bars.push({
      label: '电压放大倍数 |Au|',
      valueText: `${p.au >= 0 ? '+' : ''}${p.au}`,
      ratio: Math.min(1, Math.max(0.16, Math.log10(mag + 1) / 2.6)),
      tone: p.au < 0 ? 'ink' : 'gold',
      note: p.au < 0 ? '180° 反相' : '0° 同相',
    });
  }

  if (p.icq !== undefined) {
    bars.push({
      label: '静态电流 IQ',
      valueText: `${p.icq} mA`,
      ratio: Math.min(1, Math.max(0.18, p.icq / 6)),
      tone: 'ink',
      note: '决定 gm 与 rbe',
    });
  }

  if (p.gm !== undefined) {
    bars.push({
      label: '跨导 gm',
      valueText: `${p.gm} mS`,
      ratio: Math.min(1, Math.max(0.2, p.gm / 12)),
      tone: 'gold',
      note: `1/gm = ${fmtOhmK(1 / p.gm)}`,
    });
  }

  if (p.f0Hz !== undefined) {
    bars.push({
      label: '振荡频率 f0',
      valueText: fmtFreq(p.f0Hz),
      ratio: 0.76,
      tone: 'gold',
      note: '相位平衡频率点',
    });
  }

  if (p.etaPct !== undefined || family === 'power_ocl' || family === 'power_otl') {
    const eta = p.etaPct ?? 78.5;
    bars.push({
      label: '理想最高效率 η',
      valueText: `${eta}%`,
      ratio: Math.min(1, eta / 100),
      tone: 'green',
      note: 'π/4 ≈ 78.5%',
    });
    bars.push({
      label: '单管最坏管耗比',
      valueText: '0.2 Pom',
      ratio: 0.25,
      tone: 'red',
      note: family === 'power_otl' ? 'Uom = 0.318 VCC 处' : 'Uom = 0.637 VCC 处',
    });
  }

  if (bars.length < 2) {
    if (family.startsWith('diode_')) {
      bars.push(
        { label: '硅管正向压降', valueText: '0.7 V', ratio: 0.7, tone: 'ink', note: '死区 0.5 V' },
        { label: '锗管正向压降', valueText: '0.2 V', ratio: 0.25, tone: 'gold', note: '死区 0.1 V' },
        { label: '常温热电压 UT', valueText: '26 mV', ratio: 0.14, tone: 'green', note: 'rd = UT / ID' },
      );
    } else if (family === 'bjt_cc' || family === 'fet_cd') {
      bars.push(
        { label: '输入电阻量级', valueText: '高阻缓冲', ratio: 0.92, tone: 'green', note: '从信号源汲取电流极小' },
        { label: '电压跟随增益', valueText: '0 < Au < 1', ratio: 0.82, tone: 'gold', note: '近似单位同相' },
        { label: '输出电阻量级', valueText: '低阻驱动', ratio: 0.18, tone: 'ink', note: '带载能力强' },
      );
    } else if (family === 'bjt_cb') {
      bars.push(
        { label: '高频带宽特性', valueText: '无密勒倍增', ratio: 0.95, tone: 'green', note: '上限频率高' },
        { label: '同相电压增益', valueText: '+βR\'L / rbe', ratio: 0.84, tone: 'gold', note: '与共射幅值相近且同相' },
        { label: '输入电阻量级', valueText: 'rbe / (1+β)', ratio: 0.18, tone: 'ink', note: '输入阻抗极低' },
      );
    } else if (family === 'diff_amp') {
      bars.push(
        { label: '差模增益 |Aud|', valueText: '高增益放大', ratio: 0.9, tone: 'green', note: '有用信号通路' },
        { label: '共模增益 |Auc|', valueText: '趋近于 0', ratio: 0.12, tone: 'red', note: '恒流源强抑制' },
        { label: '共模抑制比 KCMR', valueText: '|Aud / Auc|', ratio: 0.96, tone: 'gold', note: '越大抗温漂越强' },
      );
    } else if (family === 'ch4_current_source') {
      bars.push(
        { label: '交流等效内阻 rce', valueText: '百 kΩ 至 MΩ', ratio: 0.94, tone: 'green', note: '高阻恒流特性' },
        { label: '直流静态压降', valueText: '较低压降', ratio: 0.28, tone: 'gold', note: '适合低电源集成电路' },
      );
    } else if (family === 'opamp_filter') {
      bars.push(
        { label: '稳定通带增益上限', valueText: 'Auf < 3', ratio: 0.88, tone: 'red', note: '超过 3 产生自激振荡' },
        { label: '巴特沃斯最平坦点', valueText: 'Auf = 1.586', ratio: 0.53, tone: 'green', note: 'Q = 0.707 无谐振峰' },
      );
    } else if (family === 'osc_wien') {
      bars.push(
        { label: '起振电压增益', valueText: 'Au > 3', ratio: 0.85, tone: 'green', note: '1 + Rf/R1 > 3' },
        { label: 'f0 处反馈系数', valueText: '|F| = 1/3', ratio: 0.33, tone: 'gold', note: 'φF = 0° 选频点' },
      );
    } else if (family === 'osc_lc') {
      bars.push(
        { label: '谐振品质因数 Q', valueText: '高 Q 选频', ratio: 0.92, tone: 'green', note: '石英晶体 Q 达 10^4 以上' },
        { label: '相位平衡规律', valueText: '射同基反', ratio: 0.78, tone: 'gold', note: '总相移为 2nπ' },
      );
    } else if (family === 'psu_cascade') {
      bars.push(
        { label: '空载电容峰值', valueText: '1.414 U2', ratio: 0.95, tone: 'red', note: '√2 U2 耐压核算' },
        { label: '带载滤波输出', valueText: '1.2 U2', ratio: 0.8, tone: 'green', note: 'RLC ≥ (3~5)T/2' },
        { label: '桥式无滤波均值', valueText: '0.9 U2', ratio: 0.6, tone: 'ink', note: '脉动直流均值' },
      );
    } else {
      bars.push(
        { label: '直流静态偏置', valueText: '定工作区', ratio: 0.72, tone: 'ink', note: '放大区 / 线性区' },
        { label: '中频动态指标', valueText: 'Au · Ri · Ro', ratio: 0.88, tone: 'gold', note: '微变等效求解' },
      );
    }
  }

  return bars.slice(0, 4);
}

function buildFlowSteps(q: VisualQuestionInput, family: VisualCircuitFamily): FlowStepNode[] {
  const headings: string[] = [];
  const lines = q.answerMarkdown.split('\n');
  for (const raw of lines) {
    const line = raw.trim();
    const h = line.match(/^#{2,4}\s*(?:\d+[.、]\s*)?(.+)$/);
    if (h) {
      const cleaned = h[1]
        .replace(/\*\*/g, '')
        .replace(/\$[^$]+\$/g, (m) => stripTex(m.slice(1, -1)))
        .replace(/（[^）]*）/g, '')
        .trim();
      if (cleaned.length >= 2) headings.push(cleaned);
    }
  }

  if (headings.length >= 2) {
    return headings.slice(0, 4).map((title, idx) => ({
      index: idx + 1,
      tag: `步骤 ${idx + 1}`,
      title,
      detail: idx === 0 ? '明确拓扑与参数' : idx === headings.length - 1 ? '写出最终结论' : '代入核心公式',
    }));
  }

  if (family.startsWith('fb_')) {
    return [
      { index: 1, tag: '步骤 1', title: '找反馈通路', detail: '分画直流与交流通路' },
      { index: 2, tag: '步骤 2', title: '瞬时极性法', detail: '逐级追踪正负反馈' },
      { index: 3, tag: '步骤 3', title: '判四种组态', detail: '短路判压流，节点判串并' },
      { index: 4, tag: '步骤 4', title: '深度估算', detail: '虚短虚断求 Af ≈ 1/F' },
    ];
  }
  if (family.startsWith('bjt_') || family.startsWith('fet_')) {
    return [
      { index: 1, tag: '步骤 1', title: '画直流通路', detail: '电容开路求静态 Q 点' },
      { index: 2, tag: '步骤 2', title: '算微变参数', detail: '求解 rbe 或跨导 gm' },
      { index: 3, tag: '步骤 3', title: '列交流等效', detail: '电源与电容交流短路' },
      { index: 4, tag: '步骤 4', title: '算三大指标', detail: '求 Au、Ri 与断开 RL 后的 Ro' },
    ];
  }
  if (family.startsWith('opamp_comp')) {
    return [
      { index: 1, tag: '步骤 1', title: '判工作区', detail: '开环或正反馈进入饱和' },
      { index: 2, tag: '步骤 2', title: '定输出钳位', detail: '确定 ±UZ 或 ±UOM' },
      { index: 3, tag: '步骤 3', title: '令 u+ = u-', detail: '代入稳态值求翻转门限' },
      { index: 4, tag: '步骤 4', title: '画传输特性', detail: '标出高低电平与转向' },
    ];
  }
  if (family === 'opamp_filter') {
    return [
      { index: 1, tag: '步骤 1', title: '判通带类型', detail: '令 f 趋于 0 与 ∞ 判高/低通' },
      { index: 2, tag: '步骤 2', title: '数滤波阶数', detail: '统计独立电抗元件个数' },
      { index: 3, tag: '步骤 3', title: '查稳定条件', detail: '二阶 VCVS 满足 Auf < 3' },
      { index: 4, tag: '步骤 4', title: '算特征频率', detail: '代入 f0 = 1 / (2πRC)' },
    ];
  }
  if (family.startsWith('osc_')) {
    return [
      { index: 1, tag: '步骤 1', title: '判相位平衡', detail: '环路总相移满足 2nπ' },
      { index: 2, tag: '步骤 2', title: '验幅值条件', detail: '起振满足 |AF| > 1' },
      { index: 3, tag: '步骤 3', title: '算振荡频率', detail: '代入 RC 或 LC 参数' },
      { index: 4, tag: '步骤 4', title: '查稳幅稳频', detail: '确定输出波形幅值与周期' },
    ];
  }
  return [
    { index: 1, tag: '步骤 1', title: '识别电路拓扑', detail: '确定器件类型与工作区' },
    { index: 2, tag: '步骤 2', title: '建立等效模型', detail: '拆分直流与交流支路' },
    { index: 3, tag: '步骤 3', title: '列方程求解', detail: '对齐单位代入数值' },
    { index: 4, tag: '步骤 4', title: '复核极性量级', detail: '检查正负号与物理范围' },
  ];
}

function buildFormulaChips(family: VisualCircuitFamily, params: ExtractedCircuitParams): Array<{ label: string; latex: string }> {
  switch (family) {
    case 'diode_zener':
      return [
        { label: '稳压条件', latex: 'I_{Z\\min} < I_Z < I_{Z\\max}' },
        { label: '限流电阻', latex: 'I_R = I_Z + I_L = \\dfrac{U_I - U_Z}{R}' },
      ];
    case 'diode_limiter':
      return [
        { label: '恒压降模型', latex: 'U_D \\approx 0.7\\,\\mathrm{V\\;(Si)}\\;/\\;0.2\\,\\mathrm{V\\;(Ge)}' },
        { label: '优先导通法', latex: 'U_{AK\\max} > U_{\\mathrm{on}}\\text{ 者优先导通钳位}' },
      ];
    case 'diode_rectifier':
      return [
        { label: '桥式均值', latex: 'U_O = 0.9\\,U_2' },
        { label: '最高反压', latex: 'U_{RM} = \\sqrt{2}\\,U_2,\\; I_D = 0.5\\,I_O' },
      ];
    case 'diode_pn':
      return [
        { label: '肖克莱方程', latex: 'i_D = I_S\\left(\\mathrm{e}^{u_D/U_T} - 1\\right)' },
        { label: '微变电阻', latex: 'r_d \\approx \\dfrac{26\\,\\mathrm{mV}}{I_D}' },
      ];
    case 'bjt_cc':
      return [
        { label: '射随增益', latex: 'A_u = \\dfrac{(1+\\beta)R\'_L}{r_{be}+(1+\\beta)R\'_L}' },
        { label: '输入电阻', latex: 'R_i = R_b \\parallel [r_{be}+(1+\\beta)R\'_L]' },
        { label: '输出电阻', latex: 'R_o = R_e \\parallel \\dfrac{r_{be}+R\'_s}{1+\\beta}' },
      ];
    case 'bjt_cb':
      return [
        { label: '共基增益', latex: 'A_u = +\\dfrac{\\beta R\'_L}{r_{be}}' },
        { label: '输入电阻', latex: 'R_i = R_e \\parallel \\dfrac{r_{be}}{1+\\beta}' },
      ];
    case 'bjt_ce':
    case 'bjt_distortion':
      return [
        { label: '输入电阻 rbe', latex: 'r_{be} = r_{bb\'} + (1+\\beta)\\dfrac{26\\,\\mathrm{mV}}{I_{EQ}}' },
        { label: '共射增益', latex: 'A_u = -\\dfrac{\\beta(R_c \\parallel R_L)}{r_{be}}' },
        { label: '静态管压降', latex: 'U_{CEQ} = V_{CC} - I_{CQ}R_c - I_{EQ}R_e' },
      ];
    case 'fet_cd':
      return [
        { label: '共漏增益', latex: '\\dot{A}_u = \\dfrac{g_m(R_s \\parallel R_L)}{1 + g_m(R_s \\parallel R_L)}' },
        { label: '输入电阻', latex: 'R_i = R_{g1} \\parallel R_{g2}' },
        { label: '输出电阻', latex: 'R_o = R_s \\parallel \\dfrac{1}{g_m}' },
      ];
    case 'fet_emos':
      return [
        { label: '增强型平方律', latex: 'i_D = K\\left(u_{GS} - U_{GS(\\mathrm{th})}\\right)^2' },
        { label: '共源增益', latex: '\\dot{A}_u = -g_m(R_d \\parallel R_L)' },
      ];
    case 'fet_dmos':
    case 'fet_jfet':
      return [
        { label: '转移平方律', latex: 'i_D = I_{DSS}\\left(1 - \\dfrac{u_{GS}}{U_{GS(\\mathrm{off})}}\\right)^2' },
        { label: '共源增益', latex: '\\dot{A}_u = -g_m(R_d \\parallel R_L)' },
      ];
    case 'ch4_current_source':
      return [
        { label: '镜像电流源', latex: 'I_{C2} = \\dfrac{\\beta}{\\beta+2}I_R \\approx I_R' },
        { label: '微电流源', latex: 'I_{C2}R_{e2} = U_T\\ln\\dfrac{I_R}{I_{C2}}' },
      ];
    case 'diff_amp':
      return [
        { label: '双出差模增益', latex: 'A_{ud} = -\\dfrac{\\beta R\'_L}{R_b + r_{be}}' },
        { label: '共模抑制比', latex: 'K_{\\mathrm{CMR}} = \\left|\\dfrac{A_{ud}}{A_{uc}}\\right|' },
      ];
    case 'fb_vs':
      return [
        { label: '深度估算', latex: 'A_{uf} \\approx \\dfrac{1}{F_{uu}} = 1 + \\dfrac{R_f}{R_1}' },
        { label: '阻抗变化', latex: 'R_{if} = (1+AF)R_i,\\; R_{of} = \\dfrac{R_o}{1+AF}' },
      ];
    case 'fb_vp':
      return [
        { label: '深度估算', latex: 'R_{uf} \\approx \\dfrac{1}{F_{iu}},\\; A_{usf} \\approx -\\dfrac{R_f}{R_s}' },
        { label: '阻抗变化', latex: 'R_{if} = \\dfrac{R_i}{1+AF},\\; R_{of} = \\dfrac{R_o}{1+AF}' },
      ];
    case 'fb_cs':
      return [
        { label: '深度估算', latex: 'G_{uf} \\approx \\dfrac{1}{F_{ui}},\\; A_{uf} = \\pm G_{uf} R\'_L' },
        { label: '阻抗变化', latex: 'R_{if} = (1+AF)R_i,\\; R_{of} = (1+AF)R_o' },
      ];
    case 'fb_cp':
      return [
        { label: '深度估算', latex: 'A_{if} \\approx \\dfrac{1}{F_{ii}},\\; A_{usf} \\approx \\pm A_{if}\\dfrac{R_L}{R_s}' },
        { label: '阻抗变化', latex: 'R_{if} = \\dfrac{R_i}{1+AF},\\; R_{of} = (1+AF)R_o' },
      ];
    case 'fb_pos':
      return [
        { label: '正反馈闭环', latex: '\\dot{A}_f = \\dfrac{\\dot{A}}{1 - \\dot{A}\\dot{F}}' },
        { label: '自激条件', latex: '\\dot{A}\\dot{F} = -1\\;(\\text{附加相移 }-180^\\circ)' },
      ];
    case 'fb_dc':
      return [
        { label: '直流反馈', latex: '\\text{直流通路电容开路，稳定静态 } Q\\text{ 点}' },
        { label: '交流状态', latex: '\\text{无交流反馈时 } R_i,\\; R_o,\\; A_u\\text{ 保持原值}' },
      ];
    case 'opamp_comp_hyst':
      return [
        { label: '滞回门限', latex: 'U_{T\\pm} = \\pm \\dfrac{R_1}{R_1+R_2}U_Z' },
        { label: '回差宽度', latex: '\\Delta U_T = U_{T+} - U_{T-}' },
      ];
    case 'opamp_comp_single':
      return [
        { label: '门限判据', latex: 'u_+ = u_- \\text{ 解得翻转门限 } U_T' },
        { label: '限幅输出', latex: 'u_O \\in \\{+U_Z,\\;-U_Z\\}\\text{ 或 }\\{\\pm U_{OM}\\}' },
      ];
    case 'opamp_int_diff':
      return params.isDifferentiator
        ? [
            { label: '反相微分', latex: 'u_O(t) = -RC\\dfrac{\\mathrm{d}u_I(t)}{\\mathrm{d}t}' },
            { label: '高通特征', latex: 'C\\text{ 在输入支路，方波输出尖脉冲}' },
          ]
        : [
            { label: '反相积分', latex: 'u_O(t) = u_O(0) - \\dfrac{1}{RC}\\int_0^t u_I(t)\\,\\mathrm{d}t' },
            { label: '线性斜率', latex: 'k = -\\dfrac{U_I}{RC}\\;(\\text{方波变三角波})' },
          ];
    case 'opamp_filter':
      return [
        { label: '特征频率', latex: 'f_0 = \\dfrac{1}{2\\pi RC},\\; Q = \\dfrac{1}{3 - A_{uf}}' },
        { label: '稳定边界', latex: 'A_{uf} = 1 + \\dfrac{R_f}{R_1} < 3' },
      ];
    case 'opamp_linear':
    case 'opamp_ideal':
      return [
        { label: '反相比例', latex: 'A_{uf} = -\\dfrac{R_f}{R_1}' },
        { label: '同相比例', latex: 'A_{uf} = 1 + \\dfrac{R_f}{R_1}' },
      ];
    case 'osc_wien':
      return [
        { label: '振荡频率', latex: 'f_0 = \\dfrac{1}{2\\pi RC}' },
        { label: '起振条件', latex: '1 + \\dfrac{R_f}{R_1} > 3' },
      ];
    case 'osc_lc':
      return params.isCrystal
        ? [
            { label: '并联晶振', latex: 'f_s < f < f_p\\text{ 时晶体等效电感}' },
            { label: '串联晶振', latex: 'f = f_s\\text{ 时晶体呈纯阻通路}' },
          ]
        : [
            { label: 'LC 谐振', latex: 'f_0 = \\dfrac{1}{2\\pi\\sqrt{LC}}' },
            { label: '三点式口诀', latex: '\\text{射同基反，余端异性质}' },
          ];
    case 'osc_nonsine':
      return [
        { label: '矩形波周期', latex: 'T = 2RC\\ln\\left(1 + \\dfrac{2R_1}{R_2}\\right)' },
        { label: '三角波幅值', latex: 'U_{om} = \\dfrac{R_1}{R_2}U_Z' },
      ];
    case 'power_otl':
      return [
        { label: 'OTL 最大功率', latex: 'P_{om} = \\dfrac{V_{CC}^2}{8R_L}' },
        { label: '选管耐压', latex: 'U_{(BR)CEO} > V_{CC},\\; P_{T1\\max} \\approx 0.2\\,P_{om}' },
      ];
    case 'power_ocl':
      return [
        { label: '最大输出功率', latex: 'P_{om} = \\dfrac{(V_{CC}-U_{CES})^2}{2R_L}' },
        { label: '单管最坏功耗', latex: 'P_{T1\\max} \\approx 0.2\\,P_{om}' },
      ];
    case 'psu_cascade':
      return [
        { label: '滤波估算', latex: 'U_I \\approx 1.2\\,U_2,\\; R_L C \\ge (3\\sim 5)\\dfrac{T}{2}' },
        { label: '稳压输出', latex: 'U_O = \\left(1 + \\dfrac{R_1}{R_2}\\right)U_Z' },
      ];
  }
}

export function analyzeQuestionVisuals(input: VisualQuestionInput): QuestionVisualSpec {
  const { family, label, tier0, tier1, answerClean } = classifyFamily(input);
  const params = extractParams(input, family, tier0, tier1, answerClean);
  const signalFlow = buildSignalFlow(family, params);
  const equivModel = buildEquivModel(family, params);
  const { curveKind, waveformKind } = mapCurveAndWaveform(family);
  const feedbackImpact = buildFeedbackImpact(family);
  const magnitudeBars = buildMagnitudeBars(family, params);
  const flowSteps = buildFlowSteps(input, family);
  const formulaChips = buildFormulaChips(family, params);

  return {
    questionId: input.id,
    chapterId: input.chapterId,
    family,
    familyLabel: label,
    params,
    signalFlow,
    equivModel,
    curveKind,
    waveformKind,
    feedbackImpact,
    magnitudeBars,
    flowSteps,
    formulaChips,
  };
}

export function mockQuestionToVisualInput(q: MockQuestion): VisualQuestionInput {
  return {
    id: q.id,
    chapterId: q.chapterId,
    type: q.type,
    stemMarkdown: q.stemMarkdown,
    answerMarkdown: q.answerMarkdown,
    options: q.options,
    answerKeys: q.answerKeys,
    searchKeyword: q.searchKeyword,
  };
}

export function problemToVisualInput(p: Problem): VisualQuestionInput {
  const answerJoined = [
    p.steps.map((s, idx) => `### ${idx + 1}. ${s.title}\n${s.teacherWalkthrough}`).join('\n\n'),
    p.examReadyAnswer,
  ].join('\n\n');
  return {
    id: p.id,
    chapterId: p.chapterId,
    type: p.typeLabel,
    stemMarkdown: `${p.title}\n${p.stem}`,
    answerMarkdown: answerJoined,
    options: p.options?.map((o) => ({ key: o.label, text: o.optionText })),
    answerKeys: p.correctOption ? [p.correctOption] : undefined,
    searchKeyword: p.closingRecap?.oneSentenceCore,
  };
}
