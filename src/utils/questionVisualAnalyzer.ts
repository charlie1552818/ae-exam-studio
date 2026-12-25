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
  | 'opamp_linear'
  | 'osc_wien'
  | 'osc_lc'
  | 'osc_nonsine'
  | 'power_ocl'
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
}

export type CurvePanelKind =
  | 'bjt_loadline'
  | 'fet_transfer'
  | 'diode_iv'
  | 'diff_cmrr'
  | 'fb_impact'
  | 'opamp_vtc'
  | 'osc_wien_bode'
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
  quadrant: 0 | 1 | 2 | 3; // 0: VS, 1: VP, 2: CS, 3: CP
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

function stripTex(raw: string): string {
  return raw
    .replace(/\\mathrm\{([^}]+)\}/g, '$1')
    .replace(/\\text\{([^}]+)\}/g, '$1')
    .replace(/\\dot\{([^}]+)\}/g, '$1')
    .replace(/\\,|\\;|\\:|\\!/g, ' ')
    .replace(/\s+/g, ' ');
}

function parseOhmToK(val: number, unit: string): number {
  const u = unit.toLowerCase();
  if (u.includes('m') && !u.includes('ms')) return val * 1000;
  if (u.includes('k')) return val;
  return val / 1000;
}

function matchNumberWithUnit(text: string, pattern: RegExp): { val: number; unit: string } | undefined {
  const m = text.match(pattern);
  if (!m) return undefined;
  const val = parseFloat(m[1]);
  if (!Number.isFinite(val)) return undefined;
  return { val, unit: (m[2] || '').trim() };
}

function extractParams(stem: string, answer: string): ExtractedCircuitParams {
  const cleanStem = stripTex(stem);
  const cleanAll = stripTex(`${stem}\n${answer}`);

  const isGe = /锗管|0\.2\s*V|U_\{?BEQ?\}?\s*=\s*-?0\.2/i.test(cleanAll);
  const isPnp = /\bPNP\b|负电源/i.test(cleanAll);

  let parsedCount = 0;
  const count = <T,>(v: T | undefined): T | undefined => {
    if (v !== undefined) parsedCount += 1;
    return v;
  };

  const vccM = matchNumberWithUnit(cleanAll, /V_?\{?(?:CC|DD)\}?\s*=\s*[+-]?\s*(\d+(?:\.\d+)?)\s*(V)/i);
  const betaM = matchNumberWithUnit(cleanAll, /(?:\\beta|β)\s*=\s*(\d+(?:\.\d+)?)/i);
  const rcM = matchNumberWithUnit(cleanAll, /R_?\{?c\}?\s*=\s*(\d+(?:\.\d+)?)\s*(M\\?Omega|k\\?Omega|\\?Omega|MΩ|kΩ|Ω)/i);
  const rbM = matchNumberWithUnit(cleanAll, /R_?\{?b1?\}?\s*=\s*(\d+(?:\.\d+)?)\s*(M\\?Omega|k\\?Omega|\\?Omega|MΩ|kΩ|Ω)/i);
  const reM = matchNumberWithUnit(cleanAll, /R_?\{?[es]\}?\s*=\s*(\d+(?:\.\d+)?)\s*(M\\?Omega|k\\?Omega|\\?Omega|MΩ|kΩ|Ω)/i);
  const rlM = matchNumberWithUnit(cleanAll, /R_?\{?L\}?\s*=\s*(\d+(?:\.\d+)?)\s*(M\\?Omega|k\\?Omega|\\?Omega|MΩ|kΩ|Ω)/i);
  const gmM = matchNumberWithUnit(cleanAll, /g_?\{?m\}?\s*=\s*(\d+(?:\.\d+)?)\s*(mS|S)/i);
  const rbeM = matchNumberWithUnit(cleanAll, /r_?\{?be\}?\s*[=≈]\s*(\d+(?:\.\d+)?)\s*(k\\?Omega|\\?Omega|kΩ|Ω)/i);
  const icqM = matchNumberWithUnit(cleanAll, /I_?\{?[CD]Q\}?\s*[=≈]\s*(\d+(?:\.\d+)?)\s*(mA|μA|uA)/i);
  const uceqM = matchNumberWithUnit(cleanAll, /U_?\{?(?:CE|DS)Q\}?\s*[=≈]\s*(-?\d+(?:\.\d+)?)\s*(V)/i);
  const auM = matchNumberWithUnit(cleanAll, /A_?\{?u[dsf]*\}?\s*[=≈]\s*([+-]?\d+(?:\.\d+)?)(?!\s*[kM]?\\?Omega|\s*[mμu]?[AVW])/i);
  const riM = matchNumberWithUnit(cleanAll, /R_?\{?i[df]?\}?\s*[=≈]\s*(\d+(?:\.\d+)?)\s*(M\\?Omega|k\\?Omega|\\?Omega|MΩ|kΩ|Ω)/i);
  const roM = matchNumberWithUnit(cleanAll, /R_?\{?o[f]?\}?\s*[=≈]\s*(\d+(?:\.\d+)?)\s*(M\\?Omega|k\\?Omega|\\?Omega|MΩ|kΩ|Ω)/i);
  const uzM = matchNumberWithUnit(cleanAll, /U_?\{?Z\}?\s*[=≈]\s*[±+-]?\s*(\d+(?:\.\d+)?)\s*(V)/i);
  const utPlusM = matchNumberWithUnit(cleanAll, /U_?\{?T\+\}?\s*[=≈]\s*([+-]?\d+(?:\.\d+)?)\s*(V)/i);
  const utMinusM = matchNumberWithUnit(cleanAll, /U_?\{?T-\}?\s*[=≈]\s*([+-]?\d+(?:\.\d+)?)\s*(V)/i);
  const f0M = matchNumberWithUnit(cleanAll, /f_?\{?0\}?\s*[=≈]\s*(\d+(?:\.\d+)?)\s*(MHz|kHz|Hz)/i);
  const ugsOffM = matchNumberWithUnit(cleanAll, /U_?\{?GS\(off\)\}?\s*=\s*(-?\d+(?:\.\d+)?)\s*(V)/i);
  const ugsThM = matchNumberWithUnit(cleanAll, /U_?\{?GS\(th\)\}?\s*=\s*(\d+(?:\.\d+)?)\s*(V)/i);
  const idssM = matchNumberWithUnit(cleanAll, /I_?\{?DSS\}?\s*=\s*(\d+(?:\.\d+)?)\s*(mA)/i);
  const r1M = matchNumberWithUnit(cleanAll, /R_?\{?1\}?\s*=\s*(\d+(?:\.\d+)?)\s*(M\\?Omega|k\\?Omega|\\?Omega|MΩ|kΩ|Ω)/i);
  const rfM = matchNumberWithUnit(cleanAll, /R_?\{?[f2]\}?\s*=\s*(\d+(?:\.\d+)?)\s*(M\\?Omega|k\\?Omega|\\?Omega|MΩ|kΩ|Ω)/i);
  const etaM = matchNumberWithUnit(cleanAll, /(?:\\eta|η)\s*[=≈]\s*(\d+(?:\.\d+)?)\s*\\?%/i);
  const pomM = matchNumberWithUnit(cleanAll, /P_?\{?o[m]?\}?\s*[=≈]\s*(\d+(?:\.\d+)?)\s*(W)/i);

  const f0Hz = f0M
    ? f0M.unit.toLowerCase() === 'mhz'
      ? f0M.val * 1e6
      : f0M.unit.toLowerCase() === 'khz'
        ? f0M.val * 1e3
        : f0M.val
    : undefined;

  const inverting =
    (auM !== undefined && auM.val < 0) ||
    /反相|共射|共源/.test(cleanStem) ||
    /输出与输入反相/.test(cleanAll);

  return {
    vcc: count(vccM?.val),
    beta: count(betaM?.val),
    rc: count(rcM ? parseOhmToK(rcM.val, rcM.unit) : undefined),
    rb: count(rbM ? parseOhmToK(rbM.val, rbM.unit) : undefined),
    re: count(reM ? parseOhmToK(reM.val, reM.unit) : undefined),
    rl: count(rlM ? parseOhmToK(rlM.val, rlM.unit) : undefined),
    gm: count(gmM ? (gmM.unit === 'S' ? gmM.val * 1000 : gmM.val) : undefined),
    rbe: count(rbeM ? parseOhmToK(rbeM.val, rbeM.unit) : undefined),
    icq: count(icqM ? (icqM.unit.toLowerCase().includes('m') ? icqM.val : icqM.val / 1000) : undefined),
    uceq: count(uceqM ? Math.abs(uceqM.val) : undefined),
    au: count(auM?.val),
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
    parsedCount,
  };
}

function classifyFamily(q: VisualQuestionInput): { family: VisualCircuitFamily; label: string } {
  const ch = q.chapterId;
  const text = `${q.stemMarkdown}\n${q.answerMarkdown}\n${q.searchKeyword ?? ''}`;

  if (ch === 'ch1') {
    if (/稳压管|击穿|齐纳|U_?\{?Z\}?/i.test(text)) return { family: 'diode_zener', label: '稳压管反向击穿特性' };
    if (/整流|桥式|半波|全波/.test(text)) return { family: 'diode_rectifier', label: '二极管整流电路' };
    if (/限幅|钳位|优先导通|双向限幅|削顶|波形/.test(text)) return { family: 'diode_limiter', label: '二极管限幅与钳位' };
    return { family: 'diode_pn', label: 'PN 结与二极管伏安特性' };
  }

  if (ch === 'ch2') {
    if (/共集|射极跟随|射随|发射极输出/.test(text)) return { family: 'bjt_cc', label: 'BJT 共集射极跟随器' };
    if (/共基|基极接地/.test(text)) return { family: 'bjt_cb', label: 'BJT 共基极放大电路' };
    if (/饱和失真|截止失真|双向失真|最大不失真|Q\s*点|静态工作点|图解法|负载线/.test(text)) {
      return { family: 'bjt_distortion', label: 'BJT 静态工作点与负载线' };
    }
    return { family: 'bjt_ce', label: 'BJT 共射极放大与微变等效' };
  }

  if (ch === 'ch3') {
    if (/共漏|源极跟随|源随/.test(text)) return { family: 'fet_cd', label: '场效应管共漏源极跟随器' };
    if (/增强型|EMOS|开启电压|U_?\{?GS\(th\)\}?/i.test(text)) return { family: 'fet_emos', label: '增强型 MOSFET 放大电路' };
    if (/耗尽型|DMOS/i.test(text)) return { family: 'fet_dmos', label: '耗尽型 MOSFET 放大电路' };
    return { family: 'fet_jfet', label: '结型场效应管 JFET 放大电路' };
  }

  if (ch === 'ch4') {
    if (/差分|差动|共模|K_?\{?CMR\}?|恒流源|零点漂移|温漂/i.test(text)) {
      return { family: 'diff_amp', label: '差分放大电路与共模抑制' };
    }
    return { family: 'opamp_ideal', label: '集成运放特性与理想化条件' };
  }

  if (ch === 'ch5') {
    if (/电压串联/.test(text)) return { family: 'fb_vs', label: '电压串联负反馈' };
    if (/电压并联/.test(text)) return { family: 'fb_vp', label: '电压并联负反馈' };
    if (/电流串联/.test(text)) return { family: 'fb_cs', label: '电流串联负反馈' };
    if (/电流并联/.test(text)) return { family: 'fb_cp', label: '电流并联负反馈' };
    if (/自激|相位裕度|正反馈/.test(text)) return { family: 'fb_pos', label: '正反馈与自激振荡判据' };
    return { family: 'fb_dc', label: '放大电路负反馈综合分析' };
  }

  if (ch === 'ch6') {
    if (/滞回|回差|施密特|迟滞|U_?\{?T\+\}?/i.test(text)) return { family: 'opamp_comp_hyst', label: '滞回电压比较器' };
    if (/比较器|门限|过零|窗口/.test(text)) return { family: 'opamp_comp_single', label: '单门限与窗口电压比较器' };
    if (/积分|微分|滤波|低通|高通|带通/.test(text)) return { family: 'opamp_int_diff', label: '积分微分与有源滤波电路' };
    return { family: 'opamp_linear', label: '集成运放线性运算电路' };
  }

  if (ch === 'ch7') {
    if (/方波|三角波|锯齿波|非正弦|矩形波|占空比/.test(text)) return { family: 'osc_nonsine', label: '非正弦波发生电路' };
    if (/LC|电感三点|电容三点|哈特莱|考毕兹|石英|晶体|变压器反馈/i.test(text)) {
      return { family: 'osc_lc', label: 'LC 与石英晶体正弦振荡' };
    }
    return { family: 'osc_wien', label: 'RC 桥式正弦波振荡电路' };
  }

  if (ch === 'ch8') {
    return { family: 'power_ocl', label: '互补对称功率放大电路' };
  }

  return { family: 'psu_cascade', label: '整流滤波与串联稳压电源' };
}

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
      topologyName: '正反馈 / 自激振荡风险',
      isPositive: true,
      isDcOnly: false,
      sampling: '电压取样',
      mixing: '串联比较',
      quadrant: 0,
      metrics: [
        { name: '环路净输入 Xi', direction: 'up', factor: '叠加增强', barPct: 96 },
        { name: '闭环增益 |Af|', direction: 'up', factor: '1 / (1 - AF)', barPct: 94 },
        { name: '线性工作区', direction: 'down', factor: '易饱和/自激', barPct: 16 },
        { name: '相位裕度 φm', direction: 'down', factor: '趋近 0°', barPct: 14 },
        { name: '幅值条件 |AF|', direction: 'up', factor: '≥ 1 起振', barPct: 88 },
        { name: '消振措施', direction: 'neutral', factor: '主极点滞后补偿', barPct: 60 },
      ],
    };
  }
  return {
    topologyName: '负反馈综合影响',
    isPositive: false,
    isDcOnly: true,
    sampling: '电压取样',
    mixing: '串联比较',
    quadrant: 0,
    metrics: [
      { name: '直流 Q 点稳定', direction: 'up', factor: '抑制温漂', barPct: 90 },
      { name: '闭环增益精度', direction: 'up', factor: '≈ 1 / F', barPct: 88 },
      { name: '串联输入电阻', direction: 'up', factor: '× (1 + AF)', barPct: 85 },
      { name: '电压输出电阻', direction: 'down', factor: '÷ (1 + AF)', barPct: 24 },
      { name: '通频带展宽', direction: 'up', factor: '× (1 + AF)', barPct: 84 },
      { name: '环内失真噪声', direction: 'down', factor: '÷ (1 + AF)', barPct: 22 },
    ],
  };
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
          { label: '射极输入 ui', sub: '低输入电阻', polarity: '+', role: 'input' },
          { label: 'BJT 共基级', sub: '基极交流接地', phase: '0° 同相', role: 'stage' },
          { label: '集电极输出 uo', sub: '高电压增益', polarity: '+', role: 'output' },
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
          { label: '源极输出 uo', sub: params.au ? `Au ≈ +${Math.abs(params.au)}` : '0 < Au < 1', polarity: '+', role: 'output' },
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
    case 'opamp_linear':
    case 'opamp_int_diff':
      return {
        title: '理想运放虚短虚断信号流',
        nodes: [
          { label: '输入网络', sub: params.r1 ? `R1 = ${fmtOhmK(params.r1)}` : '电压/电流激励', polarity: '+', role: 'input' },
          { label: '运放输入端', sub: 'u+ = u-, i± = 0', phase: params.inverting ? '虚地' : '同相跟随', role: 'stage' },
          { label: '反馈运算网络', sub: family === 'opamp_int_diff' ? 'RC 积分/微分' : params.rf ? `Rf = ${fmtOhmK(params.rf)}` : '电阻比定增益', role: 'stage' },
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
          { label: '阈值比较节点', sub: family === 'opamp_comp_hyst' ? '双门限 UT+ / UT-' : '单门限 UT', role: 'stage' },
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
        title: `瞬时极性追踪与${fb.topologyName}回路`,
        nodes: [
          { label: '输入激励 Xi', sub: fb.mixing, polarity: '+', role: 'input' },
          { label: '净输入 Xid', sub: fb.isPositive ? 'Xi + Xf 增强' : 'Xi - Xf 削弱', polarity: '+', role: 'stage' },
          { label: '基本放大 A', sub: '逐级追踪极性', phase: fb.isPositive ? '同相叠加' : '环路负相', role: 'stage' },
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
        title: family === 'osc_wien' ? 'RC 桥式正弦波自激起振环路' : 'LC 选频正弦波振荡环路',
        nodes: [
          { label: '选频网络 F(jω)', sub: family === 'osc_wien' ? 'f0处 φF=0°, |F|=1/3' : '谐振选频 f0', polarity: '+', role: 'input' },
          { label: '同相放大 A', sub: family === 'osc_wien' ? 'Au ≥ 3 起振' : '|AF| ≥ 1', phase: '0° 整数倍', role: 'stage' },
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
          label: '负反馈定时充放电 + 正反馈瞬间翻转',
          kind: 'negative',
          sampling: '方波驱动充放电',
          mixing: '反相门限触发',
        },
      };
    case 'power_ocl':
      return {
        title: '互补对称乙类/甲乙类推挽功率流',
        nodes: [
          { label: '输入推动级', sub: '二极管消交越失真', polarity: '+', role: 'input' },
          { label: 'NPN 上管导通', sub: '正半周向 RL 供电', polarity: '+', phase: '0° 射随', role: 'stage' },
          { label: 'PNP 下管导通', sub: '负半周抽流合成', polarity: '-', phase: '0° 射随', role: 'stage' },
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

function buildEquivModel(family: VisualCircuitFamily, params: ExtractedCircuitParams): EquivModelSpec {
  const riValue = params.ri !== undefined ? fmtOhmK(params.ri) : undefined;
  const roValue = params.ro !== undefined ? fmtOhmK(params.ro) : undefined;
  const gainValue = params.au !== undefined ? `${params.au}` : undefined;

  if (family === 'bjt_cc') {
    return {
      kind: 'bjt_cc',
      title: '共集微变等效与端口看入阻抗',
      riFormula: 'Ri = Rb || [rbe + (1+β)R\'L]',
      roFormula: 'Ro = Re || [(rbe + R\'s)/(1+β)]',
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
      title: '共基极微变等效与高低频宽带模型',
      riFormula: 'Ri = Re || [rbe / (1+β)]',
      roFormula: 'Ro ≈ Rc',
      gainFormula: 'Au = +βR\'L / rbe',
      keyNotes: ['输入电阻极低，适合电流缓冲与高频放大', '集电极与发射极电压同相，增益为正'],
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
      gainFormula: 'Au = gmR\'L / (1 + gmR\'L)',
      keyNotes: ['栅源间交流开路 ig = 0，输入阻极高', '1/gm (mS) 直接换算为 kΩ', '输出阻不含外接负载 RL'],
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
      keyNotes: ['1 mS × 1 kΩ = 1 无量纲直接相乘', '跨导 gm 由静态点斜率决定', '栅极电流为零，输入阻抗取决于偏置电阻'],
      riValue,
      roValue,
      gainValue,
    };
  }
  if (family === 'diff_amp') {
    return {
      kind: 'diff_half',
      title: '差分放大差模/共模半电路分解',
      riFormula: 'Rid = 2(Rb + rbe) 或 ∞ (MOS)',
      roFormula: '双出 Rod = 2Rc · 单出 Rod = Rc',
      gainFormula: '双出 |Aud| = 单管 |Au| · 单出减半',
      keyNotes: ['差模时尾恒流源节点呈交流虚地', '共模时尾电阻按 2Re 折算到每侧半电路', '共模抑制比 KCMR = |Aud / Auc|'],
      riValue,
      roValue,
      gainValue,
    };
  }
  if (family.startsWith('fb_')) {
    return {
      kind: 'feedback_block',
      title: '负反馈闭环方框图与深度估算模型',
      riFormula: family === 'fb_vs' || family === 'fb_cs' ? 'Rif = (1+AF)Ri' : 'Rif = Ri / (1+AF)',
      roFormula: family === 'fb_vs' || family === 'fb_vp' ? 'Rof = Ro / (1+AF)' : 'Rof = (1+AF)Ro',
      gainFormula: '深度负反馈：Xf ≈ Xi，得 Af ≈ 1 / F',
      keyNotes: ['输出交流短路法区分电压/电流取样', '输入接点法区分串联/并联比较', '电压串联高入低出，电流并联低入高出'],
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
  if (family === 'power_ocl') {
    return {
      kind: 'power_pushpull',
      title: 'OCL 互补对称功率级能量平衡模型',
      riFormula: '乙类射随互补输入',
      roFormula: '射极推挽低输出阻驱动 RL',
      gainFormula: 'Pom = (VCC-UCES)² / (2RL) · ηmax = 78.5%',
      keyNotes: ['电源功率 PV = 2·VCC·Uom / (πRL)', '单管最大功耗 PT1max ≈ 0.2 Pom (Uom ≈ 0.637 VCC)', '选管耐压 BVCEO > 2VCC'],
    };
  }
  if (family === 'psu_cascade') {
    return {
      kind: 'psu_series',
      title: '串联负反馈直流稳压闭环模型',
      riFormula: '桥式电容滤波 UI ≈ 1.2 U2',
      roFormula: '稳压负反馈大幅压低输出内阻',
      gainFormula: 'UO = (1 + R1/R2)·UZ (78xx/LM317 同理)',
      keyNotes: ['空载滤波电容电压升至 √2 U2 ≈ 1.414 U2', '滤波条件 RLC ≥ (3~5)·(T/2) = 30~50 ms', '调整管最大功耗承受高压差与大电流'],
    };
  }
  return {
    kind: 'opamp_virtual',
    title: '理想运放线性虚短虚断 / 比较器模型',
    riFormula: '虚断：i+ = i- = 0',
    roFormula: '深度电压负反馈下 Ro ≈ 0',
    gainFormula:
      family === 'opamp_comp_hyst'
        ? '令 u+ = u- 求翻转门限 UT+ 与 UT-'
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
      return { curveKind: 'diode_iv', waveformKind: 'diode_clip' };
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
    case 'opamp_ideal':
      return { curveKind: 'diff_cmrr', waveformKind: 'amp_phase' };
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
      return { curveKind: 'opamp_vtc', waveformKind: 'opamp_int' };
    case 'opamp_linear':
      return { curveKind: 'opamp_vtc', waveformKind: 'amp_phase' };
    case 'osc_wien':
    case 'osc_lc':
      return { curveKind: 'osc_wien_bode', waveformKind: 'amp_phase' };
    case 'osc_nonsine':
      return { curveKind: 'osc_nonsine_wave', waveformKind: 'osc_square_tri' };
    case 'power_ocl':
      return { curveKind: 'power_ocl_eff', waveformKind: 'class_b_crossover' };
    case 'psu_cascade':
      return { curveKind: 'psu_4stage', waveformKind: 'psu_ripple' };
  }
}

function buildMagnitudeBars(family: VisualCircuitFamily, p: ExtractedCircuitParams): MagnitudeBarItem[] {
  const bars: MagnitudeBarItem[] = [];

  // Impedance transformation comparison when Ri / Ro extracted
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

  // Voltage headroom when VCC and UCEQ extracted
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

  if (p.etaPct !== undefined || family === 'power_ocl') {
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
      note: 'Uom = 0.637 VCC 处',
    });
  }

  // Ensure every question has meaningful quantitative reference bars even for pure conceptual MCQs
  if (bars.length < 2) {
    if (family.startsWith('diode_')) {
      bars.push(
        { label: '硅管正向压降', valueText: '0.7 V', ratio: 0.7, tone: 'ink', note: '死区 0.5 V' },
        { label: '锗管正向压降', valueText: '0.2 V', ratio: 0.25, tone: 'gold', note: '死区 0.1 V' },
        { label: '常温热电压 UT', valueText: '26 mV', ratio: 0.14, tone: 'green', note: 'rd = UT / ID' },
      );
    } else if (family === 'bjt_cc' || family === 'fet_cd') {
      bars.push(
        { label: '输入电阻量级', valueText: '高阻缓冲', ratio: 0.92, tone: 'green', note: '几乎不取信号电流' },
        { label: '电压跟随增益', valueText: '0 < Au < 1', ratio: 0.82, tone: 'gold', note: '近似单位同相' },
        { label: '输出电阻量级', valueText: '低阻驱动', ratio: 0.18, tone: 'ink', note: '带载能力强' },
      );
    } else if (family === 'diff_amp') {
      bars.push(
        { label: '差模增益 |Aud|', valueText: '高增益放大', ratio: 0.9, tone: 'green', note: '有用信号通路' },
        { label: '共模增益 |Auc|', valueText: '趋近于 0', ratio: 0.12, tone: 'red', note: '恒流源强抑制' },
        { label: '共模抑制比 KCMR', valueText: '|Aud / Auc|', ratio: 0.96, tone: 'gold', note: '越大抗温漂越强' },
      );
    } else if (family === 'osc_wien') {
      bars.push(
        { label: '起振电压增益', valueText: 'Au ≥ 3', ratio: 0.85, tone: 'green', note: '1 + Rf/R1 ≥ 3' },
        { label: 'f0 处反馈系数', valueText: '|F| = 1/3', ratio: 0.33, tone: 'gold', note: 'φF = 0° 选频点' },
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
      if (cleaned.length >= 2) headings.push(cleaned.slice(0, 16));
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

  // Fallback domain-specific 4-step pipeline
  if (family.startsWith('fb_')) {
    return [
      { index: 1, tag: '步骤 1', title: '找反馈通路', detail: '分画直/交流通路' },
      { index: 2, tag: '步骤 2', title: '瞬时极性法', detail: '逐级追踪正负反馈' },
      { index: 3, tag: '步骤 3', title: '判四种组态', detail: '短路判压流·节点判串并' },
      { index: 4, tag: '步骤 4', title: '深度估算', detail: '虚短虚断求 Af ≈ 1/F' },
    ];
  }
  if (family.startsWith('bjt_') || family.startsWith('fet_')) {
    return [
      { index: 1, tag: '步骤 1', title: '画直流通路', detail: '电容开路求 Q 点' },
      { index: 2, tag: '步骤 2', title: '算微变参数', detail: '求 rbe 或 gm' },
      { index: 3, tag: '步骤 3', title: '列交流等效', detail: '电源与电容交流短路' },
      { index: 4, tag: '步骤 4', title: '算三大指标', detail: 'Au · Ri · 去 RL 算 Ro' },
    ];
  }
  if (family.startsWith('opamp_comp')) {
    return [
      { index: 1, tag: '步骤 1', title: '判工作区', detail: '开环或正反馈锁饱和' },
      { index: 2, tag: '步骤 2', title: '定输出钳位', detail: '±UZ 或 ±UOM' },
      { index: 3, tag: '步骤 3', title: '令 u+ = u-', detail: '求翻转门限 UT' },
      { index: 4, tag: '步骤 4', title: '画传输特性', detail: '标出高低电平与方向' },
    ];
  }
  if (family.startsWith('osc_')) {
    return [
      { index: 1, tag: '步骤 1', title: '判相位平衡', detail: '环路总相移 2nπ' },
      { index: 2, tag: '步骤 2', title: '验幅值条件', detail: '起振需 |AF| ≥ 1' },
      { index: 3, tag: '步骤 3', title: '算振荡频率', detail: '代入 R·C 或 L·C' },
      { index: 4, tag: '步骤 4', title: '查稳幅稳频', detail: '确定输出波形幅值' },
    ];
  }
  return [
    { index: 1, tag: '步骤 1', title: '识别电路拓扑', detail: '确定器件与工作区' },
    { index: 2, tag: '步骤 2', title: '建立等效模型', detail: '拆分直流与交流支路' },
    { index: 3, tag: '步骤 3', title: '列方程求解', detail: '对齐单位代入数值' },
    { index: 4, tag: '步骤 4', title: '复核极性量级', detail: '检验物理合理性' },
  ];
}

function buildFormulaChips(family: VisualCircuitFamily): Array<{ label: string; latex: string }> {
  switch (family) {
    case 'diode_zener':
      return [
        { label: '稳压条件', latex: 'I_{Z\\min} < I_Z < I_{Z\\max}' },
        { label: '限流电阻', latex: 'I_R = I_Z + I_L = \\dfrac{U_I - U_Z}{R}' },
      ];
    case 'diode_limiter':
    case 'diode_rectifier':
    case 'diode_pn':
      return [
        { label: '微变电阻', latex: 'r_d \\approx \\dfrac{26\\,\\mathrm{mV}}{I_D}' },
        { label: '桥式均值', latex: 'U_O = 0.9\\,U_2' },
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
    case 'fet_dmos':
    case 'fet_jfet':
      return [
        { label: '转移平方律', latex: 'i_D = I_{DSS}\\left(1 - \\dfrac{u_{GS}}{U_{GS(\\mathrm{off})}}\\right)^2' },
        { label: '共源增益', latex: '\\dot{A}_u = -g_m(R_d \\parallel R_L)' },
      ];
    case 'diff_amp':
      return [
        { label: '双出差模增益', latex: 'A_{ud} = -\\dfrac{\\beta R\'_L}{R_b + r_{be}}' },
        { label: '共模抑制比', latex: 'K_{\\mathrm{CMR}} = \\left|\\dfrac{A_{ud}}{A_{uc}}\\right|' },
      ];
    case 'fb_vs':
      return [
        { label: '深度估算', latex: 'A_{uf} \\approx \\dfrac{1}{F_{uu}}' },
        { label: '阻抗变化', latex: 'R_{if} = (1+AF)R_i,\\; R_{of} = \\dfrac{R_o}{1+AF}' },
      ];
    case 'fb_vp':
      return [
        { label: '深度估算', latex: 'A_{usf} \\approx -\\dfrac{R_f}{R_s}' },
        { label: '阻抗变化', latex: 'R_{if} = \\dfrac{R_i}{1+AF},\\; R_{of} = \\dfrac{R_o}{1+AF}' },
      ];
    case 'fb_cs':
      return [
        { label: '深度估算', latex: 'A_{uf} \\approx \\dfrac{R\'_L}{R_f}' },
        { label: '阻抗变化', latex: 'R_{if} = (1+AF)R_i,\\; R_{of} = (1+AF)R_o' },
      ];
    case 'fb_cp':
      return [
        { label: '深度估算', latex: 'A_{if} \\approx \\dfrac{1}{F_{ii}},\\; A_{uf} = \\dfrac{R_L}{R_1}' },
        { label: '阻抗变化', latex: 'R_{if} = \\dfrac{R_i}{1+AF},\\; R_{of} = (1+AF)R_o' },
      ];
    case 'fb_pos':
    case 'fb_dc':
      return [
        { label: '闭环通式', latex: '\\dot{A}_f = \\dfrac{\\dot{A}}{1 + \\dot{A}\\dot{F}}' },
        { label: '自激条件', latex: '\\dot{A}\\dot{F} = -1' },
      ];
    case 'opamp_comp_hyst':
      return [
        { label: '滞回门限', latex: 'U_{T\\pm} = \\pm \\dfrac{R_1}{R_1+R_2}U_Z' },
        { label: '回差宽度', latex: '\\Delta U_T = U_{T+} - U_{T-}' },
      ];
    case 'opamp_comp_single':
      return [{ label: '翻转判据', latex: 'u_+ = u_- \\Rightarrow U_T' }];
    case 'opamp_int_diff':
      return [
        { label: '反相积分', latex: 'u_O(t) = -\\dfrac{1}{RC}\\int u_I(t)\\,\\mathrm{d}t' },
        { label: '截止频率', latex: 'f_0 = \\dfrac{1}{2\\pi RC}' },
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
      return [
        { label: 'LC 谐振', latex: 'f_0 = \\dfrac{1}{2\\pi\\sqrt{LC}}' },
        { label: '三点式口诀', latex: '射同基反 · 余异' },
      ];
    case 'osc_nonsine':
      return [
        { label: '矩形波周期', latex: 'T = 2RC\\ln\\left(1 + \\dfrac{2R_1}{R_2}\\right)' },
        { label: '三角波幅值', latex: 'U_{om} = \\dfrac{R_1}{R_2}U_Z' },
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
  const { family, label } = classifyFamily(input);
  const params = extractParams(input.stemMarkdown, input.answerMarkdown);
  const signalFlow = buildSignalFlow(family, params);
  const equivModel = buildEquivModel(family, params);
  const { curveKind, waveformKind } = mapCurveAndWaveform(family);
  const feedbackImpact = buildFeedbackImpact(family);
  const magnitudeBars = buildMagnitudeBars(family, params);
  const flowSteps = buildFlowSteps(input, family);
  const formulaChips = buildFormulaChips(family);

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
