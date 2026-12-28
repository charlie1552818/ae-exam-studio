export type CramTier = 'S' | 'A' | 'B';
export type CramChapterId = 'all' | 'ch1' | 'ch2' | 'ch3' | 'ch4' | 'ch5' | 'ch6' | 'ch7' | 'ch8' | 'ch9';

export interface CramConstantRow {
  id: string;
  chapterId: Exclude<CramChapterId, 'all'> | 'all';
  tier: CramTier;
  group: 'constants' | 'units' | 'db' | 'power';
  item: string;
  value: string;
  note: string;
}

export interface CramFormulaItem {
  id: string;
  chapterId: Exclude<CramChapterId, 'all'>;
  tier: CramTier;
  title: string;
  formula: string;
  condition: string;
  shortcut: string;
  linkedProblemId?: string;
}

export interface CramConclusionItem {
  id: string;
  chapterId: Exclude<CramChapterId, 'all'>;
  tier: CramTier;
  tag: string;
  cue: string;
  conclusion: string;
  why: string;
}

export interface CramTemplateItem {
  id: string;
  chapterId: Exclude<CramChapterId, 'all'>;
  tier: CramTier;
  examWeight: string;
  title: string;
  trigger: string;
  steps: string[];
  mustCheck: string;
  linkedProblemId?: string;
}

export interface CramMatrixTable {
  id: string;
  chapterId: Exclude<CramChapterId, 'all'> | 'all';
  tier: CramTier;
  title: string;
  subtitle: string;
  headers: string[];
  rows: string[][];
}

export interface CramTrapItem {
  id: string;
  chapterId: Exclude<CramChapterId, 'all'>;
  tier: CramTier;
  title: string;
  wrong: string;
  right: string;
}

export const CRAM_CHAPTER_OPTIONS: Array<{ id: CramChapterId; label: string; shortLabel: string }> = [
  { id: 'all', label: '全 9 章总览', shortLabel: '全书' },
  { id: 'ch5', label: '★ 第5章 负反馈（30分）', shortLabel: '★第5章' },
  { id: 'ch1', label: '第1章 二极管', shortLabel: '第1章' },
  { id: 'ch2', label: '第2章 BJT放大', shortLabel: '第2章' },
  { id: 'ch3', label: '第3章 场效应管', shortLabel: '第3章' },
  { id: 'ch4', label: '第4章 差分与运放', shortLabel: '第4章' },
  { id: 'ch6', label: '第6章 运放应用', shortLabel: '第6章' },
  { id: 'ch7', label: '第7章 波形发生', shortLabel: '第7章' },
  { id: 'ch8', label: '第8章 功率放大', shortLabel: '第8章' },
  { id: 'ch9', label: '第9章 直流电源', shortLabel: '第9章' },
];

// =========================================================================
// 1. 物理常数、黄金量级配对、分贝 dB 与整流/三端稳压速查
// =========================================================================
export const CRAM_CONSTANTS_AND_UNITS: CramConstantRow[] = [
  // A. 物理常数与默认值
  {
    id: 'cu-ut',
    chapterId: 'ch1',
    tier: 'S',
    group: 'constants',
    item: '常温热电压 $U_T$',
    value: '$U_T = \\dfrac{kT}{q} \\approx 26\\,\\mathrm{mV}$',
    note: '室温 $300\\,\\mathrm{K}$ 默认值；直接用于 $r_d = U_T/I_D$ 和 $r_{be}$ 计算',
  },
  {
    id: 'cu-si',
    chapterId: 'ch1',
    tier: 'S',
    group: 'constants',
    item: '硅管标准压降（二极管 / BJT）',
    value: '死区 $0.5\\,\\mathrm{V}$ · 正向 $U_D / U_{BEQ} = 0.7\\,\\mathrm{V}$ · 饱和 $U_{CES} = 0.3\\,\\mathrm{V}$',
    note: '题干未说明材料时默认硅管；部分题给 $U_{BEQ}=0.6\\,\\mathrm{V}$ 按题干走',
  },
  {
    id: 'cu-ge',
    chapterId: 'ch1',
    tier: 'S',
    group: 'constants',
    item: '锗管标准压降（二极管 / BJT）',
    value: '死区 $0.1\\,\\mathrm{V}$ · 正向 $U_D / U_{BEQ} = 0.2\\,\\mathrm{V}$ · 饱和 $U_{CES} = 0.1\\,\\mathrm{V}$',
    note: '三电极电位差约 $0.2\\sim 0.3\\,\\mathrm{V}$ 秒判锗管，$0.6\\sim 0.7\\,\\mathrm{V}$ 秒判硅管',
  },
  {
    id: 'cu-temp',
    chapterId: 'ch1',
    tier: 'S',
    group: 'constants',
    item: 'PN 结温度变化铁律',
    value: '$T\\uparrow 1^\\circ\\mathrm{C} \\Rightarrow U_D\\downarrow 2\\sim 2.5\\,\\mathrm{mV}$；$T\\uparrow 10^\\circ\\mathrm{C} \\Rightarrow I_S, I_{CBO}\\times 2$',
    note: '升温导致 $U_{BE}\\downarrow$、$I_{CBO}\\uparrow$、$\\beta\\uparrow$，三者同向推高 $I_{CQ}$（热失控根源）',
  },
  {
    id: 'cu-rbb',
    chapterId: 'ch2',
    tier: 'S',
    group: 'constants',
    item: 'BJT 基区体电阻 $r_{bb\'}$',
    value: '未给时默认 $r_{bb\'} = 200\\,\\Omega$（偶见 $300\\,\\Omega$）',
    note: '代入 $r_{be}$ 时务必统一为 $\\Omega$，最终结果除以 $1000$ 转为 $\\mathrm{k\\Omega}$',
  },
  {
    id: 'cu-math',
    chapterId: 'all',
    tier: 'S',
    group: 'constants',
    item: '考场高频工程无理数',
    value: '$\\sqrt{2}\\approx 1.414$ · $\\dfrac{1}{\\sqrt{2}}\\approx 0.707$ · $\\dfrac{1}{2\\pi}\\approx 0.1592$ · $\\dfrac{\\pi}{4}\\approx 78.5\\%$ · $\\ln 3\\approx 1.099$',
    note: '$\\dfrac{2}{\\pi}\\approx 0.637$（OCL 最坏管耗幅值比）；$\\dfrac{1}{\\pi^2}\\approx 0.101\\Rightarrow P_{T1\\max}\\approx 0.2 P_{om}$',
  },
  {
    id: 'cu-50hz',
    chapterId: 'ch9',
    tier: 'A',
    group: 'constants',
    item: '市电工频参数',
    value: '$f = 50\\,\\mathrm{Hz}$ · $T = 20\\,\\mathrm{ms}$ · 半周期 $\\dfrac{T}{2} = 10\\,\\mathrm{ms}$ · $\\omega = 100\\pi \\approx 314\\,\\mathrm{rad/s}$',
    note: '桥式电容滤波条件 $R_L C \\ge (3\\sim 5)\\dfrac{T}{2} = 30\\sim 50\\,\\mathrm{ms}$',
  },
  {
    id: 'cu-led-zener',
    chapterId: 'ch1',
    tier: 'S',
    group: 'constants',
    item: '特种二极管工作区铁律',
    value: '稳压管：**反向击穿区** · 发光管(LED)：**正向导通区**($1.5\\sim 3\\,\\mathrm{V}$) · 光电管：**反向截止区**',
    note: '选择/判断必考送分题，稳压管和发光管均须串联限流电阻',
  },

  // B. 黄金单位配对与 10^3 防错换算
  {
    id: 'cu-v-kohm',
    chapterId: 'all',
    tier: 'S',
    group: 'units',
    item: '常规欧姆量级配对',
    value: '$\\dfrac{\\mathrm{V}}{\\mathrm{k\\Omega}} = \\mathrm{mA}$ · $\\dfrac{\\mathrm{mV}}{\\mathrm{k\\Omega}} = \\mu\\mathrm{A}$ · $\\dfrac{\\mathrm{V}}{\\mathrm{M\\Omega}} = \\mu\\mathrm{A}$',
    note: '静态算 $I_{BQ}$ 常用 $\\mu\\mathrm{A}$、$I_{CQ}$ 常用 $\\mathrm{mA}$，列式前先对齐 $\\mathrm{k\\Omega}/\\mathrm{mA}/\\mathrm{V}$',
  },
  {
    id: 'cu-ms-kohm',
    chapterId: 'ch3',
    tier: 'S',
    group: 'units',
    item: '场效应管跨导 $g_m$ 黄金无量纲配对',
    value: '$1\\,\\mathrm{mS} \\times 1\\,\\mathrm{k\\Omega} = 10^{-3}\\,\\mathrm{S} \\times 10^3\\,\\Omega = 1$（无量纲！）',
    note: '算 $A_u = -g_m R\'_L$ 时直接用 $\\mathrm{mS} \\times \\mathrm{k\\Omega}$ 得电压放大倍数；$1/g_m(\\mathrm{mS}) = \\mathrm{k\\Omega}$',
  },
  {
    id: 'cu-mv-ma',
    chapterId: 'ch2',
    tier: 'S',
    group: 'units',
    item: '$r_d$ 与 $r_{be}$ 单位陷阱（$\\Omega \\leftrightarrow \\mathrm{k\\Omega}$）',
    value: '$\\dfrac{26\\,\\mathrm{mV}}{I_{EQ}(\\mathrm{mA})} = \\Omega$（非 $\\mathrm{k\\Omega}$！）',
    note: '例：$I_{EQ}=2\\,\\mathrm{mA}, \\beta=50 \\Rightarrow r_{be} = 200 + 51\\times 13 = 863\\,\\Omega = 0.863\\,\\mathrm{k\\Omega}$',
  },
  {
    id: 'cu-rc-ms',
    chapterId: 'ch7',
    tier: 'S',
    group: 'units',
    item: '$RC$ 时间常数秒算表（$\\mathrm{Hz}/\\mathrm{kHz}/\\mathrm{MHz}$）',
    value: '$\\mathrm{k\\Omega}\\cdot\\mu\\mathrm{F}=\\mathrm{ms}$ · $\\mathrm{k\\Omega}\\cdot\\mathrm{nF}=\\mu\\mathrm{s}$ · $\\mathrm{k\\Omega}\\cdot\\mathrm{pF}=\\mathrm{ns}$ · $\\mathrm{M\\Omega}\\cdot\\mu\\mathrm{F}=\\mathrm{s}$',
    note: '频点秒算：$f_0 = \\dfrac{1}{2\\pi RC} \\approx \\dfrac{159.2}{R(\\mathrm{k\\Omega})C(\\mu\\mathrm{F})}\\,\\mathrm{Hz}$（换 $\\mathrm{nF}$ 单位变 $\\mathrm{kHz}$，换 $\\mathrm{pF}$ 变 $\\mathrm{MHz}$）',
  },
  {
    id: 'cu-lc',
    chapterId: 'ch7',
    tier: 'A',
    group: 'units',
    item: '$LC$ 谐振数量级配对',
    value: '$1\\,\\mathrm{mH}\\cdot 1\\,\\mu\\mathrm{F} \\Rightarrow f_0 \\approx 5.03\\,\\mathrm{kHz}$ · $1\\,\\mu\\mathrm{H}\\cdot 1\\,\\mathrm{pF} \\Rightarrow f_0 \\approx 159.2\\,\\mathrm{MHz}$',
    note: '记住 $1\\,\\mathrm{mH}=10^{-3}\\,\\mathrm{H}$、$1\\,\\mu\\mathrm{H}=10^{-6}\\,\\mathrm{H}$、$1\\,\\mu\\mathrm{F}=10^{-6}\\,\\mathrm{F}$、$1\\,\\mathrm{nF}=10^{-9}\\,\\mathrm{F}$、$1\\,\\mathrm{pF}=10^{-12}\\,\\mathrm{F}$',
  },
  {
    id: 'cu-sr',
    chapterId: 'ch4',
    tier: 'A',
    group: 'units',
    item: '运放压摆率 $S_R$ 与满功率带宽 $f_M$',
    value: '$1\\,\\mathrm{V/\\mu s} = 10^6\\,\\mathrm{V/s}$；$f_M = \\dfrac{S_R}{2\\pi U_{om}}$',
    note: '大信号不失真最高频率看 $f_M$，小信号带宽看增益带宽积 $\\mathrm{GBW} = |A_{um}|f_H = f_T$',
  },

  // C. 分贝 dB 速查
  {
    id: 'cu-db-def',
    chapterId: 'ch4',
    tier: 'S',
    group: 'db',
    item: '电压/电流/$K_{\\mathrm{CMR}}$ vs 功率分贝公式',
    value: '电压/电流/$K_{\\mathrm{CMR}}$：$20\\lg|A|$；功率：$10\\lg A_p$',
    note: '两级级联总分贝增益 = 各级分贝增益相加：$L_{\\mathrm{总}} = L_1 + L_2$',
  },
  {
    id: 'cu-db-3',
    chapterId: 'ch2',
    tier: 'S',
    group: 'db',
    item: '$-3\\,\\mathrm{dB}$ 截止频率定义点',
    value: '$-3\\,\\mathrm{dB} \\leftrightarrow |A_u| = \\dfrac{|A_{um}|}{\\sqrt{2}} \\approx 0.707|A_{um}|$（功率降至 $\\dfrac{1}{2}$）',
    note: '$+3\\,\\mathrm{dB} \\leftrightarrow \\sqrt{2}\\approx 1.414$；$+6\\,\\mathrm{dB} \\leftrightarrow 2$；$-6\\,\\mathrm{dB} \\leftrightarrow 0.5$；$+10\\,\\mathrm{dB} \\leftrightarrow 3.162$',
  },
  {
    id: 'cu-db-dec',
    chapterId: 'ch4',
    tier: 'S',
    group: 'db',
    item: '整数倍 $20\\,\\mathrm{dB}$ 阶梯速背',
    value: '$20\\,\\mathrm{dB}=10$ · $40\\,\\mathrm{dB}=10^2$ · $60\\,\\mathrm{dB}=10^3$ · $80\\,\\mathrm{dB}=10^4$ · $100\\,\\mathrm{dB}=10^5$ · $120\\,\\mathrm{dB}=10^6$',
    note: '反向推算超快：例 $K_{\\mathrm{CMR}} = 86\\,\\mathrm{dB} = 80+6\\,\\mathrm{dB} \\Rightarrow 2\\times 10^4$',
  },
  {
    id: 'cu-bode',
    chapterId: 'ch2',
    tier: 'A',
    group: 'db',
    item: '波特图衰减斜率与相移铁律',
    value: '单极点 $-20\\,\\mathrm{dB/dec} = -6\\,\\mathrm{dB/oct}$，相移 $-45^\\circ$($f_H$)至 $-90^\\circ$；$n$ 阶乘 $n$',
    note: '三级共射高频总附加相移可达 $-270^\\circ$，必过 $-180^\\circ$，故三级直耦最易产生高频自激',
  },

  // D. 整流滤波与三端稳压器速查
  {
    id: 'cu-rect-coeff',
    chapterId: 'ch9',
    tier: 'S',
    group: 'power',
    item: '单相整流/电容滤波电压系数（$U_2$ 为二次有效值）',
    value: '半波 $0.45U_2$ · 全波/桥式无滤波 $0.9U_2$ · 桥式电容滤波满载 $1.2U_2$ · 空载 $\\sqrt{2}U_2$',
    note: '桥式选管：$I_D = 0.5 I_o$，最高反压 $U_{RM} = \\sqrt{2}U_2$（全波中心抽头反压翻倍为 $2\\sqrt{2}U_2$）',
  },
  {
    id: 'cu-7879',
    chapterId: 'ch9',
    tier: 'S',
    group: 'power',
    item: '三端集成稳压器型号速读',
    value: '`78XX` 输出 $+\\mathrm{XX}\\,\\mathrm{V}$ · `79XX` 输出 $-\\mathrm{XX}\\,\\mathrm{V}$ · `LM317` $U_o=1.25(1+R_2/R_1)$',
    note: '例：`CW7915` 输出 **$-15\\,\\mathrm{V}$**，`CW7812` 输出 $+12\\,\\mathrm{V}$；最小压差 $|U_I-U_O|\\ge 2\\sim 3\\,\\mathrm{V}$',
  },
];

// =========================================================================
// 2. 全 9 章核心必背公式（41 条，按章梳理，遮挡模式下可隐藏公式自测）
// =========================================================================
export const CRAM_FORMULAS: CramFormulaItem[] = [
  // Ch1
  {
    id: 'f-ch1-rd',
    chapterId: 'ch1',
    tier: 'S',
    title: '二极管微变小信号动态电阻',
    formula: '$r_d \\approx \\dfrac{U_T}{I_{DQ}} = \\dfrac{26\\,\\mathrm{mV}}{I_{DQ}(\\mathrm{mA})}$',
    condition: '仅适用于正向偏置静态工作点附近的小信号交流分析',
    shortcut: '静态电流 $I_{DQ}$ 越大，$r_d$ 越小（非线性电阻随 Q 点变化）',
    linkedProblemId: 'prob-ch1-1',
  },
  {
    id: 'f-ch1-zener-r',
    chapterId: 'ch1',
    tier: 'S',
    title: '稳压管串联限流电阻 $R$ 取值范围',
    formula: '$\\dfrac{U_{I\\max} - U_Z}{I_{Z\\max} + I_{L\\min}} \\le R \\le \\dfrac{U_{I\\min} - U_Z}{I_{Z\\min} + I_{L\\max}}$',
    condition: '确保电网波动和负载变化时始终满足 $I_{Z\\min} \\le I_Z \\le I_{Z\\max}$',
    shortcut: '记忆口诀：「上限看最惨（最小输入配最大负载），下限看最满（最大输入配最小负载）」',
    linkedProblemId: 'prob-ch1-2',
  },
  {
    id: 'f-ch1-shockley',
    chapterId: 'ch1',
    tier: 'B',
    title: 'PN 结肖克莱伏安方程',
    formula: '$i_D = I_S\\left(\\mathrm{e}^{\\frac{u_D}{U_T}} - 1\\right)$',
    condition: '正偏 $u_D \\gg U_T$ 时 $i_D \\approx I_S \\mathrm{e}^{u_D/U_T}$；反偏时 $i_D \\approx -I_S$',
    shortcut: '对 $u_D$ 求导即得动态电导 $\\dfrac{1}{r_d} = \\dfrac{I_D}{U_T}$',
  },

  // Ch2
  {
    id: 'f-ch2-bjt-cur',
    chapterId: 'ch2',
    tier: 'S',
    title: 'BJT 放大区电流分配与 $\\alpha, \\beta$ 换算',
    formula: '$I_C = \\beta I_B$，$I_E = I_B + I_C = (1+\\beta)I_B$；$\\alpha = \\dfrac{\\beta}{1+\\beta}$，$\\beta = \\dfrac{\\alpha}{1-\\alpha}$',
    condition: '放大区条件：发射结正偏、集电结反偏（NPN：$U_C > U_B > U_E$）',
    shortcut: '若考穿透电流：$I_{CEO} = (1+\\beta)I_{CBO}$，全电流 $I_C = \\beta I_B + I_{CEO}$',
    linkedProblemId: 'prob-ch2-1',
  },
  {
    id: 'f-ch2-rbe',
    chapterId: 'ch2',
    tier: 'S',
    title: 'BJT 微变输入电阻 $r_{be}$ 必背式',
    formula: '$r_{be} = r_{bb\'} + (1+\\beta)\\dfrac{U_T}{I_{EQ}} = 200\\,\\Omega + (1+\\beta)\\dfrac{26\\,\\mathrm{mV}}{I_{EQ}(\\mathrm{mA})}$',
    condition: '小信号低频 h 参数等效模型第一步必算量',
    shortcut: '算出来是 $\\Omega$！除以 $1000$ 变成 $\\mathrm{k\\Omega}$ 再和 $R_b, R_c, R_L$ 混算',
    linkedProblemId: 'prob-ch2-3',
  },
  {
    id: 'f-ch2-ce',
    chapterId: 'ch2',
    tier: 'S',
    title: '基本共射放大电路（CE）四大动态指标',
    formula: '$A_u = -\\dfrac{\\beta R\'_L}{r_{be}}$，$A_{us} = \\dfrac{R_i}{R_i+R_s}A_u$，$R_i = R_b \\parallel r_{be}$，$R_o = R_c$',
    condition: '其中 $R\'_L = R_c \\parallel R_L$；分压偏置时 $R_b = R_{b1} \\parallel R_{b2}$',
    shortcut: '负号代表反相 $180^\\circ$；求源电压增益 $A_{us}$ 千万别漏分压比 $\\dfrac{R_i}{R_i+R_s}$！',
    linkedProblemId: 'prob-ch2-3',
  },
  {
    id: 'f-ch2-ce-re',
    chapterId: 'ch2',
    tier: 'S',
    title: '带未旁路射极电阻 $R_e$（撤去 $C_e$）共射公式',
    formula: '$A_u = -\\dfrac{\\beta R\'_L}{r_{be} + (1+\\beta)R_e} \\approx -\\dfrac{R\'_L}{R_e}$，$R_i = R_{b1}\\parallel R_{b2}\\parallel [r_{be}+(1+\\beta)R_e]$，$R_o = R_c$',
    condition: '电流串联交流负反馈典型电路，高频考「撤去 $C_e$ 后的变化」',
    shortcut: '撤去 $C_e$ 后：$|A_u|$ 大幅下降但稳定性大增，$R_i$ 显著增大，$R_o$ 不变，静态 Q 点完全不变！',
    linkedProblemId: 'prob-ch2-3',
  },
  {
    id: 'f-ch2-cc',
    chapterId: 'ch2',
    tier: 'S',
    title: '共集放大（射极输出器 / 射随器 CC）四大指标',
    formula: '$A_u = \\dfrac{(1+\\beta)R\'_L}{r_{be}+(1+\\beta)R\'_L} \\approx 1$，$R_i = R_b \\parallel [r_{be}+(1+\\beta)R\'_L]$，$R_o = R_e \\parallel \\dfrac{r_{be}+R\'_s}{1+\\beta}$',
    condition: '$R\'_L = R_e \\parallel R_L$，$R\'_s = R_s \\parallel R_b$（折算规则：基极看射极乘 $1+\\beta$，射极看基极除 $1+\\beta$）',
    shortcut: '同相、电压跟随（略小于 1）、输入电阻极大、输出电阻极小，专作缓冲/输入/输出级',
    linkedProblemId: 'prob-ch2-4',
  },
  {
    id: 'f-ch2-cb',
    chapterId: 'ch2',
    tier: 'A',
    title: '共基放大电路（CB）四大指标',
    formula: '$A_u = +\\dfrac{\\beta R\'_L}{r_{be}}$，$R_i = R_e \\parallel \\dfrac{r_{be}}{1+\\beta} \\approx \\dfrac{r_{be}}{1+\\beta}$，$R_o = R_c$',
    condition: '基极交流接地，发射极输入、集电极输出',
    shortcut: '与共射幅值相等但**同相**、$R_i$ 极小、高频特性极好（无密勒倍增效应）',
    linkedProblemId: 'prob-ch2-4',
  },
  {
    id: 'f-ch2-multi',
    chapterId: 'ch2',
    tier: 'S',
    title: '多级放大电路动态级联法则',
    formula: '$A_u = A_{u1}\\cdot A_{u2}\\cdots A_{un}$，$R_i = R_{i1}$，$R_o = R_{on}$',
    condition: '计算前级增益 $A_{uk}$ 时，必须把后级输入电阻 $R_{i(k+1)}$ 并联作前级负载 $R\'_{Lk} = R_{ck} \\parallel R_{i(k+1)}$',
    shortcut: '计算最后一级 $R_o$ 时，信号源置零并把前级输出电阻 $R_{o(n-1)}$ 当作末级信号源内阻',
    linkedProblemId: 'prob-ch3-2',
  },
  {
    id: 'f-ch2-freq',
    chapterId: 'ch2',
    tier: 'A',
    title: '截止频率与增益带宽积',
    formula: '$f_L \\approx \\dfrac{1}{2\\pi R_{\\mathrm{eq}} C}$；$f_T = \\beta_0 f_\\beta$；多级 $f_{H\\mathrm{总}} < \\min(f_{Hk})$，$f_{L\\mathrm{总}} > \\max(f_{Lk})$',
    condition: '耦合/旁路电容决定下限 $f_L$，结电容决定上限 $f_H$；$R_{\\mathrm{eq}}$ 为电容两端戴维南等效电阻',
    shortcut: '级联级数越多，总通频带越**窄**；增大耦合/旁路电容 $C$ 可降低 $f_L$、改善低频响应',
    linkedProblemId: 'prob-ch2-5',
  },

  // Ch3
  {
    id: 'f-ch3-jfet',
    chapterId: 'ch3',
    tier: 'S',
    title: 'JFET / 耗尽型 MOSFET 转移方程与跨导',
    formula: '$i_D = I_{DSS}\\left(1 - \\dfrac{u_{GS}}{U_{GS(\\mathrm{off})}}\\right)^2$，$g_m = -\\dfrac{2I_{DSS}}{U_{GS(\\mathrm{off})}}\\left(1 - \\dfrac{u_{GSQ}}{U_{GS(\\mathrm{off})}}\\right)$',
    condition: '恒流区条件（N 沟道 JFET）：$U_{GS(\\mathrm{off})} < u_{GS} \\le 0$ 且 $u_{DS} \\ge u_{GS} - U_{GS(\\mathrm{off})}$',
    shortcut: '也可以写成 $g_m = \\dfrac{2}{\\left|U_{GS(\\mathrm{off})}\\right|}\\sqrt{I_{DSS} I_{DQ}}$，直接代 $I_{DQ}$ 不容易搞错符号',
    linkedProblemId: 'prob-ch3-1',
  },
  {
    id: 'f-ch3-emos',
    chapterId: 'ch3',
    tier: 'S',
    title: '增强型 MOSFET 转移方程与跨导',
    formula: '$i_D = K\\left(u_{GS} - U_{GS(\\mathrm{th})}\\right)^2$（或 $I_{DO}\\left(\\frac{u_{GS}}{U_{GS(\\mathrm{th})}}-1\\right)^2$），$g_m = 2\\sqrt{K I_{DQ}}$',
    condition: '恒流区条件（N 沟道增强型）：$u_{GS} > U_{GS(\\mathrm{th})}$ 且 $u_{DS} \\ge u_{GS} - U_{GS(\\mathrm{th})}$',
    shortcut: '增强型 MOSFET **只能用分压式偏置**，绝不能用自给偏压！',
    linkedProblemId: 'prob-ch3-1',
  },
  {
    id: 'f-ch3-cs',
    chapterId: 'ch3',
    tier: 'S',
    title: '共源放大电路（CS）动态指标',
    formula: '$A_u = -g_m R\'_L$（未旁路 $R_s$：$A_u = -\\dfrac{g_m R\'_L}{1+g_m R_s}$），$R_i = R_{g3}+R_{g1}\\parallel R_{g2}$，$R_o = R_d \\parallel r_{ds} \\approx R_d$',
    condition: '$R\'_L = R_d \\parallel R_L$，栅源微变开路（$i_g=0$）',
    shortcut: '记住 $\\mathrm{mS}\\times\\mathrm{k\\Omega}=1$；若无 $R_{g3}$，分压偏置的 $R_i = R_{g1}\\parallel R_{g2}$',
    linkedProblemId: 'prob-ch3-2',
  },
  {
    id: 'f-ch3-cd',
    chapterId: 'ch3',
    tier: 'A',
    title: '共漏放大（源极跟随器 CD）动态指标',
    formula: '$A_u = \\dfrac{g_m R\'_L}{1 + g_m R\'_L} \\approx 1$，$R_o = R_s \\parallel \\dfrac{1}{g_m}$',
    condition: '$R\'_L = R_s \\parallel R_L$',
    shortcut: '与 BJT 射随器类比记忆：$1/g_m$ 对应 $r_{be}/(1+\\beta)$，单位直接是 $\\mathrm{k\\Omega}$（$g_m$ 取 $\\mathrm{mS}$）',
  },

  // Ch4
  {
    id: 'f-ch4-decomp',
    chapterId: 'ch4',
    tier: 'S',
    title: '差模信号与共模信号分解还原',
    formula: '$u_{id} = u_{i1} - u_{i2}$，$u_{ic} = \\dfrac{u_{i1} + u_{i2}}{2}$；$u_{i1} = u_{ic} + \\dfrac{1}{2}u_{id}$，$u_{i2} = u_{ic} - \\dfrac{1}{2}u_{id}$',
    condition: '任意两输入端电压都可唯一分解为差模与共模分量之和',
    shortcut: '单端输入（令 $u_{i2}=0$）：$u_{id}=u_{i1}$，$u_{ic}=\\dfrac{1}{2}u_{i1}$；总输出 $u_o = A_{ud}u_{id} + A_{uc}u_{ic}$',
    linkedProblemId: 'prob-ch4-1',
  },
  {
    id: 'f-ch4-q',
    chapterId: 'ch4',
    tier: 'S',
    title: '长尾式差分放大静态工作点（对称双管）',
    formula: '$I_{EQ1} = I_{EQ2} \\approx \\dfrac{V_{EE} - U_{BEQ}}{2R_e}$（恒流源偏置：$I_{EQ} = \\dfrac{I_0}{2}$），$U_{CQ} = V_{CC} - I_{CQ}R_c$',
    condition: '双管完全对称且 $I_{BQ}R_b \\ll V_{EE}$，忽略基极电阻压降',
    shortcut: '别漏分母的 **$2$**！因为 $R_e$ 流过两管发射极电流之和 $I_{E1}+I_{E2} = 2I_{EQ}$',
    linkedProblemId: 'prob-ch4-2',
  },
  {
    id: 'f-ch4-dd',
    chapterId: 'ch4',
    tier: 'S',
    title: '差分放大 · 双端输入双端输出（双入双出）',
    formula: '$A_{ud} = -\\dfrac{\\beta(R_c \\parallel \\frac{1}{2}R_L)}{R_b + r_{be}}$，$A_{uc} = 0$，$K_{\\mathrm{CMR}} = \\infty$，$R_{id} = 2(R_b + r_{be})$，$R_o = 2R_c$',
    condition: '左右电路完全对称；空载时 $R_L = \\infty$ 则分子为 $\\beta R_c$',
    shortcut: '双端输出半电路负载折半为 $\\dfrac{1}{2}R_L$，输出电阻为 $2R_c$，差模输入电阻恒为 $2(R_b+r_{be})$',
    linkedProblemId: 'prob-ch4-2',
  },
  {
    id: 'f-ch4-ds',
    chapterId: 'ch4',
    tier: 'S',
    title: '差分放大 · 双端输入单端输出（双入单出，最常考大题！）',
    formula: '$A_{ud} = \\mp\\dfrac{\\beta(R_c \\parallel R_L)}{2(R_b + r_{be})}$，$A_{uc} = -\\dfrac{\\beta(R_c \\parallel R_L)}{R_b + r_{be} + 2(1+\\beta)R_e}$，$K_{\\mathrm{CMR}} = \\left|\\dfrac{A_{ud}}{A_{uc}}\\right|$，$R_o = R_c$',
    condition: '从 $T_1$ 集电极输出取负号，从 $T_2$ 集电极输出取正号；恒流源替代 $R_e$ 时 $R_e \\to \\infty \\Rightarrow A_{uc} \\to 0$',
    shortcut: '三大必查：① $A_{ud}$ 分母有 **$2$**；② $A_{uc}$ 分母有 **$2(1+\\beta)R_e$**；③ $K_{\\mathrm{CMR}}(\\mathrm{dB}) = 20\\lg|A_{ud}/A_{uc}|$',
    linkedProblemId: 'prob-ch4-2',
  },
  {
    id: 'f-ch4-cs',
    chapterId: 'ch4',
    tier: 'A',
    title: '镜像电流源与微电流源输出电流',
    formula: '镜像：$I_{C2} = \\dfrac{\\beta}{\\beta+2}I_R \\approx I_R = \\dfrac{V_{CC}-U_{BE}}{R}$；微电流源：$I_{C2}R_{e2} = U_T\\ln\\dfrac{I_R}{I_{C2}}$',
    condition: '两管特性完全匹配；微电流源可省去大电阻直接产生微安级电流',
    shortcut: '恒流源等效直流电阻不大（压降小）、交流动态电阻 $r_{ce}$ 极大（可使 $K_{\\mathrm{CMR}}$ 趋近无穷）',
  },

  // Ch5 · 30 分核心！
  {
    id: 'f-ch5-general',
    chapterId: 'ch5',
    tier: 'S',
    title: '★ 负反馈闭环增益基本式与深度负反馈近似',
    formula: '$\\dot{A}_f = \\dfrac{\\dot{A}}{1 + \\dot{A}\\dot{F}} \\xrightarrow{|1+\\dot{A}\\dot{F}|\\gg 1} \\dot{A}_f \\approx \\dfrac{1}{\\dot{F}}$',
    condition: '$1+\\dot{A}\\dot{F}$ 为反馈深度；$|1+\\dot{A}\\dot{F}| > 1$ 为负反馈，$|1+\\dot{A}\\dot{F}| < 1$ 为正反馈',
    shortcut: '深度负反馈下闭环增益**几乎只取决于反馈网络参数**，与放大管 $\\beta, r_{be}$ 等无关！',
    linkedProblemId: 'prob-ch5-2',
  },
  {
    id: 'f-ch5-vs',
    chapterId: 'ch5',
    tier: 'S',
    title: '★ 电压串联深度负反馈估算（最常考！）',
    formula: '$F_{uu} = \\dfrac{u_f}{u_o}$，利用 $u_i \\approx u_f$（虚短）得：$A_{uf} = \\dfrac{u_o}{u_i} \\approx \\dfrac{1}{F_{uu}} = 1 + \\dfrac{R_f}{R_1}$',
    condition: '净输入电压 $u_{id} = u_i - u_f \\approx 0 \\Rightarrow u_f \\approx u_i$（串联比较电压）',
    shortcut: '经典分压反馈网络：$u_f = \\dfrac{R_1}{R_1+R_f}u_o \\Rightarrow A_{uf} \\approx 1 + \\dfrac{R_f}{R_1}$（必 $>1$ 且同相）',
    linkedProblemId: 'prob-ch5-2',
  },
  {
    id: 'f-ch5-vp',
    chapterId: 'ch5',
    tier: 'S',
    title: '★ 电压并联深度负反馈估算',
    formula: '$F_{iu} = \\dfrac{i_f}{u_o} = -\\dfrac{1}{R_f}$，利用 $i_i \\approx i_f$（虚断 $i_{id}\\approx 0$）得：$R_{uf} = \\dfrac{u_o}{i_i} \\approx \\dfrac{1}{F_{iu}} = -R_f \\Rightarrow A_{usf} = \\dfrac{u_o}{u_s} \\approx -\\dfrac{R_f}{R_s}$',
    condition: '并联比较电流，$i_i = \\dfrac{u_s}{R_s}$（因输入节点近似虚地 $u_i \\approx 0$）',
    shortcut: '若反馈是 T 型网络，先求等效跨阻 $R_{\\mathrm{eq}} = R_1+R_2+\\dfrac{R_1 R_2}{R_3}$，直接套 $A_{usf} \\approx -\\dfrac{R_{\\mathrm{eq}}}{R_s}$',
    linkedProblemId: 'prob-ch5-4',
  },
  {
    id: 'f-ch5-cs',
    chapterId: 'ch5',
    tier: 'S',
    title: '★ 电流串联深度负反馈估算',
    formula: '$F_{ui} = \\dfrac{u_f}{i_o}$，利用 $u_i \\approx u_f$ 得：$G_{uf} = \\dfrac{i_o}{u_i} \\approx \\dfrac{1}{F_{ui}} \\Rightarrow A_{uf} = \\dfrac{u_o}{u_i} = G_{uf}\\cdot (\\pm R_L)$',
    condition: '输出端取样电流 $i_o$，负载 $R_L$ 接在集电极/漏极或运放回路中',
    shortcut: '先用 $u_i \\approx u_f = i_o R_f$（或 $i_o (R_f\\parallel R_e)$）写出 $i_o$ 与 $u_i$ 之比，再由 $u_o = \\pm i_o R_L$ 换回 $A_{uf}$！注意正负号！',
    linkedProblemId: 'prob-ch5-2',
  },
  {
    id: 'f-ch5-cp',
    chapterId: 'ch5',
    tier: 'S',
    title: '★ 电流并联深度负反馈估算',
    formula: '$F_{ii} = \\dfrac{i_f}{i_o}$，利用 $i_i \\approx i_f$ 得：$A_{if} = \\dfrac{i_o}{i_i} \\approx \\dfrac{1}{F_{ii}} = 1 + \\dfrac{R_f}{R_e} \\Rightarrow A_{usf} = \\dfrac{u_o}{u_s} = \\dfrac{\\pm i_o R_L}{i_i R_s}$',
    condition: '输入虚地故 $i_i \\approx u_s / R_s$；反馈电流 $i_f$ 按分流比从 $i_o$ 中取样',
    shortcut: '分流公式秒出：$i_f = \\dfrac{R_e}{R_e+R_f}i_o \\Rightarrow i_o = \\left(1+\\dfrac{R_f}{R_e}\\right)i_i$，再乘 $\\dfrac{\\pm R_L}{R_s}$ 得 $A_{usf}$',
    linkedProblemId: 'prob-ch5-4',
  },
  {
    id: 'f-ch5-perf',
    chapterId: 'ch5',
    tier: 'S',
    title: '★ 负反馈对阻抗、稳定性、通频带与失真的定量公式',
    formula: '$\\begin{aligned}&\\text{串：}R_{if}=(1+AF)R_i\\quad\\text{并：}R_{if}=\\dfrac{R_i}{1+AF}\\\\&\\text{压：}R_{of}=\\dfrac{R_o}{1+AF}\\quad\\text{流：}R_{of}=(1+AF)R_o\\\\&\\dfrac{\\mathrm{d}A_f}{A_f}=\\dfrac{1}{1+AF}\\dfrac{\\mathrm{d}A}{A}，\\;f_{Lf}=\\dfrac{f_L}{1+AF}，\\;f_{Hf}=(1+AF)f_H\\end{aligned}$',
    condition: '仅适用于交流负反馈；阻抗指**反馈环内**端口的输入/输出电阻',
    shortcut: '口诀：「串增并减输入阻，压降流升输出阻；稳增益、展频带、抑环内失真全是 $(1+AF)$ 倍！」',
    linkedProblemId: 'prob-ch5-6',
  },

  // Ch6
  {
    id: 'f-ch6-prop',
    chapterId: 'ch6',
    tier: 'S',
    title: '理想运放基本比例与跟随电路',
    formula: '反相：$u_o = -\\dfrac{R_f}{R_1}u_i$（$R_i=R_1$）；同相：$u_o = \\left(1+\\dfrac{R_f}{R_1}\\right)u_i$（$R_i=\\infty$）；跟随：$u_o=u_i$',
    condition: '深度负反馈线性区，满足虚短 $u_+=u_-$、虚断 $i_+=i_-=0$；平衡电阻 $R\' = R_1 \\parallel R_f$',
    shortcut: '加减法直接对反相/同相节点写 KCL 或叠加定理，永不背串正负号',
    linkedProblemId: 'prob-ch6-1',
  },
  {
    id: 'f-ch6-diff',
    chapterId: 'ch6',
    tier: 'S',
    title: '反相加法器与对称差分减法器',
    formula: '反相加法：$u_o = -R_f\\left(\\dfrac{u_{i1}}{R_1}+\\dfrac{u_{i2}}{R_2}\\right)$；对称减法（$\\dfrac{R_2}{R_1}=\\dfrac{R_4}{R_3}$）：$u_o = \\dfrac{R_2}{R_1}(u_{i2}-u_{i1})$',
    condition: '减法器若电阻不对称，直接用叠加定理：$u_o = -\\dfrac{R_2}{R_1}u_{i1} + \\left(1+\\dfrac{R_2}{R_1}\\right)\\dfrac{R_4}{R_3+R_4}u_{i2}$',
    shortcut: '记叠加通用式一劳永逸，哪怕题目故意给不对称电阻也能 10 秒写对！',
    linkedProblemId: 'prob-ch6-1',
  },
  {
    id: 'f-ch6-int',
    chapterId: 'ch6',
    tier: 'S',
    title: '反相积分与微分运算电路',
    formula: '积分：$u_o(t) = u_o(0) - \\dfrac{1}{RC}\\int_0^t u_i\\,\\mathrm{d}t$；微分：$u_o(t) = -RC\\dfrac{\\mathrm{d}u_i}{\\mathrm{d}t}$',
    condition: '输入恒定直流 $U_I$ 进积分器：$u_o(t) = u_o(0) - \\dfrac{U_I}{RC}t$（斜率为 $-U_I/RC$ 的直线，直至饱和 $\\pm U_{OM}$）',
    shortcut: '电容在反馈支路 = 积分器（通低频）；电容在输入支路 = 微分器（通高频）',
    linkedProblemId: 'prob-ch6-2',
  },
  {
    id: 'f-ch6-filter',
    chapterId: 'ch6',
    tier: 'A',
    title: '二阶压控电压源（VCVS）有源滤波器',
    formula: '特征频率 $f_0 = \\dfrac{1}{2\\pi RC}$，通带增益 $A_{uf} = 1 + \\dfrac{R_f}{R_1}$，品质因数 $Q = \\dfrac{1}{3 - A_{uf}}$',
    condition: '自激稳定边界条件：**$A_{uf} < 3$**（即 $R_f < 2R_1$）；巴特沃斯最平坦响应 $Q = 0.707 \\Rightarrow A_{uf} = 1.586$',
    shortcut: '和第 7 章文氏桥联动记：滤波要稳定 $A_{uf}<3$，文氏桥要起振 $A_{uf}>3$！',
  },
  {
    id: 'f-ch6-hyst',
    chapterId: 'ch6',
    tier: 'S',
    title: '滞回电压比较器阈值与回差公式',
    formula: '令 $u_+ = u_-$ 分别代入 $u_o = +U_Z$ 与 $-U_Z$；无参考对称型：$U_{T\\pm} = \\pm\\dfrac{R_1}{R_1+R_2}U_Z$，$\\Delta U_T = U_{T+}-U_{T-}$',
    condition: '运放工作在**正反馈非线性区**，仅在临界翻转瞬间有 $u_+ = u_-$',
    shortcut: '含参考电压 $U_{\\mathrm{REF}}$ 时用叠加写 $u_+ = \\dfrac{R_2}{R_1+R_2}U_{\\mathrm{REF}} + \\dfrac{R_1}{R_1+R_2}u_o$，再代 $u_o=\\pm U_Z$ 万无一失！',
    linkedProblemId: 'prob-ch6-3',
  },

  // Ch7
  {
    id: 'f-ch7-bark',
    chapterId: 'ch7',
    tier: 'S',
    title: '正弦波振荡巴克豪森条件',
    formula: '起振：$|\\dot{A}\\dot{F}| > 1$；稳幅平衡：$|\\dot{A}\\dot{F}| = 1$；相位平衡：$\\varphi_A + \\varphi_F = 2n\\pi$（正反馈）',
    condition: '直流先满足放大区，交流满足正反馈且环路增益略大于 1 才能可靠起振',
    shortcut: '没有外加输入信号仍能输出周期波形，靠的是选频网络对特定 $f_0$ 构成正反馈',
    linkedProblemId: 'prob-ch7-1',
  },
  {
    id: 'f-ch7-rc',
    chapterId: 'ch7',
    tier: 'S',
    title: 'RC 桥式（文氏电桥）正弦波振荡器',
    formula: '$f_0 = \\dfrac{1}{2\\pi RC}$，$\\dot{F}(f_0) = \\dfrac{1}{3}\\angle 0^\\circ$，起振条件：$A_{uf} = 1 + \\dfrac{R_f}{R_1} > 3 \\iff R_f > 2R_1$',
    condition: '适用中低频（$1\\,\\mathrm{Hz} \\sim 1\\,\\mathrm{MHz}$），靠热敏电阻/二极管非线性元件自动稳幅',
    shortcut: '必考陷阱：$A_{uf}>3$ 等价于 **$R_f > 2R_1$**，不是 $R_f > 3R_1$！',
    linkedProblemId: 'prob-ch7-1',
  },
  {
    id: 'f-ch7-lc',
    chapterId: 'ch7',
    tier: 'S',
    title: 'LC 三点式正弦波振荡频率',
    formula: '$f_0 = \\dfrac{1}{2\\pi\\sqrt{LC}}$；电容三点式 $C = \\dfrac{C_1 C_2}{C_1+C_2}$；电感三点式 $L = L_1 + L_2 + 2M$',
    condition: '相位平衡口诀：**「射同基反 / 源同栅反」**（发射极所接两电抗同性质，基-集间电抗异性质）',
    shortcut: '串联电容总容量变小（乘积除以和），电感同向耦合要加 $2M$（无互感则 $L_1+L_2$）',
    linkedProblemId: 'prob-ch7-1',
  },
  {
    id: 'f-ch7-rect',
    chapterId: 'ch7',
    tier: 'S',
    title: '矩形波与三角波发生器周期公式',
    formula: '对称矩形波：$T = 2RC\\ln\\left(1 + \\dfrac{2R_1}{R_2}\\right)$；滞回+积分三角波：$U_{om} = \\dfrac{R_1}{R_2}U_Z$，$T = \\dfrac{4R_1 R_3 C}{R_2}$',
    condition: '矩形波中 $R_1$ 接地、$R_2$ 接反馈组成滞回比较器（反馈系数 $B = \\dfrac{R_1}{R_1+R_2}$）；三角波中 $R_1$ 接积分输出 $u_o$、$R_2$ 接比较器输出 $u_{o1}$；若矩形波 $R_1=R_2$，则 $T = 2RC\\ln 3 \\approx 2.2RC$',
    shortcut: '万能推导防记反 $R_1/R_2$：永远是 $T = 2RC\\ln\\dfrac{1+B}{1-B}$，其中 $B = \\dfrac{U_{T+}}{U_Z}$ 为正反馈分压比！',
    linkedProblemId: 'prob-ch7-2',
  },

  // Ch8
  {
    id: 'f-ch8-ocl',
    chapterId: 'ch8',
    tier: 'S',
    title: '双电源互补对称功放（OCL）核心三式',
    formula: '$P_{om} = \\dfrac{(V_{CC}-U_{CES})^2}{2R_L} \\approx \\dfrac{V_{CC}^2}{2R_L}$，$P_{V\\max} = \\dfrac{2V_{CC}(V_{CC}-U_{CES})}{\\pi R_L} \\approx \\dfrac{2V_{CC}^2}{\\pi R_L}$，$\\eta_{\\max} = \\dfrac{\\pi}{4}\\cdot\\dfrac{V_{CC}-U_{CES}}{V_{CC}} \\approx 78.5\\%$',
    condition: '乙类或甲乙类双电源 $\\pm V_{CC}$ 推挽输出；一般输出幅值 $U_{om}$ 时 $P_o = \\dfrac{U_{om}^2}{2R_L}$，$P_V = \\dfrac{2V_{CC}U_{om}}{\\pi R_L}$',
    shortcut: '若题给 $U_{CES}$ 必须带 $(V_{CC}-U_{CES})$ 算，未给时直接用 $V_{CC}$ 理想近似',
    linkedProblemId: 'prob-ch8-1',
  },
  {
    id: 'f-ch8-select',
    chapterId: 'ch8',
    tier: 'S',
    title: 'OCL 单管最大管耗与安全选管三条件',
    formula: '$P_{T1\\max} \\approx 0.2\\,P_{om} = \\dfrac{V_{CC}^2}{\\pi^2 R_L}$（发生在 $U_{om} = \\dfrac{2}{\\pi}V_{CC} \\approx 0.64V_{CC}$）；选管：$U_{(BR)CEO} > 2V_{CC}$，$I_{CM} > \\dfrac{V_{CC}}{R_L}$，$P_{CM} > P_{T1\\max}$',
    condition: '切记单管最大管耗**不在**满功率输出处，而在 $0.64 V_{CC}$ 处！',
    shortcut: '背三个红线数：**$2V_{CC}$**、**$V_{CC}/R_L$**、**$0.2 P_{om}$**，大题必考！',
    linkedProblemId: 'prob-ch8-1',
  },
  {
    id: 'f-ch8-otl',
    chapterId: 'ch8',
    tier: 'S',
    title: '单电源 OTL 功放一键代换律',
    formula: '把 OCL 所有公式中的 $V_{CC}$ 全部替换成 $\\dfrac{V_{CC}}{2}$：$P_{om} = \\dfrac{V_{CC}^2}{8R_L}$，$U_{(BR)CEO} > V_{CC}$，$I_{CM} > \\dfrac{V_{CC}}{2R_L}$',
    condition: '单电源 $+V_{CC}$，输出端串联大电容（静态电容充电至 $\\dfrac{1}{2}V_{CC}$ 充当负电源）',
    shortcut: '记住「OCL 除 2 就是 OTL」：功率变 $1/4$（分母 $2R_L \\to 8R_L$），最高效率仍为 $78.5\\%$',
  },

  // Ch9
  {
    id: 'f-ch9-rect',
    chapterId: 'ch9',
    tier: 'S',
    title: '单相桥式整流 + 电容滤波核心四式',
    formula: '无滤波：$U_o = 0.9U_2$；电容滤波满载：$U_o \\approx 1.2U_2$；空载：$U_o = \\sqrt{2}U_2$；选管：$I_D = 0.5I_o$，$U_{RM} = \\sqrt{2}U_2$',
    condition: '滤波电容需满足 $R_L C \\ge (3\\sim 5)\\dfrac{T}{2}$（$50\\,\\mathrm{Hz}$ 时即 $R_L C \\ge 30\\sim 50\\,\\mathrm{ms}$）',
    shortcut: '若桥式整流断掉一只二极管变成半波整流，无滤波电压减半为 $0.45U_2$；若接反一只则会烧毁变压器/二极管！',
    linkedProblemId: 'prob-ch9-1',
  },
  {
    id: 'f-ch9-reg',
    chapterId: 'ch9',
    tier: 'S',
    title: '串联型可调直流稳压电源输出范围',
    formula: '$U_{o\\min} = \\dfrac{R_1+R_2+R_3}{R_2+R_3}\\,U_{\\mathrm{ref}}$，$U_{o\\max} = \\dfrac{R_1+R_2+R_3}{R_3}\\,U_{\\mathrm{ref}}$',
    condition: '运放作比较放大时 $U_{\\mathrm{ref}} = U_Z$；三极管作比较放大时 $U_{\\mathrm{ref}} = U_Z + U_{BE2}$；$R_1$ 上、$R_2$ 电位器、$R_3$ 接地',
    shortcut: '口诀「上滑压降、下滑压升」：滑片移到最上端分母最大 $\\Rightarrow U_{o\\min}$；移到最下端分母最小 $\\Rightarrow U_{o\\max}$',
    linkedProblemId: 'prob-ch9-2',
  },
  {
    id: 'f-ch9-sr',
    chapterId: 'ch9',
    tier: 'B',
    title: '稳压性能指标（稳压系数 $S_r$ 与输出电阻 $R_o$）',
    formula: '$S_r = \\left.\\dfrac{\\Delta U_o / U_o}{\\Delta U_I / U_I}\\right|_{R_L=\\text{const}}$，$R_o = -\\left.\\dfrac{\\Delta U_o}{\\Delta I_o}\\right|_{U_I=\\text{const}}$',
    condition: '$S_r$ 和 $R_o$ 均**越小越好**，反映稳压电源抗电网波动与抗负载变化能力',
    shortcut: '串联型稳压电源本质是一个**深度电压串联负反馈**电路（稳定输出电压、大幅降低 $R_o$）',
  },
];

// =========================================================================
// 3. 30 条考场秒杀二级结论（选择 / 判断 / 填空直接秒杀）
// =========================================================================
export const CRAM_SECONDARY_CONCLUSIONS: CramConclusionItem[] = [
  // Ch1
  {
    id: 'c-ch1-1',
    chapterId: 'ch1',
    tier: 'S',
    tag: '半导体基础',
    cue: 'P 型 / N 型杂质半导体电性与多子',
    conclusion: '杂质半导体整体呈**电中性**！N 型掺五价磷，多子为**自由电子**；P 型掺三价硼，多子为**空穴**；少子浓度几乎只决定于**温度**，与掺杂浓度基本无关。',
    why: '施主/受主原子本身电中性，电离出的载流子与离子电荷总和仍为零。',
  },
  {
    id: 'c-ch1-2',
    chapterId: 'ch1',
    tier: 'S',
    tag: 'PN结机理',
    cue: 'PN 结加正偏 / 反偏时耗尽层宽窄',
    conclusion: '**正偏变窄、反偏变宽**！正向导通靠**多子扩散**，反向截止漏电流靠**少子漂移**；PN 结电容含势垒电容 $C_B$（反偏显著）和扩散电容 $C_D$（正偏显著）。',
    why: '外加正偏电场削弱内电场，耗尽层变薄，扩散占优。',
  },
  {
    id: 'c-ch1-3',
    chapterId: 'ch1',
    tier: 'S',
    tag: '多管限幅',
    cue: '多只二极管并联/共点接法谁先导通？',
    conclusion: '全部断开算开路阳阴电位差 $U_{AK}$，**$U_{AK}$ 最大且超过 $U_{\\mathrm{on}}$ 的那只优先导通**并立即把节点钳位，再用钳位后的电位回头检验其余管子是否截止！',
    why: '导通后电压被锁定，其他正向压降不足的管子自动截止。',
  },
  {
    id: 'c-ch1-4',
    chapterId: 'ch1',
    tier: 'S',
    tag: '稳压管组合',
    cue: '两只稳压管（$U_{Z1}, U_{Z2}$，正压 $0.7\\,\\mathrm{V}$）串并联输出',
    conclusion: '反向串联（背靠背）：双向限幅为 $+(U_{Z1}+0.7\\,\\mathrm{V})$ 与 $-(U_{Z2}+0.7\\,\\mathrm{V})$（两管对称 $U_{Z1}=U_{Z2}=U_Z$ 时为 $\\pm(U_Z+0.7\\,\\mathrm{V})$）；同向串联稳压：$U_{Z1}+U_{Z2}$；同向并联稳压：取**较小**的 $\\min(U_{Z1}, U_{Z2})$！',
    why: '同向并联时稳压值小的管子先击穿钳位，大管无法达到击穿电压。',
  },

  // Ch2
  {
    id: 'c-ch2-1',
    chapterId: 'ch2',
    tier: 'S',
    tag: '三电极秒判',
    cue: '已知 BJT 三个引脚直流电位，3 秒判管型、材料与电极',
    conclusion: '① 找电位差为 **$0.6\\sim 0.7\\,\\mathrm{V}$（硅）** 或 **$0.2\\sim 0.3\\,\\mathrm{V}$（锗）** 的两脚锁定 B 和 E，剩下那脚必是 **C**；② 电位在中间的必是 **B**（放大区）；③ $U_C > U_B > U_E$ 是 **NPN**，$U_E > U_B > U_C$ 是 **PNP**！',
    why: '放大区发射结正偏（压降固定 $0.7/0.2\\,\\mathrm{V}$）且集电结反偏。',
  },
  {
    id: 'c-ch2-2',
    chapterId: 'ch2',
    tier: 'S',
    tag: '波形失真',
    cue: 'NPN 共射电路 Q 点偏移与波形失真（「饱底截顶」）',
    conclusion: 'NPN 共射：**Q 点过高（$R_b$ 过小 / $I_B$ 过大 / $\\beta$ 过大）→ 饱和失真（输出 $u_o$ 负半周削底，增大 $R_b$ 消除）；Q 点过低（$R_b$ 过大）→ 截止失真（输出 $u_o$ 正半周削顶，减小 $R_b$ 消除）**！PNP 管波形削顶/削底正好相反！',
    why: '共射反相：$u_i$ 正半周让 $i_c$ 增大、$u_o = V_{CC}-i_c R_c$ 向下跌触及饱和底线。',
  },
  {
    id: 'c-ch2-3',
    chapterId: 'ch2',
    tier: 'S',
    tag: '撤去Ce效应',
    cue: '分压偏置电路撤去（或开路）射极旁路电容 $C_e$ 的全部后果',
    conclusion: '① **静态 Q 点完全不变**（直流电容本就开路）；② **$|A_u|$ 大幅减小**（降至 $\\approx R\'_L/R_e$）；③ **$R_i$ 显著增大**（含 $(1+\\beta)R_e$）；④ **$R_o$ 保持不变**（仍为 $R_c$）；⑤ 增益稳定性和非线性失真大为改善！',
    why: '撤去 $C_e$ 后，$R_e$ 由纯直流负反馈变成交直流电流串联负反馈。',
  },
  {
    id: 'c-ch2-4',
    chapterId: 'ch2',
    tier: 'S',
    tag: '三组态选型',
    cue: '电路选型：要高 $R_i$ / 低 $R_o$ / 电压反相 / 高频宽带选谁？',
    conclusion: '电压电流双放大且反相选**共射（CE）**；高 $R_i$、低 $R_o$、同相跟随缓冲选**共集（CC）**；极低 $R_i$、高频宽带、同相电压放大选**共基（CB）**；极高 $R_i$（$M\\Omega$ 级）选**场效应管共源/共漏**！',
    why: '射随器带载能力最强，共基无密勒电容效应频带最宽。',
  },
  {
    id: 'c-ch2-5',
    chapterId: 'ch2',
    tier: 'A',
    tag: '耦合方式',
    cue: '阻容耦合 vs 直接耦合 vs 变压器耦合对比',
    conclusion: '**阻容耦合**：各级 Q 点独立、无零漂，但不能放大直流/极低频且大电容难集成；**直接耦合**：可放大直流、易集成，但 Q 点相互牵连且存在**零点漂移**（用差分级克服）！',
    why: '集成电路内部无法制作微法级耦合电容，故集成运放全采用直接耦合。',
  },

  // Ch3
  {
    id: 'c-ch3-1',
    chapterId: 'ch3',
    tier: 'S',
    tag: 'FET曲线秒辨',
    cue: '看转移特性曲线 3 秒识别 6 种场效应管',
    conclusion: '① **$u_{GS}=0$ 时有 $i_D$** → 耗尽型或 JFET（仅跨单象限是 JFET，横跨左右两象限是耗尽型 MOSFET）；② **$u_{GS}=0$ 时 $i_D=0$** → 增强型 MOSFET；③ 曲线向右延伸（$u_{GS}$ 越正 $i_D$ 越大）→ **N 沟道**；向左延伸 → **P 沟道**！',
    why: 'N 沟道需要更正的栅压吸引电子增强导电沟道；JFET 不可正偏否则 PN 结导通。',
  },
  {
    id: 'c-ch3-2',
    chapterId: 'ch3',
    tier: 'S',
    tag: 'FET偏置铁律',
    cue: '哪类场效应管不能用自给偏压电路？',
    conclusion: '**增强型 MOSFET 绝对不能用自给偏压！** 因为自给偏压对 N 沟道只能提供 $u_{GSQ} = -I_{DQ}R_s < 0$，而 N 沟道增强型必须 $u_{GSQ} > U_{GS(\\mathrm{th})} > 0$ 才导通，必须用**分压式偏置**！',
    why: '自给偏压仅适用于 $u_{GSQ}$ 与漏极电流反号的 JFET 和耗尽型 MOSFET。',
  },
  {
    id: 'c-ch3-3',
    chapterId: 'ch3',
    tier: 'A',
    tag: 'FET vs BJT',
    cue: '场效应管相对于三极管的核心优势',
    conclusion: 'FET 是**电压控制、单极型（仅多子导电）**器件：输入电阻极高（$10^7\\sim 10^{15}\\,\\Omega$）、热稳定性好（无少子热失控）、抗辐射、噪声低、易于大规模集成。',
    why: '栅源反偏或有 $\\mathrm{SiO_2}$ 绝缘层，$i_G \\approx 0$。',
  },

  // Ch4
  {
    id: 'c-ch4-1',
    chapterId: 'ch4',
    tier: 'S',
    tag: '运放架构',
    cue: '通用集成运放四大功能级及各自职责',
    conclusion: '**输入级**：差分放大（高 $R_i$、高 $K_{\\mathrm{CMR}}$、抑零漂）；**中间级**：共射/复合管+有源负载（提供极高电压增益）；**输出级**：互补对称射随器（低 $R_o$、强带载）；**偏置电路**：各类电流源（提供稳定 Q 点与作有源负载）。',
    why: '开环差模增益主要靠中间级，抑温漂全靠输入差分级。',
  },
  {
    id: 'c-ch4-2',
    chapterId: 'ch4',
    tier: 'S',
    tag: '差分比例律',
    cue: '差分放大 4 种接法的「减半」与「不变」规律',
    conclusion: '① **$A_{ud}$ 只看输出端**：双出为满值，单出**减半**（单入 vs 双入不影响 $A_{ud}$！）；② **$A_{uc}$ 看输出与 $R_e$**：双出理论为 **$0$**，单出分母含 **$2(1+\\beta)R_e$**；③ **$R_{id}$ 永远是 $2(R_b+r_{be})$**，与单入/双入/单出/双出均无关！④ **$R_o$**：双出 $2R_c$，单出 $R_c$！',
    why: '单端输入时另一端接地，交流仍经对称半电路形成等量反相差模激励。',
  },
  {
    id: 'c-ch4-3',
    chapterId: 'ch4',
    tier: 'S',
    tag: '恒流源抑共模',
    cue: '长尾差分放大中用恒流源替代射极电阻 $R_e$ 的作用',
    conclusion: '在不需提高负电源 $V_{EE}$ 的前提下，提供极高的交流等效共模电阻 $r_{ce} \\to \\infty$，使共模放大倍数 $A_{uc} \\to 0$、共模抑制比 **$K_{\\mathrm{CMR}} \\to \\infty$**，而对**差模信号 $A_{ud}$ 无任何影响**！',
    why: '差模信号时两管射极公共点是交流虚地，流过恒流源的差模电流为零。',
  },

  // Ch5 · 30 分超级核心！
  {
    id: 'c-ch5-1',
    chapterId: 'ch5',
    tier: 'S',
    tag: '★ 负反馈判别',
    cue: '电压反馈 vs 电流反馈：唯一零失误判别法',
    conclusion: '令**输出电压交流短路**（$u_o = 0$）：若反馈量随之消失（$=0$）→ **电压负反馈**（稳定输出电压 $u_o$）；若反馈量依然存在（$\\ne 0$）→ **电流负反馈**（稳定输出电流 $i_o$）！',
    why: '切勿用「断开负载」去判！必须令交流输出端对地短路。',
  },
  {
    id: 'c-ch5-2',
    chapterId: 'ch5',
    tier: 'S',
    tag: '★ 负反馈判别',
    cue: '串联反馈 vs 并联反馈：输入接点秒判法',
    conclusion: '看反馈支路与外加输入信号是否接在**同一输入端**：接在**不同端**（如运放同相输入、反相反馈，或 BJT 基极输入、射极反馈）→ **串联**（比较电压）；接在**同一节点**（同接反相端或同接基极）→ **并联**（比较电流）！',
    why: '串联反馈要让信号源内阻 $R_s$ **小**才显著，并联反馈要让 $R_s$ **大**才显著（$R_s=0$ 理想电压源下并联反馈失效！）。',
  },
  {
    id: 'c-ch5-3',
    chapterId: 'ch5',
    tier: 'S',
    tag: '★ 阻抗口诀',
    cue: '四种负反馈对输入电阻 $R_{if}$ 和输出电阻 $R_{of}$ 的影响',
    conclusion: '**「串增并减输入阻，压降流升输出阻」**：串联 $R_{if}\\uparrow$、并联 $R_{if}\\downarrow$；电压 $R_{of}\\downarrow$、电流 $R_{of}\\uparrow$，变化倍数均为反馈深度 **$(1+AF)$**！',
    why: '串联抵消输入电压使输入电流变小（$R_i\\uparrow$），电压反馈力图维持 $u_o$ 恒定呈恒压源特性（$R_o\\downarrow$）。',
  },
  {
    id: 'c-ch5-4',
    chapterId: 'ch5',
    tier: 'S',
    tag: '★ 引入原则',
    cue: '「按性能要求引入哪种交流负反馈？」一秒精准选型',
    conclusion: '① 稳输出电压 / 降 $R_o$ → **电压**；② 稳输出电流 / 升 $R_o$ / 压控电流源 → **电流**；③ 提高 $R_i$ / 配合小内阻电压源 → **串联**；④ 降低 $R_i$ / 配合大内阻电流源 / 反相求电流-电压变换 → **并联**！',
    why: '输入看源和 $R_i$，输出看负载和 $R_o$，两维度正交组合必选对。',
  },
  {
    id: 'c-ch5-5',
    chapterId: 'ch5',
    tier: 'S',
    tag: '★ 噪声与失真边界',
    cue: '负反馈抑制非线性失真和噪声的绝对边界（高频判断题！）',
    conclusion: '负反馈**只能抑制反馈环内部**产生的非线性失真、噪声和温漂（压缩至 $\\frac{1}{1+AF}$）；对**输入信号本身携带的失真/噪声、电源纹波（若在环外）以及反馈网络自身的失真**完全无能为力！',
    why: '输入自带的干扰与有用信号经历完全相同的闭环通道，无法区分。',
  },
  {
    id: 'c-ch5-6',
    chapterId: 'ch5',
    tier: 'S',
    tag: '★ 交直流分工',
    cue: '直流负反馈 vs 交流负反馈的作用与电容改变',
    conclusion: '**直流负反馈**：只稳定静态 Q 点、抑温漂；**交流负反馈**：改善动态性能（稳增益、展频带、抑失真、改 $R_i/R_o$）。在反馈电阻上**并联大电容** → 变成纯直流负反馈；**串联隔直电容** → 变成纯交流负反馈！',
    why: '电容「隔直通交」：并联把交流旁路入地，串联把直流截断。',
  },
  {
    id: 'c-ch5-7',
    chapterId: 'ch5',
    tier: 'S',
    tag: '★ 自激与消振',
    cue: '多级负反馈自激条件与消除方法',
    conclusion: '自激条件：高频/低频附加相移达 **$\\pm 180^\\circ$**（使原本的负反馈变成正反馈）且环路幅值 **$|\\dot{A}\\dot{F}| \\ge 1$**。单级和两级直接耦合一般不自激，**三级及以上**最易自激！消振方法：**主极点/滞后相位补偿**（并补偿电容，展宽低频主导极点、牺牲带宽换相位裕度 $\\varphi_m > 45^\\circ$）。',
    why: '每级极点最多贡献 $90^\\circ$ 相移，三级才可能超过 $180^\\circ$。',
  },

  // Ch6
  {
    id: 'c-ch6-1',
    chapterId: 'ch6',
    tier: 'S',
    tag: '运放边界铁律',
    cue: '什么时候能用「虚短」，什么时候绝对不能用？',
    conclusion: '① 存在**负反馈**（线性区）→ 虚短 $u_+=u_-$ + 虚断 $i_+=i_-=0$ 同时成立；② **开环或仅正反馈**（比较器非线性区）→ 输出恒饱和在 $\\pm U_{OM}$（或 $\\pm U_Z$），**绝对禁止用虚短**，但虚断仍成立！仅在临界翻转瞬间令 $u_+=u_-$ 求门限！',
    why: '开环增益 $A_{od}\\to\\infty$，无负反馈钳制时微小差压即令输出打满电源轨。',
  },
  {
    id: 'c-ch6-2',
    chapterId: 'ch6',
    tier: 'S',
    tag: '波形变换速背',
    cue: '各类信号通过积分/微分/比较器后的输出波形',
    conclusion: '方波 → 积分器 → **三角波**；正弦波 → 积分器 → **余弦波（滞后 $90^\\circ$）**；矩形波 → 微分器 → **正负尖脉冲**；正弦波 → 比较器 → **方波/矩形波**！',
    why: '常数积分为斜坡，阶跃跳变微分为冲激尖峰。',
  },
  {
    id: 'c-ch6-3',
    chapterId: 'ch6',
    tier: 'A',
    tag: '滤波器秒辨',
    cue: '看电路图 2 秒辨认低通/高通/带通/带阻滤波器',
    conclusion: '用极限频率法（$f\\to 0$ 电容开路，$f\\to\\infty$ 电容短路）：① $f\\to 0$ 通、$f\\to\\infty$ 断（电容并联接地）→ **低通 LPF**；② $f\\to 0$ 断、$f\\to\\infty$ 通（电容串联在信号路）→ **高通 HPF**；③ LPF 与 HPF 串联（且 $f_{H\\text{低}} > f_{L\\text{高}}$）→ **带通 BPF**；并联相加（且 $f_{H\\text{低}} < f_{L\\text{高}}$）→ **带阻 BEF**（滤除 $50\\,\\mathrm{Hz}$ 工频干扰）！',
    why: '无需背电路图编号，直接代入直流开路与高频短路 2 秒必对。',
  },

  // Ch7
  {
    id: 'c-ch7-1',
    chapterId: 'ch7',
    tier: 'S',
    tag: 'LC三点式铁律',
    cue: 'LC 三点式相位判别与电容/电感三点式优缺点',
    conclusion: '判相位必背口诀：**「射同基反 / 源同栅反」**！**电容三点式**（考毕兹）：高次谐波被电容旁路，**输出波形好、振荡频率高**，但调频不方便；**电感三点式**（哈特莱）：**易起振、调频方便**，但高次谐波大、**波形较差**！',
    why: '电容对高次谐波呈低阻旁路，电感对高次谐波呈高阻反而放大谐波。',
  },
  {
    id: 'c-ch7-2',
    chapterId: 'ch7',
    tier: 'S',
    tag: '石英晶振',
    cue: '石英晶体振荡器串联型 vs 并联型工作原理',
    conclusion: '晶振有两个极近的谐振频率 $f_s < f_p$：在 **$f = f_s$** 时呈极小**纯阻性**（构成**串联型**晶振，置于正反馈支路）；在 **$f_s < f < f_p$** 极窄频段呈**感性**（构成**并联型**晶振，等效为电容三点式中的大 $Q$ 值电感）！频率稳定度极高（$10^{-6}\\sim 10^{-8}$）。',
    why: '石英晶振品质因数 $Q$ 高达 $10^4\\sim 10^6$，电抗斜率极陡。',
  },

  // Ch8
  {
    id: 'c-ch8-1',
    chapterId: 'ch8',
    tier: 'S',
    tag: '功放分类与交越失真',
    cue: '甲类 / 乙类 / 甲乙类功放效率与交越失真消除',
    conclusion: '**甲类**：导通角 $360^\\circ$，无交越失真但静态损耗大，最高效率仅 **$50\\%$**（变压器耦合；阻容或直接耦合仅 $25\\%$）；**乙类**：导通角 $180^\\circ$，效率最高 **$78.5\\%$**，但因发射结死区电压在过零处产生**交越失真**；**甲乙类**：加二极管或 $U_{BE}$ 倍增偏置使两管微导通，**既消除交越失真又保留高效率**！',
    why: '交越失真本质是两管均处于死区未导通造成的过零台阶。',
  },
  {
    id: 'c-ch8-2',
    chapterId: 'ch8',
    tier: 'S',
    tag: '功放管耗极值',
    cue: '乙类功放单管损耗最大发生在什么时候？',
    conclusion: '单管管耗最大值 $P_{T1\\max} \\approx 0.2\\,P_{om}$ 发生在 **$U_{om} = \\dfrac{2}{\\pi}V_{CC} \\approx 0.64\\,V_{CC}$** 处（约输出最大功率的 $40\\%$ 时），**绝不是**在输出功率最大 $U_{om} = V_{CC}$ 处！',
    why: '输出最大时效率最高（$78.5\\%$），管耗反而比 $0.64 V_{CC}$ 时更小。',
  },

  // Ch9
  {
    id: 'c-ch9-1',
    chapterId: 'ch9',
    tier: 'S',
    tag: '串联稳压滑片口诀',
    cue: '串联型可调稳压电源电位器滑片上移/下移输出怎么变？',
    conclusion: '**「上滑压降、下滑压升」**！滑片移至最上端时，采样分压比最大（更多 $U_o$ 送入比较端），负反馈压低输出得 **$U_{o\\min}$**；滑片移至最下端时，采样比最小，负反馈抬高输出得 **$U_{o\\max}$**！',
    why: '根据深度负反馈 $u_f = \\frac{R_{\\text{下}}}{R_{\\text{总}}}U_o \\approx U_{\\mathrm{ref}} \\Rightarrow U_o = \\frac{R_{\\text{总}}}{R_{\\text{下}}}U_{\\mathrm{ref}}$，$R_{\\text{下}}$ 越大 $U_o$ 越小！',
  },
];

// =========================================================================
// 4. 10 套大题标准解题模板与套路（按步骤直接写拿满分步骤分）
// =========================================================================
export const CRAM_TEMPLATES: CramTemplateItem[] = [
  {
    id: 'tpl-1',
    chapterId: 'ch5',
    tier: 'S',
    examWeight: '第5章 30分必考（约12分）',
    title: '模板 1 · 负反馈四步精准判别 + 按指标补画/改错反馈支路',
    trigger: '题干出现「判断反馈组态」「为稳定输出电压/提高输入电阻应引入何种反馈」「补画反馈连线或改正极性错误」',
    steps: [
      '**Step 1（交/直流）**：画直流通路（电容开路）与交流通路（电容短路）；反馈支路直流通有直流负反馈，交流通有交流负反馈，皆通为交直流负反馈。',
      '**Step 2（正/负反馈 — 瞬时极性法）**：假定输入端瞬时电位为 $\\oplus$；单管共射反相（$B\\oplus\\to C\\ominus$）、共集/共基同相（$B\\oplus\\to E\\oplus$、$E\\oplus\\to C\\oplus$）；运放同相端进 $\\oplus\\to\\oplus$，反相端进 $\\oplus\\to\\ominus$；顺电路标到输出端，再经反馈网络标回输入端，若削弱净输入（串联同相削弱 $u_{id}=u_i-u_f$，并联反相分流 $i_{id}=i_i-i_f$）为**负反馈**，反之为正反馈。',
      '**Step 3（电压/电流 — 输出交流短路法）**：令输出电压 $u_o$ 交流对地短路；反馈量归零 → **电压反馈**；反馈量仍在 → **电流反馈**（一般从集电极/运放输出端取样为电压，从发射极/负载下端串联电阻取样为电流）。',
      '**Step 4（串联/并联 — 输入接点法）**：反馈回到与输入**不同**的节点（如输入在 B/同相端，反馈在 E/反相端）→ **串联**；回到**同一**节点（同在 B 或同在反相端）→ **并联**。',
      '**Step 5（补画/改错 3 步法）**：① 按指标定组态（稳压→电压、稳流→电流；高 $R_i$→串联、低 $R_i$→并联）；② 按输出/输入接点连出反馈电阻；③ 用瞬时极性法验极性，若成正反馈则对调运放输入端或改接级数使其反转 $180^\\circ$！',
    ],
    mustCheck: '串联负反馈：输入端与反馈端瞬时极性**相同**才是负反馈（$u_i\\oplus, u_f\\oplus \\Rightarrow u_i-u_f$ 减小）；并联负反馈：反馈端瞬时极性与输入信号**相反**（吸走输入电流）才是负反馈！',
    linkedProblemId: 'prob-ch5-5',
  },
  {
    id: 'tpl-2',
    chapterId: 'ch5',
    tier: 'S',
    examWeight: '第5章 30分压轴（约14–18分）',
    title: '模板 2 · 深度负反馈闭环电压增益 $A_{uf}$ 四组态万能估算 SOP',
    trigger: '题干给出「满足深度负反馈条件，估算闭环电压放大倍数 $A_{uf}$ 或源电压增益 $A_{usf}$」',
    steps: [
      '**Step 1（先判组态定虚短/虚断）**：串联反馈直接写「深度负反馈下 $u_{id}\\approx 0 \\Rightarrow u_f \\approx u_i$」；并联反馈直接写「深度负反馈下 $i_{id}\\approx 0 \\Rightarrow i_f \\approx i_i$ 且输入端近似虚地 $u_i\\approx 0$」。',
      '**Step 2（电压串联）**：由反馈电阻分压写出 $u_f = F_{uu} u_o$（如 $\\dfrac{R_1}{R_1+R_f}u_o$），代入 $u_f \\approx u_i$ 直接解出 $A_{uf} = \\dfrac{u_o}{u_i} \\approx \\dfrac{1}{F_{uu}} = 1 + \\dfrac{R_f}{R_1}$。',
      '**Step 3（电压并联）**：利用虚地写出 $i_i \\approx \\dfrac{u_s}{R_s}$ 与 $i_f = -\\dfrac{u_o}{R_f}$（T 型网络化为等效跨阻 $R_{\\mathrm{eq}}$），由 $i_f \\approx i_i$ 得 $A_{usf} = \\dfrac{u_o}{u_s} \\approx -\\dfrac{R_f}{R_s}$。',
      '**Step 4（电流串联）**：写出反馈电压与输出电流关系 $u_f = i_o R_f$（注意分流），由 $u_i \\approx u_f$ 得 $i_o \\approx \\dfrac{u_i}{R_f}$；再用负载端关系 $u_o = \\pm i_o R_L$（看瞬时极性定正负号！）代入得 $A_{uf} = \\pm \\dfrac{R_L}{R_f}$。',
      '**Step 5（电流并联）**：写出 $i_i \\approx \\dfrac{u_s}{R_s}$，由反馈节点分流得 $i_f = \\dfrac{R_e}{R_e+R_f}i_o$，令 $i_i \\approx i_f$ 解出 $i_o = \\left(1+\\dfrac{R_f}{R_e}\\right)i_i$，再代入 $u_o = \\pm i_o R_L$ 得 $A_{usf} = \\pm\\left(1+\\dfrac{R_f}{R_e}\\right)\\dfrac{R_L}{R_s}$。',
    ],
    mustCheck: '① 分立元件做电流反馈时必须核对 $u_o$ 与 $u_i$ 的**正负号**（瞬时极性看最终同相还是反相）；② 题目问的是 $A_{uf}=u_o/u_i$ 还是 $A_{usf}=u_o/u_s$ 务必看清！',
    linkedProblemId: 'prob-ch5-2',
  },
  {
    id: 'tpl-3',
    chapterId: 'ch2',
    tier: 'S',
    examWeight: '第2章必考大题（10–15分）',
    title: '模板 3 · 分压偏置 BJT 共射静态 Q 点 + 微变等效动态 + 撤 $C_e$ 计算',
    trigger: '题干给出分压偏置共射电路参数（$V_{CC}, R_{b1}, R_{b2}, R_c, R_e, R_L, \\beta$），求 Q 点、$A_u, R_i, R_o$ 及去掉 $C_e$ 后的变化',
    steps: [
      '**Step 1（直流通路算 Q 点）**：电容开路，若 $I_1 \\gg I_{BQ}$ 用近似法：$U_{BQ} \\approx \\dfrac{R_{b2}}{R_{b1}+R_{b2}}V_{CC}$，$I_{EQ} = \\dfrac{U_{BQ}-U_{BEQ}}{R_e} \\approx I_{CQ}$，$I_{BQ} = \\dfrac{I_{CQ}}{\\beta}$，$U_{CEQ} = V_{CC} - I_{CQ}(R_c + R_e)$（验 $U_{CEQ} > U_{CES}$ 在放大区！）。',
      '**Step 2（算 $r_{be}$ 并化 $\\mathrm{k\\Omega}$）**：$r_{be} = 200 + (1+\\beta)\\dfrac{26\\,\\mathrm{mV}}{I_{EQ}(\\mathrm{mA})}$（$\\Omega$），除以 $1000$ 化为 $\\mathrm{k\\Omega}$。',
      '**Step 3（画交流微变等效算有 $C_e$ 动态）**：电容与直流电源短路，$R\'_L = R_c \\parallel R_L$；直接写 $A_u = -\\dfrac{\\beta R\'_L}{r_{be}}$，$R_i = R_{b1}\\parallel R_{b2}\\parallel r_{be}$，$R_o = R_c$；若给 $R_s$ 必算 $A_{us} = \\dfrac{R_i}{R_i+R_s}A_u$。',
      '**Step 4（撤去 $C_e$ 后重算）**：先写「直流通路不变，故 Q 点和 $r_{be}$ 不变」；动态直接换式 $A\'_u = -\\dfrac{\\beta R\'_L}{r_{be}+(1+\\beta)R_e}$，$R\'_i = R_{b1}\\parallel R_{b2}\\parallel [r_{be}+(1+\\beta)R_e]$，$R\'_o = R_c$（不变）。',
    ],
    mustCheck: '① $U_{CEQ}$ 公式别漏 $R_e$（是 $R_c+R_e$）；② $r_{be}$ 单位 $\\Omega\\to\\mathrm{k\\Omega}$；③ 共射 $A_u$ 的负号！',
    linkedProblemId: 'prob-ch2-3',
  },
  {
    id: 'tpl-4',
    chapterId: 'ch3',
    tier: 'A',
    examWeight: '第3章高频大题（10分）',
    title: '模板 4 · 场效应管偏置求 Q 点 + FET/BJT 级联动态计算',
    trigger: '题干含 JFET 或 MOSFET 共源/共漏放大，或前级 FET + 后级 BJT 阻容耦合两级放大',
    steps: [
      '**Step 1（静态 Q 点）**：栅流 $I_G = 0$，先求 $U_{GQ} = \\dfrac{R_{g2}}{R_{g1}+R_{g2}}V_{DD}$（自给偏压 $U_{GQ}=0$）；列栅源回路方程 $u_{GSQ} = U_{GQ} - I_{DQ}R_s$ 与转移方程联立解 $I_{DQ}, u_{GSQ}$（舍去不满足导通条件的增根！）。',
      '**Step 2（恒流区验算）**：算 $U_{DSQ} = V_{DD} - I_{DQ}(R_d + R_s)$，验证 $U_{DSQ} \\ge u_{GSQ} - U_{GS(\\mathrm{off}/\\mathrm{th})}$。',
      '**Step 3（算跨导 $g_m$）**：若题未给 $g_m$，用公式算出 $g_m$（单位 $\\mathrm{mS}$）；记住 $\\mathrm{mS}\\times\\mathrm{k\\Omega}=1$。',
      '**Step 4（两级级联动态）**：后级输入电阻 $R_{i2}$ 作为前级负载 $R\'_{L1} = R_{d1}\\parallel R_{i2}$；算 $A_{u1} = -g_m R\'_{L1}$、$A_{u2}$、总增益 $A_u = A_{u1}A_{u2}$、总 $R_i = R_{i1}$、总 $R_o = R_{o2}$。',
    ],
    mustCheck: '解一元二次方程得到两个 $u_{GSQ}$ 时，务必用「导通条件」剔除截止区假根！',
    linkedProblemId: 'prob-ch3-2',
  },
  {
    id: 'tpl-5',
    chapterId: 'ch4',
    tier: 'S',
    examWeight: '第4章必考大题（10–12分）',
    title: '模板 5 · 长尾/恒流源差分放大电路半电路法全计算',
    trigger: '题干给出对称双管长尾式（或带恒流源）差分放大电路，求静态 Q 点、$A_{ud}, A_{uc}, K_{\\mathrm{CMR}}, R_{id}, R_o$',
    steps: [
      '**Step 1（求 Q 点）**：直流通路 $u_{i1}=u_{i2}=0$，$I_{EQ} \\approx \\dfrac{V_{EE}-U_{BEQ}}{2R_e}$（恒流源直接 $I_{EQ} = I_0/2$），$I_{CQ}\\approx I_{EQ}$，$U_{CQ} = V_{CC} - I_{CQ}R_c$，$U_{CEQ} = U_{CQ} - (-U_{BEQ}) \\approx V_{CC} - I_{CQ}R_c + 0.7\\,\\mathrm{V}$；再算 $r_{be}$。',
      '**Step 2（画差模半电路求 $A_{ud}, R_{id}$）**：射极公共点交流虚地；双出时半电路负载为 $\\dfrac{1}{2}R_L$，$A_{ud} = -\\dfrac{\\beta(R_c\\parallel \\frac{1}{2}R_L)}{R_b+r_{be}}$；单出时 $A_{ud}$ 乘 $\\dfrac{1}{2}$（负载直接 $R_L$，看从 $T_1$ 还是 $T_2$ 输出定负/正号）；$R_{id} = 2(R_b+r_{be})$。',
      '**Step 3（画共模半电路求 $A_{uc}, K_{\\mathrm{CMR}}$）**：公共电阻 **$R_e$ 翻倍变 $2R_e$**！双出直接写 $A_{uc}=0$、$K_{\\mathrm{CMR}}=\\infty$；单出写 $A_{uc} = -\\dfrac{\\beta(R_c\\parallel R_L)}{R_b+r_{be}+2(1+\\beta)R_e}$；$K_{\\mathrm{CMR}} = \\left|\\dfrac{A_{ud}}{A_{uc}}\\right|$，换算 dB 用 **$20\\lg K_{\\mathrm{CMR}}$**。',
      '**Step 4（写 $R_o$ 与含输入信号求 $u_o$）**：双出 $R_o=2R_c$，单出 $R_o=R_c$；若给出具体 $u_{i1}, u_{i2}$，先分解 $u_{id}=u_{i1}-u_{i2}$、$u_{ic}=(u_{i1}+u_{i2})/2$，再写 $u_o = A_{ud}u_{id}+A_{uc}u_{ic}$。',
    ],
    mustCheck: '① 静态 $I_{EQ}$ 分母有 $2$；② 共模半电路是 **$2R_e$**；③ 单端输出 $A_{ud}$ 分母有 $2$；④ $K_{\\mathrm{CMR}}(\\mathrm{dB})$ 用 $20\\lg$！',
    linkedProblemId: 'prob-ch4-2',
  },
  {
    id: 'tpl-6',
    chapterId: 'ch6',
    tier: 'S',
    examWeight: '第6章必考大题（10分）',
    title: '模板 6 · 多运放线性运算组合电路节点电流法 SOP',
    trigger: '题干给出 1–3 片理想运放构成的加减法、比例、积分或 T 型网络电路，求 $u_o$ 与 $u_{i1}, u_{i2}$ 的表达式',
    steps: [
      '**Step 1（验负反馈）**：逐片确认每级运放均存在从输出回到反相输入端（$-$）的负反馈 → 声明「各运放均工作在线性区，满足虚短 $u_+=u_-$ 与虚断 $i_+=i_-=0$」。',
      '**Step 2（逐级由前向后解）**：前级输出对后级呈现理想电压源（输出电阻为 0），可把每片运放独立拆开先写 $u_{o1}$，再代入后级求 $u_o$。',
      '**Step 3（列 KCL 节点方程）**：① 先算同相端电位 $u_+$（电阻分压或直接接地 $=0$）；② 令 $u_- = u_+$；③ 对反相输入节点列电流和方程 $\\sum \\dfrac{u_k - u_-}{R_k} = \\dfrac{u_- - u_o}{R_f}$（遇电容将电流写成 $C\\dfrac{\\mathrm{d}(u_- - u_o)}{\\mathrm{d}t}$）。',
      '**Step 4（化简并核对量纲）**：整理为 $u_o = k_1 u_{i1} + k_2 u_{i2}$ 或积分式，检查每一项的电阻比是否无量纲、积分系数 $\\dfrac{1}{RC}$ 量纲是否为 $\\mathrm{s}^{-1}$。',
    ],
    mustCheck: '若电路存在跨级总反馈（后级输出连回前级），不可截断，直接对每个运放反相节点同时列 KCL 联立即可！',
    linkedProblemId: 'prob-ch6-1',
  },
  {
    id: 'tpl-7',
    chapterId: 'ch6',
    tier: 'S',
    examWeight: '第6/7章高频大题（10分）',
    title: '模板 7 · 滞回电压比较器门限、传输特性与波形发生周期 SOP',
    trigger: '题干出现「求门限电压 $U_{T+}, U_{T-}$、回差 $\\Delta U_T$，画电压传输特性 $u_o-u_i$，求矩形波/三角波周期 $T$」',
    steps: [
      '**Step 1（定限幅电平）**：看输出端有无双向稳压管：有则限幅为 $\\pm U_Z$（反串含正偏则 $\\pm(U_Z+0.7\\,\\mathrm{V})$）；无则限幅为 $\\pm U_{OM}$。',
      '**Step 2（列临界方程求双阈值）**：写出 $u_+$ 与 $u_-$ 的表达式（用虚断 + 叠加定理），令 **$u_+ = u_-$**，分别代入 $u_o = +U_Z$ 和 $u_o = -U_Z$，解出两门限 $U_{T+}, U_{T-}$ 及回差 $\\Delta U_T = |U_{T+}-U_{T-}|$。',
      '**Step 3（定方向画传输特性）**：检查输入 $u_i$ 接在反相端（$-$）还是同相端（$+$）：**反相输入**时 $u_i \\to +\\infty \\Rightarrow u_o = -U_Z$（顺时针回线）；**同相输入**时 $u_i \\to +\\infty \\Rightarrow u_o = +U_Z$（逆时针回线）；在图上标齐 $U_{T+}, U_{T-}, \\pm U_Z$ 与翻转箭头！',
      '**Step 4（算非正弦周期）**：矩形波用三要素法 $u_c(t) = u_c(\\infty) + [u_c(0_+)-u_c(\\infty)]\\mathrm{e}^{-t/RC}$ 或直接套 $T = 2RC\\ln\\dfrac{1+B}{1-B}$；三角波利用积分器恒定斜率 $\\Delta u = \\dfrac{U_Z}{R_3 C}\\cdot\\dfrac{T}{2} = 2U_{om}$ 秒解 $T$！',
    ],
    mustCheck: '画电压传输特性图必须标**箭头方向**与**4 个坐标值**（$U_{T+}, U_{T-}, +U_Z, -U_Z$），少标箭头必扣 2 分！',
    linkedProblemId: 'prob-ch6-3',
  },
  {
    id: 'tpl-8',
    chapterId: 'ch7',
    tier: 'S',
    examWeight: '第7章高频大题（8–10分）',
    title: '模板 8 · 正弦波振荡电路「两关判起振」+ 振荡频率 $f_0$ 求解 SOP',
    trigger: '题干给出多个含运放/三极管 + RC/LC/变压器振荡电路图，判断「能否产生正弦波振荡？说明理由并求 $f_0$」',
    steps: [
      '**Step 1（第一关 · 查直流通路）**：电容开路、电感/变压器绕组短路；检查三极管/FET 是否具备正常直流偏置在放大区（常见坑：基极或集电极被电容隔直、发射极/集电极直流通路被电感直接短到电源或地、运放无直流负反馈偏置通路）。只要直流不通，直接判「不能起振」！',
      '**Step 2（第二关 · 查交流相位平衡）**：画出交流通路（大电容与电源短路）；LC 三点式直接套口诀**「射同基反 / 源同栅反」**；变压器耦合/RC 桥式用**瞬时极性法**（注意变压器同名端「同点同极性」），验明是否为**正反馈**。',
      '**Step 3（查幅值起振条件）**：RC 桥式检查是否满足 $A_{uf} = 1 + \\dfrac{R_f}{R_1} > 3$（即 $R_f > 2R_1$）。',
      '**Step 4（求 $f_0$）**：RC 桥式套 $f_0 = \\dfrac{1}{2\\pi RC}$；电容三点式先算串联总电容 $C = \\dfrac{C_1 C_2}{C_1+C_2}$ 再代 $f_0 = \\dfrac{1}{2\\pi\\sqrt{LC}}$；电感三点式 $L = L_1+L_2+2M$。',
    ],
    mustCheck: '三点式电路中高频扼流圈（大电感）和隔直/耦合大电容在交流通路下分别是**开路**和**短路**，别把它们算进谐振 $L, C$！',
    linkedProblemId: 'prob-ch7-1',
  },
  {
    id: 'tpl-9',
    chapterId: 'ch8',
    tier: 'S',
    examWeight: '第8章高频大题（10分）',
    title: '模板 9 · OCL / OTL 互补对称功放功率、效率与安全选管 SOP',
    trigger: '题干给出双电源 OCL 或单电源 OTL 功放的 $V_{CC}, R_L$（及 $U_{CES}$），求 $P_{om}, P_V, \\eta, P_{T1\\max}$ 及选管要求',
    steps: [
      '**Step 1（辨 OCL 还是 OTL）**：双电源 $\\pm V_{CC}$ 为 OCL，直接用 $V_{CC}$；单电源 $+V_{CC}$ 带输出大电容为 OTL，把所有公式中的 $V_{CC}$ 换成 $\\dfrac{1}{2}V_{CC}$！',
      '**Step 2（算满载输出与效率）**：写出 $U_{om} = V_{CC} - U_{CES}$（未给 $U_{CES}$ 取 $0$），代入 $P_{om} = \\dfrac{U_{om}^2}{2R_L}$，$P_{V\\max} = \\dfrac{2V_{CC}U_{om}}{\\pi R_L}$，$\\eta_{\\max} = \\dfrac{P_{om}}{P_{V\\max}} = \\dfrac{\\pi}{4}\\cdot\\dfrac{U_{om}}{V_{CC}}$。',
      '**Step 3（算单管最大管耗）**：明确写出「单管最大管耗发生在 $U_{om} = \\dfrac{2}{\\pi}V_{CC} \\approx 0.64 V_{CC}$ 处」，代公式 $P_{T1\\max} = \\dfrac{V_{CC}^2}{\\pi^2 R_L} \\approx 0.2\\,P_{om}$。',
      '**Step 4（写全选管三指标）**：列出 ① $U_{(BR)CEO} > 2V_{CC}$（OTL 为 $> V_{CC}$）；② $I_{CM} > \\dfrac{V_{CC}}{R_L}$（OTL 为 $> \\dfrac{V_{CC}}{2R_L}$）；③ $P_{CM} > P_{T1\\max}$。',
    ],
    mustCheck: '问「静态调整二极管或 $U_{BE}$ 倍增电路的作用」必答：**克服交越失真，使功放工作在甲乙类状态**！',
    linkedProblemId: 'prob-ch8-1',
  },
  {
    id: 'tpl-10',
    chapterId: 'ch9',
    tier: 'S',
    examWeight: '第9章高频大题（8–10分）',
    title: '模板 10 · 串联型可调稳压电源四环节识别 + $U_{o\\min}\\sim U_{o\\max}$ 计算 SOP',
    trigger: '题干给出由调整管 $T_1$、稳压管 $D_Z$、采样电阻 $R_1, R_2, R_3$、比较放大管 $T_2$（或运放）组成的串联稳压电路',
    steps: [
      '**Step 1（标出四大环节 — 必考填空）**：① **调整管**：串联在输入与输出之间的功率管 $T_1$；② **基准电压**：稳压管 $D_Z$ 与限流电阻 $R$；③ **取样电路**：输出端并联的分压网络 $R_1, R_2, R_3$；④ **比较放大**：运放 $A$ 或三极管 $T_2$。',
      '**Step 2（写出基准电位 $U_{\\mathrm{ref}}$）**：若用集成运放比较，利用虚短 $u_f = U_Z$，故 $U_{\\mathrm{ref}} = U_Z$；若用三极管 $T_2$ 比较，$u_f = U_{B2} = U_Z + U_{BE2}$，故 **$U_{\\mathrm{ref}} = U_Z + U_{BE2}$**（极易漏加 $U_{BE2}$！）。',
      '**Step 3（滑片移至最上端求 $U_{o\\min}$）**：分压下支路最大为 $R_2+R_3$，由 $\\dfrac{R_2+R_3}{R_1+R_2+R_3}U_{o\\min} = U_{\\mathrm{ref}}$ 解出 $U_{o\\min}$。',
      '**Step 4（滑片移至最下端求 $U_{o\\max}$）**：分压下支路最小为 $R_3$，由 $\\dfrac{R_3}{R_1+R_2+R_3}U_{o\\max} = U_{\\mathrm{ref}}$ 解出 $U_{o\\max}$；必要时检验 $U_{I\\min} - U_{o\\max} \\ge U_{CES1}$。',
    ],
    mustCheck: '① 看清比较放大是运放（$U_Z$）还是 BJT（$U_Z+U_{BE2}$）；② 若前半部分含桥式整流+电容滤波，输入直流用 $U_I \\approx 1.2 U_2$！',
    linkedProblemId: 'prob-ch9-2',
  },
];

// =========================================================================
// 5. 6 张高密度速判对比矩阵表
// =========================================================================
export const CRAM_COMPARISON_MATRICES: CramMatrixTable[] = [
  {
    id: 'mat-fb',
    chapterId: 'ch5',
    tier: 'S',
    title: '表 1 · ★ 四大交流负反馈组态终极速判总表（期末 30 分压箱底）',
    subtitle: '判别口诀、输入/输出阻抗变化、深度负反馈估算公式与最适信号源/用途一表打尽',
    headers: ['组态类型', '取样与比较', '输入电阻 $R_{if}$', '输出电阻 $R_{of}$', '深度负反馈估算公式', '最适用途与信号源'],
    rows: [
      ['**电压串联**', '输出短路归零 · 异端输入', '增大 $(1+AF)$ 倍', '减小至 $\\frac{1}{1+AF}$', '$A_{uf} \\approx \\dfrac{1}{F_{uu}} = 1 + \\dfrac{R_f}{R_1}$', '稳定 $u_o$、电压放大器（配低内阻电压源）'],
      ['**电压并联**', '输出短路归零 · 同端输入', '减小至 $\\frac{1}{1+AF}$', '减小至 $\\frac{1}{1+AF}$', '$R_{uf}\\approx\\dfrac{1}{F_{iu}}$；$A_{usf}\\approx -\\dfrac{R_f}{R_s}$', '稳定 $u_o$、电流-电压变换（配高内阻电流源）'],
      ['**电流串联**', '输出短路仍在 · 异端输入', '增大 $(1+AF)$ 倍', '增大 $(1+AF)$ 倍', '$G_{uf}\\approx\\dfrac{1}{F_{ui}}$；$A_{uf}\\approx\\pm\\dfrac{R_L}{R_f}$', '稳定 $i_o$、电压-电流变换（压控恒流源）'],
      ['**电流并联**', '输出短路仍在 · 同端输入', '减小至 $\\frac{1}{1+AF}$', '增大 $(1+AF)$ 倍', '$A_{if}\\approx 1+\\dfrac{R_f}{R_e}$；$A_{usf}\\approx\\pm A_{if}\\dfrac{R_L}{R_s}$', '稳定 $i_o$、电流放大器（配高内阻电流源）'],
    ],
  },
  {
    id: 'mat-bjt-pin',
    chapterId: 'ch2',
    tier: 'S',
    title: '表 2 · BJT 三电极电位与三区状态 3 秒速判表',
    subtitle: '给出三脚对地电压直接锁死管型、材料与工作状态',
    headers: ['判定维度', '判别特征', '结论', '考场提醒'],
    rows: [
      ['**找材料与 B/E**', '某两脚压差 $|U_1-U_2| \\approx 0.6\\sim 0.7\\,\\mathrm{V}$', '硅管，这两脚为 B、E，第三脚为 **C**', '若压差 $\\approx 0.2\\sim 0.3\\,\\mathrm{V}$ 则是**锗管**'],
      ['**定 NPN / PNP**', '第三脚 C 电位最高（$U_C > U_B > U_E$）', '**NPN** 管（$B$ 比 $E$ 高 $0.7/0.2\\,\\mathrm{V}$）', '若 $U_E > U_B > U_C$（$C$ 最低）则为 **PNP** 管'],
      ['**放大区**', '发射结正偏，集电结反偏', '$I_C = \\beta I_B$，正常线性放大', 'NPN：$U_C > U_B > U_E$；PNP：$U_E > U_B > U_C$'],
      ['**饱和区**', '发射结正偏，集电结也正偏', '$|U_{CE}| \\approx 0.3\\,\\mathrm{V}$(硅)/$0.1\\,\\mathrm{V}$(锗)', '$I_C < \\beta I_B$，受外电路限制，引起**削底**失真'],
      ['**截止区**', '发射结反偏（或小于死区），集电结反偏', '$I_B \\approx 0, I_C \\approx 0, U_{CE} \\approx V_{CC}$', '管子相当于开关断开，引起**削顶**失真'],
    ],
  },
  {
    id: 'mat-fet',
    chapterId: 'ch3',
    tier: 'S',
    title: '表 3 · 六大类场效应管转移特性曲线与偏置方式速判表',
    subtitle: '一看 $u_{GS}=0$ 有无 $i_D$，二看导通延伸方向，三看允许偏置电路',
    headers: ['场效应管类型', '$u_{GS}=0$ 时 $i_D$', '恒流区 $u_{GS}$ 范围', '允许偏置电路', '开启/夹断压符号'],
    rows: [
      ['**N 沟道 JFET**', '$I_{DSS} > 0$', '$U_{GS(\\mathrm{off})} < u_{GS} \\le 0$（仅左象限）', '自给偏压 / 分压偏置', '$U_{GS(\\mathrm{off})} < 0$'],
      ['**P 沟道 JFET**', '$I_{DSS} > 0$', '$0 \\le u_{GS} < U_{GS(\\mathrm{off})}$（仅右象限）', '自给偏压 / 分压偏置', '$U_{GS(\\mathrm{off})} > 0$'],
      ['**N 沟道耗尽型 MOS**', '$I_{DSS} > 0$', '$u_{GS} > U_{GS(\\mathrm{off})}$（跨左右两象限）', '自给 / 分压 / 零偏置', '$U_{GS(\\mathrm{off})} < 0$'],
      ['**P 沟道耗尽型 MOS**', '$I_{DSS} > 0$', '$u_{GS} < U_{GS(\\mathrm{off})}$（跨左右两象限）', '自给 / 分压 / 零偏置', '$U_{GS(\\mathrm{off})} > 0$'],
      ['**N 沟道增强型 MOS**', '**$0$**', '$u_{GS} > U_{GS(\\mathrm{th})} > 0$（仅右象限）', '**仅分压偏置（禁自偏！）**', '$U_{GS(\\mathrm{th})} > 0$'],
      ['**P 沟道增强型 MOS**', '**$0$**', '$u_{GS} < U_{GS(\\mathrm{th})} < 0$（仅左象限）', '**仅分压偏置（禁自偏！）**', '$U_{GS(\\mathrm{th})} < 0$'],
    ],
  },
  {
    id: 'mat-amp',
    chapterId: 'ch2',
    tier: 'S',
    title: '表 4 · 五大基本放大组态（CE / CC / CB / CS / CD）核心指标总表',
    subtitle: '考场选型题、阻抗匹配题、多级组合分析直接照查',
    headers: ['组态', '电压增益 $A_u$', '相位', '输入电阻 $R_i$', '输出电阻 $R_o$', '典型定位'],
    rows: [
      ['**共射 CE**', '高：$-\\dfrac{\\beta R\'_L}{r_{be}}$', '反相 $180^\\circ$', '中：$R_b\\parallel r_{be}$', '中：$R_c$', '主电压/电流放大级'],
      ['**共集 CC（射随）**', '略小于 $1$（$\\approx +1$）', '同相 $0^\\circ$', '极大：$R_b\\parallel[r_{be}+(1+\\beta)R\'_L]$', '极小：$R_e\\parallel\\dfrac{r_{be}+R\'_s}{1+\\beta}$', '高阻输入级 / 低阻输出缓冲级'],
      ['**共基 CB**', '高：$+\\dfrac{\\beta R\'_L}{r_{be}}$', '同相 $0^\\circ$', '极小：$\\approx \\dfrac{r_{be}}{1+\\beta}$', '中：$R_c$', '高频宽带放大、消密勒效应'],
      ['**共源 CS（FET）**', '中高：$-g_m R\'_L$', '反相 $180^\\circ$', '极高：$R_{g3}+R_{g1}\\parallel R_{g2}$', '中：$R_d$', '高内阻信号源输入放大级'],
      ['**共漏 CD（源随）**', '略小于 $1$：$\\dfrac{g_m R\'_L}{1+g_m R\'_L}$', '同相 $0^\\circ$', '极高', '极小：$R_s\\parallel\\dfrac{1}{g_m}$', '超高阻电压缓冲隔离级'],
    ],
  },
  {
    id: 'mat-diff',
    chapterId: 'ch4',
    tier: 'S',
    title: '表 5 · 差分放大四种输入输出接法公式全对照表',
    subtitle: '重点盯住「单端输出 $A_{ud}$ 减半」「共模分母 $2(1+\\beta)R_e$」「$R_{id}$ 恒不变」三大铁律',
    headers: ['接法', '差模增益 $A_{ud}$', '共模增益 $A_{uc}$', '共模抑制比 $K_{\\mathrm{CMR}}$', '差模输入 $R_{id}$', '输出电阻 $R_o$'],
    rows: [
      ['**双入双出**', '$-\\dfrac{\\beta(R_c\\parallel\\frac{1}{2}R_L)}{R_b+r_{be}}$', '$0$（完全对称）', '$\\infty$', '$2(R_b+r_{be})$', '$2R_c$'],
      ['**双入单出**', '$\\mp\\dfrac{\\beta(R_c\\parallel R_L)}{2(R_b+r_{be})}$', '$-\\dfrac{\\beta(R_c\\parallel R_L)}{R_b+r_{be}+2(1+\\beta)R_e}$', '$\\dfrac{R_b+r_{be}+2(1+\\beta)R_e}{2(R_b+r_{be})}$', '$2(R_b+r_{be})$', '$R_c$'],
      ['**单入双出**', '同双入双出（不减半！）', '$0$', '$\\infty$', '$2(R_b+r_{be})$', '$2R_c$'],
      ['**单入单出**', '同双入单出（减半！）', '同双入单出', '同双入单出', '$2(R_b+r_{be})$', '$R_c$'],
    ],
  },
  {
    id: 'mat-osc-rect',
    chapterId: 'all',
    tier: 'S',
    title: '表 6 · 正弦振荡四大电路 & 单相整流滤波四大结构速查表',
    subtitle: '第 7 章与第 9 章所有填空/选择/选管高频参数一次收齐',
    headers: ['电路类型', '核心频率 / 输出电压公式', '起振 / 选管条件', '波形特点与考场关键字'],
    rows: [
      ['**RC 桥式（文氏桥）**', '$f_0 = \\dfrac{1}{2\\pi RC}$', '$A_{uf} = 1+\\dfrac{R_f}{R_1} > 3$（$R_f > 2R_1$）', '中低频（$<1\\,\\mathrm{MHz}$）、同相正反馈、稳幅靠热敏/二极管'],
      ['**电容三点式**', '$f_0 = \\dfrac{1}{2\\pi\\sqrt{L\\frac{C_1 C_2}{C_1+C_2}}}$', '射同基反（$C_1, C_2$ 接射极，$L$ 接基集）', '高次谐波被电容旁路，**波形好、频率高**，调频不便'],
      ['**电感三点式**', '$f_0 = \\dfrac{1}{2\\pi\\sqrt{(L_1+L_2+2M)C}}$', '射同基反（$L_1, L_2$ 接射极，$C$ 接基集）', '**易起振、调频方便**，但谐波分量大、**波形差**'],
      ['**石英晶振**', '串联：$f_0=f_s$；并联：$f_s<f_0<f_p$', '并联型在 $(f_s, f_p)$ 内呈**感性**', '超高品质因数 $Q$，**频率稳定度极高**'],
      ['**单相半波整流**', '无滤波 $0.45U_2$', '$I_D = I_o$；$U_{RM} = \\sqrt{2}U_2$（电容滤波 $2\\sqrt{2}U_2$）', '效率低、脉动大、变压器有直流磁化'],
      ['**单相全波（中心抽头）**', '无滤波 $0.9U_2$', '$I_D = 0.5I_o$；反压翻倍 **$U_{RM} = 2\\sqrt{2}U_2$**', '只用 2 管但变压器需中心抽头且二极管反压高'],
      ['**单相桥式（无滤波）**', '$U_o = 0.9U_2$', '$I_D = 0.5I_o$；$U_{RM} = \\sqrt{2}U_2$', '最常用 4 管桥，断一管变半波（$0.45U_2$）'],
      ['**单相桥式 + 电容滤波**', '满载 **$1.2U_2$** · 空载 **$\\sqrt{2}U_2$**', '$R_L C \\ge (3\\sim 5)\\dfrac{T}{2}$；$U_{RM} = \\sqrt{2}U_2$', '重负载性能差，适用于小电流负载；电感滤波适大电流'],
    ],
  },
];

// =========================================================================
// 6. 20 条考场血泪避坑红黑榜（遮挡模式下隐藏正解，考前排雷）
// =========================================================================
export const CRAM_TRAPS: CramTrapItem[] = [
  {
    id: 'trap-1',
    chapterId: 'ch2',
    tier: 'S',
    title: '算 $r_{be}$ 忘记把 $\\Omega$ 换成 $\\mathrm{k\\Omega}$',
    wrong: '直接把 $r_{be} = 863$ 当成 $863\\,\\mathrm{k\\Omega}$ 代入 $A_u = -\\beta R\'_L/r_{be}$，结果小了 $1000$ 倍！',
    right: '$r_{be} = 200 + (1+\\beta)\\dfrac{26\\,\\mathrm{mV}}{I_{EQ}(\\mathrm{mA})}$ 算出单位是 **$\\Omega$**，代入 $\\mathrm{k\\Omega}$ 公式前务必除以 $1000$（$0.863\\,\\mathrm{k\\Omega}$）！',
  },
  {
    id: 'trap-2',
    chapterId: 'ch2',
    tier: 'S',
    title: '求源电压放大倍数 $A_{us}$ 漏乘分压系数',
    wrong: '题目明明问 $A_{us} = u_o / u_s$，却直接写了 $A_u = u_o / u_i$ 的数值。',
    right: '只要信号源带内阻 $R_s$，必乘输入分压比：$A_{us} = \\dfrac{R_i}{R_i + R_s}\\,A_u$！',
  },
  {
    id: 'trap-3',
    chapterId: 'ch2',
    tier: 'S',
    title: 'NPN 共射「饱和削底 / 截止削顶」记反',
    wrong: '以为 Q 点太高就是削顶、Q 点太低就是削底（按输入波形想当然了）。',
    right: '共射输出反相！NPN 共射记住四字口诀 **「饱底截顶」**：Q 点过高（$R_b$ 太小）→ 饱和失真（$u_o$ 削底）；Q 点过低（$R_b$ 太大）→ 截止失真（$u_o$ 削顶）！',
  },
  {
    id: 'trap-4',
    chapterId: 'ch2',
    tier: 'S',
    title: '算分压偏置 $U_{CEQ}$ 时漏掉射极电阻 $R_e$',
    wrong: '习惯性写 $U_{CEQ} = V_{CC} - I_{CQ}R_c$，忘了下面还有 $R_e$ 的压降。',
    right: '直流通路电容 $C_e$ 开路，集射压降必扣两处：$U_{CEQ} = V_{CC} - I_{CQ}(R_c + R_e)$！',
  },
  {
    id: 'trap-5',
    chapterId: 'ch3',
    tier: 'S',
    title: '给增强型 MOSFET 用自给偏压电路',
    wrong: '看到场效应管一律画个射极电阻 $R_s$、栅极单接电阻 $R_g$ 到地。',
    right: '增强型 MOSFET 开启需要与漏极同号栅压（N 沟道需 $u_{GS}>U_{GS(\\mathrm{th})}>0$），**绝不可用自给偏压**，必须用分压式偏置！',
  },
  {
    id: 'trap-6',
    chapterId: 'ch4',
    tier: 'S',
    title: '差分放大共模半电路忘把 $R_e$ 翻倍成 $2R_e$',
    wrong: '算 $A_{uc}$ 时分母写 $R_b + r_{be} + (1+\\beta)R_e$，直接算错一倍！',
    right: '两管共模发射极电流同向汇入 $R_e$（总流 $2i_{ec}$），等效折算到半电路必为 **$2R_e$**：分母是 $R_b + r_{be} + 2(1+\\beta)R_e$！',
  },
  {
    id: 'trap-7',
    chapterId: 'ch4',
    tier: 'S',
    title: '双端输出差分放大忘折半负载 $R_L$，或单端输出忘把 $A_{ud}$ 减半',
    wrong: '双入双出代 $R_c \\parallel R_L$；或双入单出直接抄双出公式不除以 $2$。',
    right: '双入双出半电路负载是 **$\\dfrac{1}{2}R_L$**；双入单出负载是 $R_L$ 但 **$A_{ud}$ 减半**（分母乘 $2$）！',
  },
  {
    id: 'trap-8',
    chapterId: 'ch4',
    tier: 'S',
    title: '$K_{\\mathrm{CMR}}$ 换算分贝误用 $10\\lg$',
    wrong: '把 $K_{\\mathrm{CMR}} = 1000$ 算成 $10\\lg 1000 = 30\\,\\mathrm{dB}$。',
    right: '$K_{\\mathrm{CMR}}$ 是电压增益之比，换算分贝必须用 **$20\\lg|A_{ud}/A_{uc}|$**（$1000 \\leftrightarrow 60\\,\\mathrm{dB}$），只有功率比才用 $10\\lg$！',
  },
  {
    id: 'trap-9',
    chapterId: 'ch5',
    tier: 'S',
    title: '★ 判电压/电流负反馈误用「断开负载」',
    wrong: '断开负载 $R_L$ 看反馈在不在，导致带射极输出电阻的电压反馈被误判为电流反馈！',
    right: '唯一权威判法：**令输出电压交流短路（$u_o = 0$）**——反馈消失是电压反馈，反馈仍在是电流反馈！',
  },
  {
    id: 'trap-10',
    chapterId: 'ch5',
    tier: 'S',
    title: '★ 认为负反馈能消除一切噪声和输入端失真',
    wrong: '判断题看到「引入负反馈可以提高信噪比、抑制输入信号的干扰」直接选对。',
    right: '负反馈**只能抑制反馈环内部**产生的失真和噪声，对输入信号本身自带的噪声/干扰**完全无效**！',
  },
  {
    id: 'trap-11',
    chapterId: 'ch5',
    tier: 'S',
    title: '★ 理想电压源（$R_s=0$）接并联负反馈仍认为有效',
    wrong: '低内阻信号源配并联负反馈、高内阻信号源配串联负反馈。',
    right: '$R_s=0$ 时输入节点电压被电源死死钳住，并联反馈电流全部流入电源，**并联负反馈失效**！记住：**小 $R_s$ 选串联，大 $R_s$ 选并联**！',
  },
  {
    id: 'trap-12',
    chapterId: 'ch5',
    tier: 'S',
    title: '★ 串联负反馈瞬时极性判错「同相才是负反馈」',
    wrong: '误以为反馈回来的极性跟输入相反才叫负反馈，把串联负反馈判成了正反馈！',
    right: '串联比较电压 $u_{id} = u_i - u_f$，所以输入端和反馈端瞬时极性**相同**（同为 $\\oplus$）才是负反馈；并联比较电流，反馈端极性与输入**相反**（吸走电流）才是负反馈！',
  },
  {
    id: 'trap-13',
    chapterId: 'ch6',
    tier: 'S',
    title: '对电压比较器误用「虚短 $u_+ = u_-$」求输出',
    wrong: '看到运放就不假思索令 $u_+ = u_-$ 列式算 $u_o$。',
    right: '先看反馈！开环或仅接**正反馈**的运放处于非线性饱和区，输出只能是 $\\pm U_{OM}$ 或 $\\pm U_Z$，**禁用虚短**，仅在临界翻转瞬间令 $u_+=u_-$ 求门限！',
  },
  {
    id: 'trap-14',
    chapterId: 'ch6',
    tier: 'A',
    title: '二阶有源滤波器起振边界 $A_{uf} < 3$ 与文氏桥记混',
    wrong: '二阶同相压控滤波器把 $R_f / R_1$ 选得大于 $2$，结果滤波器自己起振了。',
    right: '二阶 VCVS 滤波器要求稳定 **$A_{uf} < 3$**（$R_f < 2R_1$）；第 7 章 RC 文氏桥振荡器要求起振 **$A_{uf} > 3$**（$R_f > 2R_1$）！',
  },
  {
    id: 'trap-15',
    chapterId: 'ch7',
    tier: 'S',
    title: 'RC 桥式起振条件误写成 $R_f > 3R_1$',
    wrong: '背了「增益大于 3」，手一滑写成 $R_f > 3R_1$。',
    right: '同相比例增益 $A_{uf} = 1 + \\dfrac{R_f}{R_1} > 3 \\iff$ **$R_f > 2R_1$**！千万别漏那个「$1+$」！',
  },
  {
    id: 'trap-16',
    chapterId: 'ch7',
    tier: 'A',
    title: '判振荡电路只看相位「射同基反」，忘了查直流通路',
    wrong: '交流满足「射同基反」就直接写「能起振」，漏掉了集电极被电容隔直或偏置短路！',
    right: '判起振必须连过两关：**① 直流通路先确保放大管正常偏置在放大区**；② 交流通路再验相位正反馈与起振幅值！',
  },
  {
    id: 'trap-17',
    chapterId: 'ch8',
    tier: 'S',
    title: '以为乙类功放最大管耗发生在最大输出功率处',
    wrong: '拿 $P_{V\\max} - P_{om}$ 除以 $2$ 来当单管最大管耗选管，导致选出的功率管在半载时烧毁！',
    right: '单管最大管耗出现在 **$U_{om} = \\dfrac{2}{\\pi}V_{CC} \\approx 0.64 V_{CC}$** 处，等于 **$P_{T1\\max} = \\dfrac{V_{CC}^2}{\\pi^2 R_L} \\approx 0.2\\,P_{om}$**（远大于满功率时的单管管耗 $0.137 P_{om}$）！',
  },
  {
    id: 'trap-18',
    chapterId: 'ch8',
    tier: 'S',
    title: '单电源 OTL 功放错代双电源 OCL 公式',
    wrong: '看到单电源 $V_{CC} = 12\\,\\mathrm{V}$ 的 OTL 电路，直接算 $P_{om} = 12^2 / (2R_L)$，大错 4 倍！',
    right: 'OTL 单电源全部公式把 $V_{CC}$ 换作 **$\\dfrac{1}{2}V_{CC}$**：$P_{om} = \\dfrac{(V_{CC}/2)^2}{2R_L} = \\dfrac{V_{CC}^2}{8R_L}$！',
  },
  {
    id: 'trap-19',
    chapterId: 'ch9',
    tier: 'S',
    title: 'CW79XX 三端稳压器漏写负号',
    wrong: '填空题写 `CW7915` 的输出电压为 $15\\,\\mathrm{V}$。',
    right: '`78XX` 是正压，`79XX` 是**负压**！`CW7915` 必须明确写出 **$-15\\,\\mathrm{V}$**！',
  },
  {
    id: 'trap-20',
    chapterId: 'ch9',
    tier: 'S',
    title: '串联型稳压电源电位器滑片上下与输出高低搞反',
    wrong: '凭直觉以为滑片往上滑输出电压就升高。',
    right: '死记口诀 **「上滑压降、下滑压升」**：滑片到最上端时采样分压比最大，负反馈把输出压到 **$U_{o\\min}$**；滑片到最下端时输出升至 **$U_{o\\max}$**！',
  },
];

// Export entire Cram Sheet as clean Markdown for printing / Obsidian / Notion review
export function exportCramSheetMarkdown(): string {
  const lines: string[] = [
    '# 广工《模拟电子技术》考前必背高回报速查手册',
    '',
    '> 覆盖全 9 章（重点强化第 5 章负反馈 30 分）物理常数、黄金量级换算、dB 分贝、41 条核心公式、30 条秒杀二级结论、10 套大题标准模板、6 张速判总表与 20 条血泪避坑。',
    '',
    '## 一、物理常数、防错 10³ 倍单位换算、dB 分贝与整流/稳压速查',
    '',
    '| 级别 | 项目 | 必背数值 / 换算 | 考场提醒 |',
    '| :--- | :--- | :--- | :--- |',
  ];
  for (const r of CRAM_CONSTANTS_AND_UNITS) {
    lines.push(`| ${r.tier} | ${r.item} | ${r.value} | ${r.note} |`);
  }

  lines.push('', '## 二、全 9 章核心必背公式（41 条）', '');
  for (const f of CRAM_FORMULAS) {
    lines.push(`### [${f.tier}级 · ${f.chapterId.toUpperCase()}] ${f.title}`);
    lines.push(`- **公式**：${f.formula}`);
    lines.push(`- **适用前提**：${f.condition}`);
    lines.push(`- **考场秒算**：${f.shortcut}`, '');
  }

  lines.push('## 三、秒杀二级结论（30 条，选择/判断/填空直接套）', '');
  for (const c of CRAM_SECONDARY_CONCLUSIONS) {
    lines.push(`- **[${c.tier}级 · ${c.chapterId.toUpperCase()} · ${c.tag}] ${c.cue}**：${c.conclusion}（本质：${c.why}）`);
  }

  lines.push('', '## 四、大题标准解题模板与套路（10 套）', '');
  for (const t of CRAM_TEMPLATES) {
    lines.push(`### ${t.title}（${t.examWeight}）`);
    lines.push(`- **触发特征**：${t.trigger}`);
    t.steps.forEach((s) => lines.push(`  - ${s}`));
    lines.push(`- **交卷前必查**：${t.mustCheck}`, '');
  }

  lines.push('## 五、六大高频速判对照矩阵', '');
  for (const m of CRAM_COMPARISON_MATRICES) {
    lines.push(`### ${m.title}`, '');
    lines.push('| ' + m.headers.join(' | ') + ' |');
    lines.push('| ' + m.headers.map(() => ':---').join(' | ') + ' |');
    for (const row of m.rows) {
      lines.push('| ' + row.join(' | ') + ' |');
    }
    lines.push('');
  }

  lines.push('## 六、考场血泪避坑红黑榜（20 条）', '');
  for (const tr of CRAM_TRAPS) {
    lines.push(`- **[${tr.chapterId.toUpperCase()}] ${tr.title}**`);
    lines.push(`  - ❌ 常见错解：${tr.wrong}`);
    lines.push(`  - ✅ 考场正解：${tr.right}`);
  }
  lines.push('');
  return lines.join('\n');
}
