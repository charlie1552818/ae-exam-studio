import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Calculator,
  Camera,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  Cpu,
  Flame,
  Layers,
  Play,
  Presentation,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Target,
  XCircle,
} from 'lucide-react';
import type {
  MockExamDataset,
  MockPracticeState,
  UserAnnotationState,
} from '../types';
import type { StudyCardSummary, StudyProblemSummary } from '../data/studyIndex.generated';
import { RichInline } from './RichExamContent';
import { TextbookMarginCard, type TextbookMarginAnchorData } from './TextbookMarginCard';
import { copyQuestionScreenshotToClipboard } from '../utils/questionScreenshot';

type SprintSubTab = 'guide' | 'drill' | 'calc' | 'practice';

interface FeedbackSprintStudioProps {
  cardIndex: StudyCardSummary[];
  problemIndex: StudyProblemSummary[];
  userState: UserAnnotationState;
  mockPractice: MockPracticeState;
  mockDataset: MockExamDataset | null;
  onToggleChecked: (key: string, aliasKey?: string) => void;
  onUpdateCustomNote: (key: string, note: string, aliasKey?: string) => void;
  onOpenContext: (corpusId: string, highlight?: string) => void;
  onJumpToPaper: (paperId: number, questionIdx?: number) => void;
  onJumpToChapterQuiz: (chapterId: string) => void;
  onJumpToCard: (cardId: string) => void;
  onJumpToProblem: (problemId: string) => void;
  onOpenPptRef: (docFile: string, slideNum: number) => void;
}

/* ==================== 30-Point Exam Breakdown Data ==================== */
const EXAM_BREAKDOWN = [
  {
    id: 'concept',
    label: '一、概念、性能与选型',
    points: '6–8 分',
    pct: 22,
    types: '单选 / 判断 / 填空',
    core: '直/交流作用边界、环内/环外噪声、信号源内阻匹配（串小并大）、按需选四种组态、受控源对应关系。',
    paperId: 27,
  },
  {
    id: 'judge',
    label: '二、看图判极性与组态',
    points: '8–10 分',
    pct: 30,
    types: '看图判别 / 多图填空',
    core: '瞬时极性法（共射/共源反相，共集/共基同相，差分对 $c_1(-)/c_2(+)$）、输出短路法判电压/电流、同点并/异端串、旁路电容与正反馈陷阱。',
    paperId: 27,
  },
  {
    id: 'wiring',
    label: '三、补画反馈与改错',
    points: '4–6 分',
    pct: 15,
    types: '连线设计 / 改错题',
    core: '按稳定电压/电流、增/减 $R_i$ 要求选定反馈支路接点，用瞬时极性验负反馈，分立电路别忘串隔直电容 $C_f$ 护 Q 点。',
    paperId: 28,
  },
  {
    id: 'deep',
    label: '四、深度负反馈估算大题',
    points: '10–12 分',
    pct: 25,
    types: '压轴综合计算大题',
    core: '虚短/虚断（$u_i\\approx u_f$ 或 $i_i\\approx i_f$）求 $\\dot{A}_{uf}$ / $\\dot{A}_{usf}$；重点盯防电流反馈的 $R_L$、分流支路、T 型网络与正负号检验！',
    paperId: 29,
  },
  {
    id: 'osc',
    label: '五、定量指标与自激补偿',
    points: '2–4 分',
    pct: 8,
    types: '计算附问 / 简答题',
    core: '以 $1+AF$ 算稳定性、$R_{if}/R_{of}$、$f_{Hf}/f_{Lf}$；三级为何易自激（$-270^\\circ$ 必过 $-180^\\circ$）、$G_m\\le -10\\text{ dB}$、$\\phi_m\\ge 45^\\circ$、滞后/密勒补偿。',
    paperId: 28,
  },
];

const FOUR_TOPO_ROWS = [
  {
    name: '电压串联负反馈',
    vc: 'VCVS（压控电压源）',
    sample: '采样 $u_o$（令 $u_o=0$ 消失）',
    compare: '异端电压求和（$u_i\\approx u_f$）',
    rif: '$(1+AF)R_i$ ↑',
    rof: '$R_o/(1+AF)$ ↓',
    src: '低内阻电压源（$R_s$ 越小越好）',
    formula: '$\\dot{A}_{uf} \\approx \\dfrac{1}{F_{uu}} = 1+\\dfrac{R_f}{R_1}$',
  },
  {
    name: '电压并联负反馈',
    vc: 'CCVS（流控电压源）',
    sample: '采样 $u_o$（令 $u_o=0$ 消失）',
    compare: '同点电流求和（$i_i\\approx i_f$）',
    rif: '$R_i/(1+AF)$ ↓',
    rof: '$R_o/(1+AF)$ ↓',
    src: '高内阻电流源（$R_s$ 越大越好）',
    formula: '$\\dot{R}_{uf}\\approx\\dfrac{1}{F_{iu}}\\Rightarrow \\dot{A}_{usf}\\approx -\\dfrac{R_f}{R_s}$',
  },
  {
    name: '电流串联负反馈',
    vc: 'VCCS（压控电流源）',
    sample: '采样 $i_o$（令 $u_o=0$ 仍在）',
    compare: '异端电压求和（$u_i\\approx u_f$）',
    rif: '$(1+AF)R_i$ ↑',
    rof: '$(1+AF)R_o$ ↑',
    src: '低内阻电压源（$R_s$ 越小越好）',
    formula: '$\\dot{G}_{uf}\\approx\\dfrac{1}{F_{ui}}\\Rightarrow \\dot{A}_{uf}\\approx \\pm\\dfrac{R_L}{R_e}$',
  },
  {
    name: '电流并联负反馈',
    vc: 'CCCS（流控电流源）',
    sample: '采样 $i_o$（令 $u_o=0$ 仍在）',
    compare: '同点电流求和（$i_i\\approx i_f$）',
    rif: '$R_i/(1+AF)$ ↓',
    rof: '$(1+AF)R_o$ ↑',
    src: '高内阻电流源（$R_s$ 越大越好）',
    formula: '$\\dot{A}_{if}\\approx 1+\\dfrac{R_f}{R_e}\\Rightarrow \\dot{A}_{usf}\\approx \\pm\\left(1+\\dfrac{R_f}{R_e}\\right)\\dfrac{R_L}{R_s}$',
  },
];

const DEEP_TEMPLATES = [
  {
    tag: '模板 1 · 电压串联',
    title: '标准同相 / 两级共射 / 差分+PNP 级联',
    formula: '$\\dot{U}_i \\approx \\dot{U}_f = \\dfrac{R_1}{R_1+R_f}\\dot{U}_o \\;\\Longrightarrow\\; \\dot{A}_{uf} \\approx +\\left(1+\\dfrac{R_f}{R_1}\\right)$',
    tip: '与负载 $R_L$ 无关！若两级反相运放将 $u_i$ 接 $A_1(-)$、反馈接 $A_1(+)$（如专项图 9），同样是同相电压串联，结果为正！',
  },
  {
    tag: '模板 2 · 电压并联',
    title: '反相放大 / 共基输入级并联',
    formula: '$u_- \\approx 0,\\; \\dot{I}_1 = \\dfrac{\\dot{U}_i}{R_1} \\approx \\dot{I}_f = -\\dfrac{\\dot{U}_o}{R_f} \\;\\Longrightarrow\\; \\dot{A}_{uf} \\approx -\\dfrac{R_f}{R_1}$',
    tip: '求源电压增益 $\\dot{A}_{usf}$ 时分母用 $R_s + R_1$；虚地使接在该节点的旁路接地电阻（如 $R_{e1}$）交流电流近似为零！',
  },
  {
    tag: '模板 3 · T 型反馈网络',
    title: '中等阻值实现高增益（高频压轴）',
    formula: '$\\dot{U}_M = -\\dfrac{R_2}{R_1}\\dot{U}_i \\;\\Longrightarrow\\; \\dot{A}_{uf} = -\\dfrac{R_2 + R_4 + \\dfrac{R_2 R_4}{R_3}}{R_1}$',
    tip: '别死背！用虚地得 $i_2 = u_i/R_1$ → 求中点 $u_M$ → 节点 $M$ 列 KCL 求 $i_4$ → 得 $u_o = u_M - i_4 R_4$，30 秒现推 0 失误。',
  },
  {
    tag: '模板 4 · 电流串联',
    title: '运放/差分 + BJT 射极采样（含分流坑）',
    formula: '$\\dot{U}_e = \\left(1+\\dfrac{R_f}{R_1}\\right)\\dot{U}_i,\\; \\dot{I}_c\\approx\\dot{I}_e = \\dfrac{\\dot{U}_e}{R_e} + \\dfrac{\\dot{U}_e}{R_f+R_1} \\;\\Longrightarrow\\; \\dot{A}_{uf} = -\\dfrac{R_L}{R_e}\\left(1+\\dfrac{R_f+R_e}{R_1}\\right)$',
    tip: '① 集电极输出 $\\dot{U}_o = -\\dot{I}_c R_L$ 必带负号；② 若 $R_1$ 与 $R_e$ 同量级，切不可漏掉反馈支路分流项 $\\dot{U}_e/(R_f+R_1)$！',
  },
  {
    tag: '模板 5 · 电流并联',
    title: '射极/悬浮负载分流反馈（双步换算）',
    formula: '$\\dot{I}_f = \\dfrac{\\dot{U}_i}{R_1},\\; \\dot{U}_e = -\\dot{I}_f R_f,\\; \\dot{I}_o = \\mp\\left(1+\\dfrac{R_f}{R_e}\\right)\\dot{I}_f \\;\\Longrightarrow\\; \\dot{A}_{uf} = \\pm\\left(1+\\dfrac{R_f}{R_e}\\right)\\dfrac{R_L}{R_1}$',
    tip: '先算电流分流比 $1+R_f/R_e$，再乘 $R_L/R_1$，最后**必须用瞬时极性法核对 $\\dot{U}_o$ 与 $\\dot{U}_i$ 是同相(+)还是反相(-)**！',
  },
  {
    tag: '模板 6 · 补画连线与改错',
    title: '四步工程验收法（保 4–6 分不丢）',
    formula: '① 标各级瞬时极性 $\\to$ ② 稳压取 $u_o$ / 稳流取 $R_e$ $\\to$ ③ 增 $R_i$ 接异端 / 减 $R_i$ 接同点 $\\to$ ④ 验负反馈并串隔直 $C_f$',
    tip: '改错题最常埋两颗雷：偶数/奇数次反相接反成正反馈 + 分立电路未加 $C_f$ 导致高压直流倒灌破坏静态工作点 Q！',
  },
];

const FATAL_TRAPS = [
  {
    title: '雷区 1：看到“输出接回 $e_1$”就写电压串联负反馈',
    fix: '先数反相级数！两级共射（2 次反相）接 $e_1$ 是负反馈；**三级共射（3 次反相）接 $e_1$ 是正反馈！**（见闯关第 5 关）',
  },
  {
    title: '雷区 2：漏看射极旁路电容 $C_{e1}$',
    fix: '若反馈电阻接在被大电容 $C_{e1}$ 旁路接地的发射极上，交流通路 $u_{e1}\\equiv 0$ → **只有直流反馈，无交流级间反馈！**（见闯关第 6 关）',
  },
  {
    title: '雷区 3：看到“反馈接发射极 $e_1$”就以为是串联',
    fix: '看输入端在哪！若第一级是**共基极电路（信号从 $e_1$ 输入）**，反馈也接 $e_1$ 就是**同点并联反馈**，且共基极**同相**！（见闯关第 7 关）',
  },
  {
    title: '雷区 4：看到“接运放同相端 `+`”就断定是正反馈',
    fix: '多级运放经过两次反相（如 $A_1(-)\\to A_2(-)$）后输出同相，反馈送回 $A_1(+)$ 反而使 $u_{id}=u_+-u_-$ 减小，是**正宗负反馈**！',
  },
  {
    title: '雷区 5：混用电压稳定与电流稳定 / 环内与环外噪声',
    fix: '电压负反馈稳 $U_o$ 时，负载 $R_L$ 变动必然导致 $I_o = U_o/R_L$ 变化；负反馈**不能**抑制从输入端混入的环外噪声！',
  },
  {
    title: '雷区 6：算深度负反馈漏掉 $R_L$ 或搞反正负号',
    fix: '电压反馈最终 $\\dot{A}_{uf}$ 与 $R_L$ 无关；**电流反馈的 $\\dot{A}_{uf}$ 必含 $R_L$**！算完数值务必用瞬时极性核对 $\\dot{U}_o$ 与 $\\dot{U}_i$ 同/反相。',
  },
];

/* ==================== Interactive 8-Circuit Drill Data ==================== */
interface DrillCircuit {
  id: string;
  num: number;
  title: string;
  badge: string;
  svg: string;
  prompt: string;
  ans: {
    acdc: '交流' | '直流' | '交、直流';
    polarity: '负反馈' | '正反馈';
    sample: '电压反馈' | '电流反馈' | '无交流反馈';
    compare: '串联反馈' | '并联反馈' | '无交流反馈';
    rif: '增大' | '减小' | '交流不变';
    rof: '增大' | '减小' | '交流不变';
  };
  trace: string;
  shortTest: string;
  gainFormula: string;
  pitfall: string;
  textbookAnchor: TextbookMarginAnchorData;
}

const DRILL_CIRCUITS: DrillCircuit[] = [
  {
    id: 'fb_sp_01',
    num: 1,
    title: '两级共射分立电路（$C_f, R_f$ 从输出接回 $e_1$）',
    badge: '必考母题',
    svg: 'circuits/fb_sp_01.svg',
    prompt: '判别图中蓝色支路（$C_f, R_f$）引入的**级间**反馈类型及对交流 $R_{if}, R_{of}$ 的影响（所有电容对交流短路）。',
    ans: { acdc: '交流', polarity: '负反馈', sample: '电压反馈', compare: '串联反馈', rif: '增大', rof: '减小' },
    trace: '$\\dot{U}_i(+) \\to b_1(+) \\to c_1(-) \\to b_2(-) \\to c_2(+) \\to \\dot{U}_o(+) \\xrightarrow{R_f, C_f} e_1(+)$；因 $u_{be1}=u_{b1}-u_{e1}$ 减小 → 负反馈。',
    shortTest: '令 $\\dot{U}_o = 0$（输出短路接地），反馈支路右端电位为 0，反馈消失 → 电压反馈；$u_i$ 在 $b_1$、$u_f$ 在 $e_1$（异端）→ 串联反馈。',
    gainFormula: '$\\dot{A}_{uf} \\approx 1 + \\dfrac{R_f}{R_{e1}}$（与 $R_L$ 无关）',
    pitfall: '注意 $C_f$（及 $C_3$）阻断直流，故该级间反馈为**仅交流**电压串联负反馈；$R_{e1}$ 自身另有本级直流负反馈。',
    textbookAnchor: {
      corpusId: 'tb-02529',
      page: 'P154',
      paraIndex: 76,
      section: '5.2 反馈的分类与判断方法',
      searchPrefix: '在串联反馈中，反馈信号与输入信号以电压形式在输入回路',
      fullText: '在串联反馈中，反馈信号与输入信号以电压形式在输入回路中串联叠加，串联反馈会提高电路的输入阻抗，适用于需要高输入阻抗的场景。',
      highlight: '反馈信号与输入信号以电压形式在输入回路中串联叠加，串联反馈会提高电路的输入阻抗',
      priorityTag: '组态判别',
      marginNote: '【组态判别】两级共射把输出经 $C_f,R_f$ 接回 $e_1$：输入在 $b_1$、反馈在 $e_1$（异端电压求和→串联），$R_{if}$ 增大、$R_{of}$ 减小；因有 $C_f$ 仅交流反馈，深度估算 $\\dot{A}_{uf}\\approx 1+R_f/R_{e1}$。',
    },
  },
  {
    id: 'fb_sp_02',
    num: 2,
    title: '双运放级联电路（$A_1$ 反相 + $A_2$ 同相，$R_f$ 回 $A_{1-}$）',
    badge: '基础必拿',
    svg: 'circuits/fb_sp_02.svg',
    prompt: '判别图中蓝色电阻 $R_f$ 引入的级间反馈类型及对输入/输出电阻的影响。',
    ans: { acdc: '交、直流', polarity: '负反馈', sample: '电压反馈', compare: '并联反馈', rif: '减小', rof: '减小' },
    trace: '$\\dot{U}_i(+) \\to A_{1-}(+) \\to u_{o1}(-) \\to A_{2+}(-) \\to \\dot{U}_o(-) \\xrightarrow{R_f} A_{1-}$（拉低反相端 / 分流输入电流）→ 负反馈。',
    shortTest: '令 $\\dot{U}_o=0$，反馈支路接地无反馈电流 → 电压反馈；$R_1$ 与 $R_f$ 汇于同一节点 $A_{1-}$ → 并联反馈；全电路直耦 → 交、直流。',
    gainFormula: '$\\dot{A}_{uf} \\approx -\\dfrac{R_f}{R_1}$',
    pitfall: '两级运放先逐级看接在 `+` 还是 `-` 端，$A_2$ 接 `+` 端为同相，故总开环只反相一次。',
    textbookAnchor: {
      corpusId: 'tb-02530',
      page: 'P154',
      paraIndex: 77,
      section: '5.2 反馈的分类与判断方法',
      searchPrefix: '在并联反馈中，反馈信号与输入信号在输入节点上以电流形',
      fullText: '在并联反馈中，反馈信号与输入信号在输入节点上以电流形式并联叠加，并联反馈会降低电路的输入阻抗，适用于需要低输入阻抗的场景。',
      highlight: '反馈信号与输入信号在输入节点上以电流形式并联叠加，并联反馈会降低电路的输入阻抗',
      priorityTag: '组态判别',
      marginNote: '【组态判别】本题 $R_1$ 与 $R_f$ 汇于同一节点 $A_{1-}$（同点电流求和→并联），令 $\\dot{U}_o=0$ 反馈消失→电压反馈；两级直耦故为交直流电压并联负反馈，$R_{if}, R_{of}$ 均减小，$\\dot{A}_{uf}\\approx -R_f/R_1$。',
    },
  },
  {
    id: 'fb_sp_03',
    num: 3,
    title: '运放 + BJT 压控恒流结构（$R_L$ 在集电极，$e_1$ 引回 $A_{1-}$）',
    badge: '电流串联母题',
    svg: 'circuits/fb_sp_03.svg',
    prompt: '输出电压 $\\dot{U}_o$ 取自 $T_1$ 集电极（$R_L$ 接于 $c_1$ 与 $+V_{CC}$ 间），判别蓝色反馈支路的类型与阻抗变化。',
    ans: { acdc: '交、直流', polarity: '负反馈', sample: '电流反馈', compare: '串联反馈', rif: '增大', rof: '增大' },
    trace: '$\\dot{U}_i(+) \\to A_{1+}(+) \\to u_{o1}(+) \\to b_1(+) \\to e_1(+) \\to A_{1-}(+)$，$u_{id}=u_+-u_-$ 减小 → 负反馈。',
    shortTest: '令 $\\dot{U}_o = 0$（短接 $R_L$ 使 $c_1$ 交流接地），$i_e \\approx i_c = i_o$ 仍流过 $R_e$ 产生 $u_f = i_e R_e$，反馈不消失 → 电流反馈！',
    gainFormula: '$\\dot{G}_{uf} \\approx \\dfrac{1}{R_e} \\;\\Longrightarrow\\; \\dot{A}_{uf} = \\dfrac{\\dot{U}_o}{\\dot{U}_i} \\approx -\\dfrac{R_L}{R_e}$',
    pitfall: '易漏负号！$b_1(+)\\to c_1(-)$，故集电极输出 $\\dot{U}_o$ 与输入 $\\dot{U}_i$ **反相**，闭环电压增益必带负号！',
    textbookAnchor: {
      corpusId: 'tb-02543',
      page: 'P155',
      paraIndex: 90,
      section: '5.2 反馈的分类与判断方法',
      searchPrefix: '电压反馈与电流反馈的区别在于基本放大电路的输出回路与',
      fullText: '电压反馈与电流反馈的区别在于基本放大电路的输出回路与反馈网络的连接方式不同。负反馈放大电路的反馈量不是取自输出电压就是取自输出电流，因此，只需令反馈放大电路的输出电压 $u_{\\mathrm{O}}$ 为零，即将输出电压短接到地，若反馈信号也随之变为零，则说明电路中引入了电压反馈；若反馈信号仍然存在，则说明电路中引入了电流反馈。',
      highlight: '将输出电压短接到地，若反馈信号也随之变为零，则说明电路中引入了电压反馈||若反馈信号仍然存在，则说明电路中引入了电流反馈',
      priorityTag: '必背核心',
      marginNote: '【输出短路法】本题短接集电极负载 $R_L$（令 $u_o=0$），发射极电流 $i_e\\approx i_c$ 仍流过 $R_e$ 并送回 $A_{1-}$，反馈仍在→电流串联负反馈！估算 $\\dot{A}_{uf}=-R_L/R_e$ 千万别漏负号。',
    },
  },
  {
    id: 'fb_sp_04',
    num: 4,
    title: '运放 + BJT 电流并联电路（$R_f$ 从 $e_1$ 引回 $A_{1-}$）',
    badge: '难点必攻',
    svg: 'circuits/fb_sp_04.svg',
    prompt: '输出电压 $\\dot{U}_o$ 取自 $T_1$ 集电极，判别蓝色电阻 $R_f$ 引入的级间反馈类型及阻抗影响。',
    ans: { acdc: '交、直流', polarity: '负反馈', sample: '电流反馈', compare: '并联反馈', rif: '减小', rof: '增大' },
    trace: '$\\dot{U}_i(+) \\to A_{1-}(+) \\to u_{o1}(-) \\to b_1(-) \\to e_1(-) \\xrightarrow{R_f} A_{1-}$（抽走输入电流使净输入减小）→ 负反馈；且 $c_1(+)$ 与输入同相！',
    shortTest: '短接 $R_L$ 令 $\\dot{U}_o=0$ 时，$i_e\\approx i_c$ 仍经 $R_e$ 与 $R_f$ 分流反馈 → 电流反馈；输入与反馈汇于 $A_{1-}$ 同一点 → 并联反馈。',
    gainFormula: '$\\dot{A}_{uf} \\approx +\\left(1 + \\dfrac{R_f}{R_e}\\right)\\dfrac{R_L}{R_1}$（注意为正号！）',
    pitfall: '计算极易搞反符号！因 $A_1$ 反相 + $T_1$ 共射反相，两次反相使最终 $\\dot{U}_o$ 与 $\\dot{U}_i$ **同相**。',
    textbookAnchor: {
      corpusId: 'tb-02647',
      page: 'P165',
      paraIndex: 194,
      section: '5.3 深度负反馈放大电路',
      searchPrefix: '（2）当电路中引入电流负反馈时，输出量为电流，在计算',
      fullText: '（2）当电路中引入电流负反馈时，输出量为电流，在计算电压放大倍数时需将输出电流转换为输出电压。输出电压 $\\dot{U}_{\\mathrm{o}} = \\dot{I}_{\\mathrm{o}} R_{\\mathrm{L}}\'$，其中 $R_{\\mathrm{L}}\'$ 为输出端所接的总负载，可能由单电阻，或多个电阻的串、并联构成。电流负反馈中，$\\dot{I}_{\\mathrm{o}}$ 常取自于输出级晶体管的集电极电流或发射极电流，而非负载上的电流。',
      highlight: '当电路中引入电流负反馈时，输出量为电流，在计算电压放大倍数时需将输出电流转换为输出电压||输出电压 $\\dot{U}_{\\mathrm{o}} = \\dot{I}_{\\mathrm{o}} R_{\\mathrm{L}}\'$',
      priorityTag: '深度估算',
      marginNote: '【电流并联必背】先由虚地求分流比 $i_e\\approx -(1+R_f/R_e)i_f$，再由 $u_o=-i_c R_L$ 换算电压，两次反相得正号：$\\dot{A}_{uf}\\approx +(1+R_f/R_e)R_L/R_1$。',
    },
  },
  {
    id: 'fb_sp_05',
    num: 5,
    title: '三级共射红线反馈（$C_f, R_f$ 从 $c_3$ 接回 $e_1$）',
    badge: '正反馈高危陷阱',
    svg: 'circuits/fb_sp_05.svg',
    prompt: '仔细逐级追踪 3 个共射管的瞬时极性！判别红色支路（$C_f, R_f$）引入的级间反馈性质（若为正反馈，输入/输出电阻请按电压串联负反馈的反效果或本题陷阱选项判断）。',
    ans: { acdc: '交流', polarity: '正反馈', sample: '电压反馈', compare: '串联反馈', rif: '减小', rof: '增大' },
    trace: '$\\dot{U}_i(+) \\to b_1(+) \\to c_1(-) \\to b_2(-) \\to c_2(+) \\to b_3(+) \\to c_3(-) \\xrightarrow{R_f, C_f} e_1(-)$；$u_{be1} = u_{b1}(+) - u_{e1}(-)$ 增大 → **正反馈！**',
    shortTest: '令 $\\dot{U}_o=0$ 反馈消失 → 电压反馈；异端接 $b_1, e_1$ → 串联反馈；因 3 级反相变成**正反馈**（$1+AF < 1$，阻抗变化方向与负反馈相反！）。',
    gainFormula: '形成正反馈无法使用深度负反馈公式 $1/F$，易饱和或自激！',
    pitfall: '考场高频翻车题：绝不能看到“接 $e_1$”就不数反相次数！要改负反馈须改接 $b_1$ 或将 $T_3$ 改为射极跟随器。',
    textbookAnchor: {
      corpusId: 'tb-02506',
      page: 'P152',
      paraIndex: 53,
      section: '5.2 反馈的分类与判断方法',
      searchPrefix: '（4）对比反馈信号与输入信号的极性，观察反馈信号是削',
      fullText: '（4）对比反馈信号与输入信号的极性，观察反馈信号是削弱了还是增强了净输入信号。如果反馈信号削弱了净输入信号，则为负反馈；如果反馈信号增强了净输入信号，则为正反馈。',
      highlight: '如果反馈信号削弱了净输入信号，则为负反馈；如果反馈信号增强了净输入信号，则为正反馈。',
      priorityTag: '易错排雷',
      marginNote: '【正反馈高危陷阱】三级共射共反相 3 次（$b_1+\\to c_1-\\to c_2+\\to c_3-$），把 $c_3(-)$ 接回 $e_1$ 会使 $u_{be1}=u_{b1}-u_{e1}$ 增大→交流电压串联**正反馈**！绝不能背“接 $e_1$ 就是负反馈”。',
    },
  },
  {
    id: 'fb_sp_06',
    num: 6,
    title: '直耦两级共射 + 射极旁路电容 $C_{e1}$ 陷阱',
    badge: '旁路电容陷阱',
    svg: 'circuits/fb_sp_06.svg',
    prompt: '注意看 $T_1$ 发射极是否并联了大容量旁路电容 $C_{e1}$！判别蓝色电阻 $R_f$ 的**整体直/交流属性**以及**交流通路**反馈效果。',
    ans: { acdc: '直流', polarity: '负反馈', sample: '无交流反馈', compare: '无交流反馈', rif: '交流不变', rof: '交流不变' },
    trace: '直流通路 $C_{e1}$ 开路：$U_{B1}(+)\\to U_{C1}(-)\\to U_{C2}(+)\\xrightarrow{R_f} U_{E1}(+)$，稳定 Q 点（直流电压串联负反馈）；交流通路 $C_{e1}$ 将 $e_1$ 短路到地，$u_{e1}\\equiv 0$！',
    shortTest: '交流通路中 $e_1$ 直接接地，$R_f$ 回送的交流电流全部经 $C_{e1}$ 入地，完全无法作用到输入回路 → **无交流级间反馈**，交流 $R_{if}, R_{of}$ 不变！',
    gainFormula: '直流稳 Q 点，交流开环工作（仅 $R_f$ 作为 $T_2$ 交流并联负载影响开环增益）',
    pitfall: '每年期末都有大量同学漏看 $C_{e1}$ 写成“交、直流负反馈”！看到射极旁路电容立刻警惕“只直不交”。',
    textbookAnchor: {
      corpusId: 'tb-02489',
      page: 'P150',
      paraIndex: 36,
      section: '5.2 反馈的分类与判断方法',
      searchPrefix: '根据反馈信号的性质和作用频率范围，反馈可以分为直流反',
      fullText: '根据反馈信号的性质和作用频率范围，反馈可以分为直流反馈和交流反馈。直流反馈通过直流通路中的反馈网络实现，主要作用于电路的直流或低频信号，即反馈量含有直流量，用于稳定电路的静态工作点（如偏置电压、偏置电流等），减少温度变化或元件参数漂移对电路的影响，常见于放大器的偏置电路和稳压电源中。交流反馈通过交流通路中的反馈网络发挥作用，主要作用于高频或交流信号，即反馈量含有交流量，用于改善电路的动态性能，如控制增益、减少失真、扩展带宽以及优化输入和输出阻抗，广泛应用于音频放大器、射频电路和振荡器等场合。直流反馈和交流反馈可以单独使用，也可以结合使用，以实现电路在直流和交流特性上的全面优化。',
      highlight: '直流反馈通过直流通路中的反馈网络实现，主要作用于电路的直流或低频信号，即反馈量含有直流量，用于稳定电路的静态工作点||交流反馈通过交流通路中的反馈网络发挥作用',
      priorityTag: '易错排雷',
      marginNote: '【只直不交陷阱】$C_{e1}$ 对直流开路、对交流短路！故 $R_f$ 仅在直流通路起稳 Q 点作用，交流通路中 $e_1$ 直接接地（$u_{e1}\\equiv 0$），无交流级间反馈、不改变 $R_{if}/R_{of}$。',
    },
  },
  {
    id: 'fb_sp_07',
    num: 7,
    title: '共基极输入 ($T_1$) + 共射 ($T_2$)（$C_f, R_f$ 接回 $e_1$）',
    badge: '共基同相陷阱',
    svg: 'circuits/fb_sp_07.svg',
    prompt: '注意信号源 $\\dot{U}_s$ 从 $T_1$ 的**发射极 $e_1$** 输入（$b_1$ 经 $C_b$ 交流接地）！判别蓝色支路（$C_f, R_f$）的反馈类型。',
    ans: { acdc: '交流', polarity: '负反馈', sample: '电压反馈', compare: '并联反馈', rif: '减小', rof: '减小' },
    trace: '$\\dot{U}_s(+) \\to e_1(+) \\to c_1(+)$（共基极同相！）$\\to b_2(+) \\to c_2(-) \\to \\dot{U}_o(-) \\xrightarrow{R_f, C_f} e_1$（拉低 $e_1$ / 分流输入电流）→ 负反馈。',
    shortTest: '令 $\\dot{U}_o=0$ 反馈消失 → 电压反馈；**输入信号与反馈信号同接 $e_1$ 节点** → 并联反馈（不是串联！）；有 $C_f$ → 交流。',
    gainFormula: '$\\dot{A}_{usf} = \\dfrac{\\dot{U}_o}{\\dot{U}_s} \\approx -\\dfrac{R_f}{R_s}$',
    pitfall: '双重反直觉陷阱：① 共基极 $e\\to c$ 同相；② 输入也在 $e_1$，所以反馈接 $e_1$ 反而是**并联反馈**！',
    textbookAnchor: {
      corpusId: 'tb-02521',
      page: 'P153',
      paraIndex: 68,
      section: '5.2 反馈的分类与判断方法',
      searchPrefix: '在由晶体管构成的基本放大电路中，共射放大电路以基极为',
      fullText: '在由晶体管构成的基本放大电路中，共射放大电路以基极为输入端、集电极为输出端，输入与输出相位相反；共集放大电路以基极为输入端、发射极为输出端，输入与输出相位相同；共基放大电路以发射极为输入端、集电极为输出端，输入与输出相位亦相同。',
      highlight: '共射放大电路以基极为输入端、集电极为输出端，输入与输出相位相反||共基放大电路以发射极为输入端、集电极为输出端，输入与输出相位亦相同',
      priorityTag: '必背核心',
      marginNote: '【共基双重陷阱】$T_1$ 为共基输入（$e_1\\to c_1$ 同相！），且输入 $\\dot{U}_s$ 与反馈 $R_f$ 同接 $e_1$ 节点→**交流电压并联负反馈**！深度估算 $\\dot{A}_{usf}\\approx -R_f/R_s$。',
    },
  },
  {
    id: 'fb_sp_08',
    num: 8,
    title: 'JFET 共源 ($T_1$) + BJT 共射 ($T_2$) 混合两级',
    badge: 'FET+BJT 综合',
    svg: 'circuits/fb_sp_08.svg',
    prompt: '前级为 N 沟道 JFET 共源放大，后级为 NPN 共射放大（$R_L$ 在集电极），判别蓝色支路（$C_f, R_f$）从 $e_2$ 回 $g_1$ 的反馈类型。',
    ans: { acdc: '交流', polarity: '负反馈', sample: '电流反馈', compare: '并联反馈', rif: '减小', rof: '增大' },
    trace: '$\\dot{U}_i(+) \\to g_1(+) \\to d_1(-)$（共源反相）$\\to b_2(-) \\to e_2(-)$（$b\\to e$ 同相）$\\xrightarrow{R_f, C_f} g_1$（拉低 $g_1$ 分流）→ 负反馈；输出 $c_2(+)$ 与输入同相！',
    shortTest: '短接集电极负载 $R_L$（$\\dot{U}_o=0$），$i_{e2}\\approx i_{c2}$ 仍流过 $R_{e2}$ 产生反馈 → 电流反馈；输入与反馈汇于 $g_1$ → 并联反馈。',
    gainFormula: '$\\dot{A}_{uf} \\approx +\\left(1 + \\dfrac{R_f}{R_{e2}}\\right)\\dfrac{R_L}{R_1}$',
    pitfall: '场效应管共源极 $g\\to d$ 与 BJT 共射 $b\\to c$ 一样都是**反相**；因为有 $C_f$，所以仅交流反馈。',
    textbookAnchor: {
      corpusId: 'tb-02646',
      page: 'P165',
      paraIndex: 193,
      section: '5.3 深度负反馈放大电路',
      searchPrefix: '（1）当电路中引入并联负反馈时，输入量为电流，在计算',
      fullText: '（1）当电路中引入并联负反馈时，输入量为电流，在计算电压放大倍数时需将输入电流转换为信号源电压，可认为信号源电压 $\\dot{U}_{\\mathrm{s}} = \\dot{I}_{\\mathrm{s}} R_{\\mathrm{s}} \\approx \\dot{I}_{\\mathrm{f}} R_{\\mathrm{s}}$。并联负反馈适用于恒流源或内阻 $R_{\\mathrm{s}}$ 很大、近似为恒流源的恒压源。',
      highlight: '当电路中引入并联负反馈时，输入量为电流，在计算电压放大倍数时需将输入电流转换为信号源电压||$\\dot{U}_{\\mathrm{s}} = \\dot{I}_{\\mathrm{s}} R_{\\mathrm{s}} \\approx \\dot{I}_{\\mathrm{f}} R_{\\mathrm{s}}$',
      priorityTag: '深度估算',
      marginNote: '【FET+BJT 电流并联】$g_1\\to d_1$ 反相、$b_2\\to e_2$ 同相、$b_2\\to c_2$ 反相；先用 $i_f\\approx u_i/R_1$ 与射极分流求 $i_{c2}$，再乘 $R_L$ 且两次反相取正号：$\\dot{A}_{uf}\\approx +(1+R_f/R_{e2})R_L/R_1$。',
    },
  },
];

type CalcTopo = 'vs' | 'vp' | 'cs' | 'cp' | 'tnet';

const CALC_TOPO_META: Record<
  CalcTopo,
  { label: string; short: string; riDir: 'up' | 'down'; roDir: 'up' | 'down'; desc: string }
> = {
  vs: { label: '电压串联负反馈', short: 'VCVS', riDir: 'up', roDir: 'down', desc: '稳定输出电压，增大 $R_{if}$，减小 $R_{of}$，如两级共射/同相运放/差分+PNP。' },
  vp: { label: '电压并联负反馈', short: 'CCVS', riDir: 'down', roDir: 'down', desc: '稳定输出电压，减小 $R_{if}$，减小 $R_{of}$，如反相比例/共基并联。' },
  cs: { label: '电流串联负反馈', short: 'VCCS', riDir: 'up', roDir: 'up', desc: '稳定输出电流，增大 $R_{if}$，增大 $R_{of}$，闭环电压增益含 $R_L$！' },
  cp: { label: '电流并联负反馈', short: 'CCCS', riDir: 'down', roDir: 'up', desc: '稳定输出电流，减小 $R_{if}$，增大 $R_{of}$，分流比 $(1+R_f/R_e)$ 再乘 $R_L/R_1$！' },
  tnet: { label: 'T 型网络电压并联', short: 'T-Net', riDir: 'down', roDir: 'down', desc: '利用 $R_2, R_3, R_4$ 构成等效超大反馈电阻 $R_{feq}=R_2+R_4+R_2R_4/R_3$。' },
};

const CH5_PPT_LINKS = [
  { label: '雨课堂 L13 · 负反馈分类与瞬时极性判别', docFile: 'L13_20261125_Ch5_Neg_Feedback.pptx', slide: 1 },
  { label: '雨课堂 L14 · 深度负反馈增益估算与讨论题', docFile: 'L14_20261202_Sec5.3_Deep_Neg_Feedback.pptx', slide: 1 },
  { label: '专题 02 · 负反馈框图与估算（含 T 型/并联）', docFile: '02_L14_Sec5.2_Neg_Feedback_Amp_Block_Diagram_and_Gain_Est.pptx', slide: 1 },
  { label: '专题 03 · 交流负反馈对放大电路性能的影响', docFile: '03_Sec5.3_AC_Neg_Feedback_Effects_on_Amp_Performance.pptx', slide: 1 },
  { label: '专题 04 · 放大电路中的反馈综合判别', docFile: '04_Ch5_Feedback_in_Amplifier_Circuits.pptx', slide: 1 },
];

const DRILL_STORAGE_KEY = 'ae-exam-studio-fb-drill-v1';

function loadSavedDrillState(): {
  picks: Record<string, Partial<DrillCircuit['ans']>>;
  checkedMap: Record<string, boolean>;
} {
  try {
    const raw = window.localStorage.getItem(DRILL_STORAGE_KEY);
    if (!raw) return { picks: {}, checkedMap: {} };
    const parsed = JSON.parse(raw) as {
      picks?: Record<string, Partial<DrillCircuit['ans']>>;
      checkedMap?: Record<string, boolean>;
    };
    return {
      picks: parsed.picks ?? {},
      checkedMap: parsed.checkedMap ?? {},
    };
  } catch {
    return { picks: {}, checkedMap: {} };
  }
}

export function FeedbackSprintStudio({
  cardIndex,
  problemIndex,
  userState,
  mockPractice,
  mockDataset,
  onToggleChecked,
  onUpdateCustomNote,
  onOpenContext,
  onJumpToPaper,
  onJumpToChapterQuiz,
  onJumpToCard,
  onJumpToProblem,
  onOpenPptRef,
}: FeedbackSprintStudioProps) {
  const [subTab, setSubTab] = useState<SprintSubTab>('guide');

  // Interactive Drill State (persisted in localStorage across navigation/reloads)
  const [drillIdx, setDrillIdx] = useState<number>(0);
  const [picks, setPicks] = useState<Record<string, Partial<DrillCircuit['ans']>>>(
    () => loadSavedDrillState().picks,
  );
  const [checkedMap, setCheckedMap] = useState<Record<string, boolean>>(
    () => loadSavedDrillState().checkedMap,
  );
  const drillGridRef = useRef<HTMLDivElement | null>(null);
  const [capturingDrill, setCapturingDrill] = useState(false);
  const [drillShotToast, setDrillShotToast] = useState<string | null>(null);
  const [drillShotCopied, setDrillShotCopied] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(DRILL_STORAGE_KEY, JSON.stringify({ picks, checkedMap }));
    } catch {
      // Ignore storage quota errors
    }
  }, [picks, checkedMap]);

  // Interactive Calculator State
  const [calcTopo, setCalcTopo] = useState<CalcTopo>('vs');
  const [amVal, setAmVal] = useState<number>(1000);
  const [r1Val, setR1Val] = useState<number>(10); // kOhm
  const [rfVal, setRfVal] = useState<number>(90); // kOhm
  const [reVal, setReVal] = useState<number>(1);  // kOhm (for cs/cp) or R3 for T-net
  const [rlVal, setRlVal] = useState<number>(2);  // kOhm
  const [riVal, setRiVal] = useState<number>(2);  // kOhm
  const [roVal, setRoVal] = useState<number>(3);  // kOhm
  const [flVal, setFlVal] = useState<number>(100); // Hz
  const [fhVal, setFhVal] = useState<number>(10);  // kHz
  const [dAPct, setDAPct] = useState<number>(20);  // %

  const ch5Cards = useMemo(() => cardIndex.filter((c) => c.chapterId === 'ch5'), [cardIndex]);
  const ch5Problems = useMemo(() => problemIndex.filter((p) => p.chapterId === 'ch5'), [problemIndex]);

  const ch5CardAnchorStats = useMemo(() => {
    let total = 0;
    let checked = 0;
    for (const c of ch5Cards) {
      total += c.anchorCount;
      for (let i = 0; i < c.anchorCount; i++) {
        if (userState.checkedIds[`${c.id}-a-${i}`]) checked++;
      }
    }
    return { total, checked };
  }, [ch5Cards, userState.checkedIds]);

  const ch5BankStats = useMemo(() => {
    const qs = (mockDataset?.questions ?? []).filter((q) => q.chapterId === 'ch5');
    let done = 0;
    let wrong = 0;
    const byPaper: Record<number, { total: number; done: number }> = {};
    for (const q of qs) {
      const pstat = (byPaper[q.paperId] ??= { total: 0, done: 0 });
      pstat.total++;
      const isDone = Boolean(mockPractice.doneKeys[q.dedupeKey] || mockPractice.submittedKeys[q.dedupeKey]);
      if (isDone) {
        done++;
        pstat.done++;
      }
      const hist = mockPractice.attemptHistory[q.dedupeKey];
      const latestWrong = hist && hist.length > 0 && (hist[0].isCorrect === false || hist[0].selfRating === 'missed');
      if (mockPractice.selfRatings[q.dedupeKey] === 'missed' || latestWrong) {
        wrong++;
      }
    }
    return { total: qs.length || 108, done, wrong, byPaper };
  }, [mockDataset, mockPractice]);

  const ch5SolvedProbs = useMemo(
    () => ch5Problems.filter((p) => Boolean(userState.solvedProblems[p.id])).length,
    [ch5Problems, userState.solvedProblems],
  );

  // Drill evaluation helpers
  const curDrill = DRILL_CIRCUITS[drillIdx];
  const curPick = picks[curDrill.id] ?? {};
  const isCurChecked = Boolean(checkedMap[curDrill.id]);

  const handleCaptureDrillCircuit = () => {
    if (!drillGridRef.current) return;
    const summaryParts = [
      curPick.acdc ? `直/交流：${curPick.acdc}` : null,
      curPick.polarity ? `极性：${curPick.polarity}` : null,
      curPick.sample ? `取样：${curPick.sample}` : null,
      curPick.compare ? `比较：${curPick.compare}` : null,
      curPick.rif ? `Rif：${curPick.rif}` : null,
      curPick.rof ? `Rof：${curPick.rof}` : null,
    ].filter(Boolean);

    setCapturingDrill(true);
    void copyQuestionScreenshotToClipboard({
      sourceElements: [drillGridRef.current],
      headerMeta: `第 5 章负反馈看图判别 · 第 ${curDrill.num} 关 · ${curDrill.badge}`,
      fileName: `模电_负反馈第${curDrill.num}关_题目与作答`,
      userAnswerSummary: summaryParts.length > 0 ? summaryParts.join(' ｜ ') : '尚未选择',
    })
      .then((res) => {
        setDrillShotCopied(true);
        setDrillShotToast(
          res.mode === 'clipboard'
            ? '已复制电路题与你的 6 维作答截图到剪贴板，直接 Ctrl+V 即可粘贴'
            : '当前环境限制剪贴板写入，已自动下载高清 PNG 截图',
        );
        window.setTimeout(() => {
          setDrillShotCopied(false);
          setDrillShotToast(null);
        }, 2400);
      })
      .catch(() => {
        setDrillShotToast('截图生成失败，请稍后重试');
        window.setTimeout(() => setDrillShotToast(null), 2200);
      })
      .finally(() => setCapturingDrill(false));
  };

  const drillScoreSummary = useMemo(() => {
    let perfect = 0;
    let attempted = 0;
    for (const c of DRILL_CIRCUITS) {
      if (!checkedMap[c.id]) continue;
      attempted++;
      const p = picks[c.id] ?? {};
      const ok =
        p.acdc === c.ans.acdc &&
        p.polarity === c.ans.polarity &&
        p.sample === c.ans.sample &&
        p.compare === c.ans.compare &&
        p.rif === c.ans.rif &&
        p.rof === c.ans.rof;
      if (ok) perfect++;
    }
    return { perfect, attempted, total: DRILL_CIRCUITS.length };
  }, [picks, checkedMap]);

  const setDrillField = <K extends keyof DrillCircuit['ans']>(field: K, value: DrillCircuit['ans'][K]) => {
    setPicks((prev) => ({
      ...prev,
      [curDrill.id]: { ...(prev[curDrill.id] ?? {}), [field]: value },
    }));
    // Clear checked state when user changes an answer
    if (checkedMap[curDrill.id]) {
      setCheckedMap((prev) => ({ ...prev, [curDrill.id]: false }));
    }
  };

  const curAllPicked = Boolean(
    curPick.acdc && curPick.polarity && curPick.sample && curPick.compare && curPick.rif && curPick.rof,
  );

  // Calculator math
  const calcResult = useMemo(() => {
    const safeR1 = Math.max(0.1, r1Val);
    const safeRf = Math.max(0.1, rfVal);
    const safeRe = Math.max(0.1, reVal);
    const safeRl = Math.max(0.1, rlVal);
    const safeAm = Math.max(1, amVal);

    let fFactor = 0.1;
    let fLabel = '';
    let deepGain = 0;
    let deepAufLabel = '';
    let exactGain = 0;
    let depth = 1;

    if (calcTopo === 'vs') {
      fFactor = safeR1 / (safeR1 + safeRf);
      depth = 1 + safeAm * fFactor;
      deepGain = 1 + safeRf / safeR1;
      exactGain = safeAm / depth;
      fLabel = `$F_{uu} = \\dfrac{R_1}{R_1 + R_f} = ${fFactor.toFixed(4)}$`;
      deepAufLabel = `$+${deepGain.toFixed(2)}$（$1 + R_f/R_1$，与 $R_L$ 无关）`;
    } else if (calcTopo === 'vp') {
      // Voltage-shunt: use effective dimensionless loop AF = Am * (R1 / (R1 + Rf))
      fFactor = safeR1 / (safeR1 + safeRf);
      depth = 1 + safeAm * fFactor;
      deepGain = -(safeRf / safeR1);
      exactGain = (-safeAm * (safeRf / (safeR1 + safeRf))) / depth;
      fLabel = `$F_{iu} = -\\dfrac{1}{R_f} = ${(-1 / safeRf).toFixed(4)}\\,\\mathrm{mS}$（环路衰减 $\\beta = ${fFactor.toFixed(4)}$）`;
      deepAufLabel = `$${deepGain.toFixed(2)}$（$-R_f / R_1$，与 $R_L$ 无关）`;
    } else if (calcTopo === 'cs') {
      // Current-series: Guf ≈ 1/Re (mS), Auf ≈ -RL/Re, loop depth modeled with beta = Re/(Re+RL) or Am*(Re/RL)
      fFactor = safeRe / Math.max(0.1, safeRe + safeRl);
      depth = 1 + safeAm * fFactor;
      deepGain = -(safeRl / safeRe);
      exactGain = -(safeAm * (safeRl / (safeRe + safeRl))) / depth;
      fLabel = `$F_{ui} = R_e = ${safeRe.toFixed(2)}\\,\\mathrm{k}\\Omega$（$G_{uf} \\approx ${(1 / safeRe).toFixed(2)}\\,\\mathrm{mS}$）`;
      deepAufLabel = `$${deepGain.toFixed(2)}$（$-R_L / R_e$，随 $R_L$ 线性变化）`;
    } else if (calcTopo === 'cp') {
      // Current-shunt: Aif ≈ 1 + Rf/Re, Auf ≈ +(1 + Rf/Re)*(RL/R1)
      const aif = 1 + safeRf / safeRe;
      fFactor = safeRe / (safeRe + safeRf);
      depth = 1 + safeAm * fFactor;
      deepGain = aif * (safeRl / safeR1);
      exactGain = (safeAm * (safeRl / safeR1)) / depth;
      fLabel = `$F_{ii} = \\dfrac{R_e}{R_e + R_f} = ${fFactor.toFixed(4)}$（$A_{if} \\approx ${aif.toFixed(2)}$）`;
      deepAufLabel = `$+${deepGain.toFixed(2)}$（$+(1 + R_f/R_e)\\cdot R_L/R_1$）`;
    } else {
      // T-network voltage-shunt: R2 = R4 = Rf, R3 = Re
      const rfEq = safeRf + safeRf + (safeRf * safeRf) / safeRe;
      fFactor = safeR1 / (safeR1 + rfEq);
      depth = 1 + safeAm * fFactor;
      deepGain = -(rfEq / safeR1);
      exactGain = (-safeAm * (rfEq / (safeR1 + rfEq))) / depth;
      fLabel = `$R_{f\\mathrm{eq}} = R_2 + R_4 + \\dfrac{R_2 R_4}{R_3} = ${rfEq.toFixed(1)}\\,\\mathrm{k}\\Omega$（设 $R_2=R_4=R_f,\\; R_3=R_e$）`;
      deepAufLabel = `$${deepGain.toFixed(2)}$（$-R_{f\\mathrm{eq}} / R_1$）`;
    }

    const meta = CALC_TOPO_META[calcTopo];
    const rif = meta.riDir === 'up' ? riVal * depth : riVal / depth;
    const rof = meta.roDir === 'up' ? roVal * depth : roVal / depth;
    const flf = flVal / depth;
    const fhf = fhVal * depth;
    const relErrPct = (1 / depth) * 100;
    const dAfPct = dAPct / depth;
    const isDeep = depth >= 10;

    return {
      fLabel,
      depth,
      isDeep,
      deepGain,
      exactGain,
      deepAufLabel,
      relErrPct,
      rif,
      rof,
      flf,
      fhf,
      dAfPct,
      gbwOpen: safeAm * fhVal,
      gbwClosed: (safeAm / depth) * fhf,
    };
  }, [calcTopo, amVal, r1Val, rfVal, reVal, rlVal, riVal, roVal, flVal, fhVal, dAPct]);

  return (
    <section className="fb-sprint">
      {/* ==================== Hero Command Banner ==================== */}
      <div className="fb-sprint-hero">
        <div className="fb-sprint-hero__top">
          <div className="fb-sprint-hero__title-wrap">
            <span className="fb-sprint-stamp" aria-hidden="true">30分</span>
            <div>
              <div className="fb-sprint-eyebrow">
                <Flame size={14} aria-hidden="true" />
                <span>第 5 章核心高权重攻坚 · 期末 100 分试卷独揽 30 分</span>
              </div>
              <h1 className="fb-sprint-title">放大电路中的负反馈 · 30 分专项突破工作台</h1>
            </div>
          </div>

          <div className="fb-sprint-hero__actions">
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => onJumpToPaper(29)}
            >
              <Play size={15} aria-hidden="true" />
              <span>开考 30 分全真模拟卷</span>
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => setSubTab('drill')}
            >
              <Target size={15} aria-hidden="true" />
              <span>看图判别闯关（8 电路）</span>
            </button>
          </div>
        </div>

        <div className="fb-sprint-kpis">
          <div className="fb-kpi-card">
            <span className="fb-kpi-card__label">第 5 章专项题库</span>
            <strong className="fb-kpi-card__val">{ch5BankStats.done} / {ch5BankStats.total} 题</strong>
            <span className="fb-kpi-card__sub">含 3 套新专项卷 + 教材 21 题 + PPT 19 题</span>
          </div>
          <div className="fb-kpi-card">
            <span className="fb-kpi-card__label">看图判别沙盘</span>
            <strong className="fb-kpi-card__val">{drillScoreSummary.perfect} / {drillScoreSummary.total} 关满分</strong>
            <span className="fb-kpi-card__sub">覆盖四大组态与 4 大考场翻车陷阱</span>
          </div>
          <div className="fb-kpi-card">
            <span className="fb-kpi-card__label">真题大题精讲</span>
            <strong className="fb-kpi-card__val">{ch5SolvedProbs} / {ch5Problems.length} 题</strong>
            <span className="fb-kpi-card__sub">含 T 型网络、分流、补画改错与自激补偿</span>
          </div>
          <div className="fb-kpi-card">
            <span className="fb-kpi-card__label">第 5 章当前错题</span>
            <strong className="fb-kpi-card__val" style={{ color: ch5BankStats.wrong > 0 ? 'var(--color-error)' : 'var(--color-success)' }}>
              {ch5BankStats.wrong} 题
            </strong>
            <span className="fb-kpi-card__sub">教材金橙色勾画已抄 {ch5CardAnchorStats.checked} / {ch5CardAnchorStats.total} 处（P149–P177）</span>
          </div>
        </div>

        {/* Sub-navigation bar */}
        <div className="fb-sprint-tabs" role="tablist" aria-label="负反馈专项功能切换">
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'guide'}
            className={`fb-sprint-tab ${subTab === 'guide' ? 'fb-sprint-tab--active' : ''}`}
            onClick={() => setSubTab('guide')}
          >
            <Compass size={15} aria-hidden="true" />
            <span>30 分考点地图与五大技法</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'drill'}
            className={`fb-sprint-tab ${subTab === 'drill' ? 'fb-sprint-tab--active' : ''}`}
            onClick={() => setSubTab('drill')}
          >
            <Cpu size={15} aria-hidden="true" />
            <span>看图判别闯关沙盘（8 关）</span>
            <span className="fb-sprint-tab__badge">{drillScoreSummary.perfect}/8</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'calc'}
            className={`fb-sprint-tab ${subTab === 'calc' ? 'fb-sprint-tab--active' : ''}`}
            onClick={() => setSubTab('calc')}
          >
            <Calculator size={15} aria-hidden="true" />
            <span>深度负反馈实时验算器</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'practice'}
            className={`fb-sprint-tab ${subTab === 'practice' ? 'fb-sprint-tab--active' : ''}`}
            onClick={() => setSubTab('practice')}
          >
            <Layers size={15} aria-hidden="true" />
            <span>3 套专项卷与 108 题靶向练</span>
            <span className="fb-sprint-tab__badge">108 题</span>
          </button>
        </div>
      </div>

      {/* ==================== TAB 1: 30-Point Guide & SOP ==================== */}
      {subTab === 'guide' && (
        <div className="fb-sprint-body">
          {/* 1. 30-Point Weight Breakdown */}
          <div className="fb-panel">
            <div className="fb-panel__head">
              <div>
                <h2 className="fb-panel__title">一、期末 30 分题型配比拆解（按得分效率排序）</h2>
                <p className="fb-panel__sub">先拿稳「判别 + 选型（14–18 分）」，再通杀「深度负反馈大题 + 补画改错（12–16 分）」，即可稳收 28–30 分。</p>
              </div>
              <button type="button" className="btn btn--sm btn--primary" onClick={() => onJumpToPaper(29)}>
                <span>按此配比刷 30 分模考卷</span>
                <ArrowRight size={14} aria-hidden="true" />
              </button>
            </div>

            <div className="fb-weight-bar" aria-label="30分题型占比条">
              {EXAM_BREAKDOWN.map((item, idx) => (
                <div
                  key={item.id}
                  className={`fb-weight-bar__seg fb-weight-bar__seg--${idx + 1}`}
                  style={{ width: `${item.pct}%` }}
                  title={`${item.label}（${item.points}）`}
                >
                  <span>{item.points}</span>
                </div>
              ))}
            </div>

            <div className="fb-breakdown-grid">
              {EXAM_BREAKDOWN.map((item) => (
                <div key={item.id} className="fb-breakdown-card">
                  <div className="fb-breakdown-card__head">
                    <strong>{item.label}</strong>
                    <span className="fb-score-pill">{item.points}</span>
                  </div>
                  <div className="fb-breakdown-card__type">{item.types}</div>
                  <p className="fb-breakdown-card__core">
                    <RichInline text={item.core} />
                  </p>
                  <button
                    type="button"
                    className="btn btn--sm btn--quiet"
                    onClick={() => onJumpToPaper(item.paperId)}
                  >
                    <span>练对应专项卷 #{item.paperId}</span>
                    <ArrowRight size={13} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* 2. 4-Step Zero-Error Identification SOP */}
          <div className="fb-panel">
            <div className="fb-panel__head">
              <div>
                <h2 className="fb-panel__title">二、四步零失误判别法（考场 8–10 分铁律）</h2>
                <p className="fb-panel__sub">每道看图题严格按 ① → ② → ③ → ④ 走一遍，金橙色标出的口诀必须滚瓜烂熟。</p>
              </div>
              <button type="button" className="btn btn--sm" onClick={() => setSubTab('drill')}>
                <Cpu size={14} aria-hidden="true" />
                <span>立刻用 8 张电路图实战</span>
              </button>
            </div>

            <div className="fb-sop-grid">
              <div className="fb-sop-card">
                <div className="fb-sop-card__step">STEP 1 · 找通路 / 分直交</div>
                <p>
                  找跨接在输出回路与输入回路之间的公共元件。<mark className="verbatim-mark">直流通路电容开路、交流通路电容短路</mark>：反馈支路串有隔直电容 → 仅交流；节点被大旁路电容接地 → 仅直流（无交流级间反馈！）。
                </p>
              </div>
              <div className="fb-sop-card">
                <div className="fb-sop-card__step">STEP 2 · 瞬时极性判正负</div>
                <p>
                  设输入电位瞬时升高（<code>+</code>），逐级推导：<mark className="verbatim-mark">共射/共源反相，共集/共漏/共基同相</mark>；运放反相端反相、同相端同相；差分对同侧 <RichInline text="$c_1(-)$" />、对侧 <RichInline text="$c_2(+)$" />。<mark className="verbatim-mark">净输入减小为负反馈，增大为正反馈</mark>。
                </p>
              </div>
              <div className="fb-sop-card">
                <div className="fb-sop-card__step">STEP 3 · 输出短路判压流</div>
                <p>
                  <mark className="verbatim-mark">令输出电压 <RichInline text="$u_o = 0$" />（负载两端短路）</mark>：若反馈信号随之变为零 → <strong>电压反馈</strong>（稳 <RichInline text="$u_o$" />、降 <RichInline text="$R_{of}$" />）；若反馈信号依然存在（由 <RichInline text="$i_o$" /> 决定）→ <strong>电流反馈</strong>（稳 <RichInline text="$i_o$" />、升 <RichInline text="$R_{of}$" />）。
                </p>
              </div>
              <div className="fb-sop-card">
                <div className="fb-sop-card__step">STEP 4 · 看输入点判串并</div>
                <p>
                  <mark className="verbatim-mark">同点并联、异端串联</mark>：输入与反馈加在同一节点（如同一基极/栅极/运放反相端）→ <strong>并联反馈</strong>（降 <RichInline text="$R_{if}$" />，配大 <RichInline text="$R_s$" />）；加在不同电极（如 <RichInline text="$b$" /> 与 <RichInline text="$e$" />、运放 <code>+</code> 与 <code>−</code>、差分 <RichInline text="$b_1$" /> 与 <RichInline text="$b_2$" />）→ <strong>串联反馈</strong>（升 <RichInline text="$R_{if}$" />，配小 <RichInline text="$R_s$" />）。
                </p>
              </div>
            </div>
          </div>

          {/* 3. Panoramic 4-Topology Table */}
          <div className="fb-panel">
            <div className="fb-panel__head">
              <div>
                <h2 className="fb-panel__title">三、四大交流负反馈组态全景公式速查表</h2>
                <p className="fb-panel__sub">一表通吃选择、填空、受控源辨析与深度负反馈估算。</p>
              </div>
              <button type="button" className="btn btn--sm" onClick={() => setSubTab('calc')}>
                <Calculator size={14} aria-hidden="true" />
                <span>打开实时验算器</span>
              </button>
            </div>
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>组态名称</th>
                    <th>对应受控源</th>
                    <th>输出取样</th>
                    <th>输入比较</th>
                    <th><RichInline text="$R_{if}$" /></th>
                    <th><RichInline text="$R_{of}$" /></th>
                    <th>信号源匹配</th>
                    <th>深度负反馈估算核心式</th>
                  </tr>
                </thead>
                <tbody>
                  {FOUR_TOPO_ROWS.map((row) => (
                    <tr key={row.name}>
                      <td><strong>{row.name}</strong></td>
                      <td><code>{row.vc}</code></td>
                      <td><RichInline text={row.sample} /></td>
                      <td><RichInline text={row.compare} /></td>
                      <td><RichInline text={row.rif} /></td>
                      <td><RichInline text={row.rof} /></td>
                      <td><RichInline text={row.src} /></td>
                      <td><RichInline text={row.formula} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 4. 6 Deep Negative Feedback Templates */}
          <div className="fb-panel">
            <div className="fb-panel__head">
              <div>
                <h2 className="fb-panel__title">四、深度负反馈压轴大题 6 大必考模板</h2>
                <p className="fb-panel__sub">掌握这 6 套标准列式骨架，考场 10–12 分压轴题最多 5 分钟拿下。</p>
              </div>
            </div>
            <div className="fb-template-grid">
              {DEEP_TEMPLATES.map((tpl) => (
                <div key={tpl.tag} className="fb-template-card">
                  <div className="fb-template-card__tag">{tpl.tag}</div>
                  <h3 className="fb-template-card__title">{tpl.title}</h3>
                  <div className="fb-template-card__formula">
                    <RichInline text={tpl.formula} />
                  </div>
                  <p className="fb-template-card__tip">
                    <RichInline text={tpl.tip} />
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* 5. 6 Fatal Traps */}
          <div className="fb-panel">
            <div className="fb-panel__head">
              <div>
                <h2 className="fb-panel__title">五、考场 6 大致命排雷清单（失分重灾区）</h2>
                <p className="fb-panel__sub">每条都是历年真题和雨课堂随堂测验中错误率超过 40% 的暗桩。</p>
              </div>
            </div>
            <div className="fb-trap-grid">
              {FATAL_TRAPS.map((t, idx) => (
                <div key={idx} className="fb-trap-card">
                  <div className="fb-trap-card__head">
                    <ShieldAlert size={15} aria-hidden="true" />
                    <strong><RichInline text={t.title} /></strong>
                  </div>
                  <p><RichInline text={t.fix} /></p>
                </div>
              ))}
            </div>
          </div>

          {/* 6. Direct links to Ch5 Textbook Cards, Walkthroughs & 5 PPT decks */}
          <div className="fb-panel">
            <div className="fb-panel__head">
              <div>
                <h2 className="fb-panel__title">六、第 5 章全套原教材勾画卡 · 精讲大题 · 5 套 PPT 直达</h2>
                <p className="fb-panel__sub">无缝联动本站已整理的第 5 章全量金橙色教材原句（P149–P177）、6 道精讲大题与本地 5 套课件。</p>
              </div>
            </div>
            <div className="fb-links-3col">
              <div className="fb-link-col">
                <h3><BookOpen size={15} aria-hidden="true" /> 6 张全书金橙色勾画卡（27 处原句）</h3>
                <ul>
                  {ch5Cards.map((c) => (
                    <li key={c.id}>
                      <button type="button" className="fb-link-row" onClick={() => onJumpToCard(c.id)}>
                        <span className="fb-link-row__title"><RichInline text={c.title} /></span>
                        <span className="fb-link-row__meta">{c.anchorCount} 处金橙高亮 →</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="fb-link-col">
                <h3><ClipboardCheck size={15} aria-hidden="true" /> 6 道第 5 章大题分步精讲</h3>
                <ul>
                  {ch5Problems.map((p) => (
                    <li key={p.id}>
                      <button type="button" className="fb-link-row" onClick={() => onJumpToProblem(p.id)}>
                        <span className="fb-link-row__title"><RichInline text={p.title} /></span>
                        <span className="fb-link-row__meta">
                          {userState.solvedProblems[p.id] ? '已通 ✓' : p.typeLabel} →
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="fb-link-col">
                <h3><Presentation size={15} aria-hidden="true" /> 5 套第 5 章雨课堂/专题 PPT 原页</h3>
                <ul>
                  {CH5_PPT_LINKS.map((ppt) => (
                    <li key={ppt.docFile}>
                      <button
                        type="button"
                        className="fb-link-row"
                        onClick={() => onOpenPptRef(ppt.docFile, ppt.slide)}
                      >
                        <span className="fb-link-row__title">{ppt.label}</span>
                        <span className="fb-link-row__meta">打开课件 →</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 2: Interactive 8-Circuit Drill ==================== */}
      {subTab === 'drill' && (
        <div className="fb-sprint-body">
          <div className="fb-panel">
            <div className="fb-panel__head">
              <div>
                <h2 className="fb-panel__title">看图判别实战闯关（8 张国标矢量电路 · 6 维逐项批改）</h2>
                <p className="fb-panel__sub">涵盖全部 4 种负反馈组态 + 三级正反馈、射极旁路电容、共基极输入、JFET 混合 4 大考场杀手电路。</p>
              </div>
              <div className="btn-group">
                <button
                  type="button"
                  className="btn btn--secondary btn--sm"
                  disabled={capturingDrill}
                  title="截取电路图、6 维选项与你的当前选择，不含答案与解析，直接写入剪贴板"
                  onClick={handleCaptureDrillCircuit}
                >
                  {drillShotCopied ? <Check size={14} aria-hidden="true" /> : <Camera size={14} aria-hidden="true" />}
                  <span>{capturingDrill ? '截图中…' : drillShotCopied ? '已复制截图' : '截图题目'}</span>
                </button>
                <div className="fb-drill-score-badge">
                  <Award size={15} aria-hidden="true" />
                  <span>满分闯关：{drillScoreSummary.perfect} / {drillScoreSummary.total}</span>
                </div>
              </div>
            </div>
            {drillShotToast && (
              <div className="toast-notice no-print" role="status" aria-live="polite">
                {drillShotToast}
              </div>
            )}

            {/* Circuit selector strip */}
            <div className="fb-drill-nav">
              {DRILL_CIRCUITS.map((c, idx) => {
                const done = Boolean(checkedMap[c.id]);
                const p = picks[c.id] ?? {};
                const ok =
                  done &&
                  p.acdc === c.ans.acdc &&
                  p.polarity === c.ans.polarity &&
                  p.sample === c.ans.sample &&
                  p.compare === c.ans.compare &&
                  p.rif === c.ans.rif &&
                  p.rof === c.ans.rof;
                return (
                  <button
                    key={c.id}
                    type="button"
                    className={`fb-drill-pill ${idx === drillIdx ? 'fb-drill-pill--active' : ''} ${
                      ok ? 'fb-drill-pill--ok' : done ? 'fb-drill-pill--warn' : ''
                    }`}
                    onClick={() => setDrillIdx(idx)}
                  >
                    <span>第 {c.num} 关</span>
                    <small>{c.badge}</small>
                  </button>
                );
              })}
            </div>

            <div ref={drillGridRef} className="fb-drill-grid">
              {/* Left: Crisp IEC Vector Circuit */}
              <div className="fb-drill-circuit-box">
                <div className="fb-drill-circuit-box__head">
                  <strong>第 {curDrill.num} 关 · <RichInline text={curDrill.title} /></strong>
                  <span className="fb-score-pill">{curDrill.badge}</span>
                </div>
                <p className="fb-drill-circuit-box__prompt">
                  <RichInline text={curDrill.prompt} />
                </p>
                <div className="fb-drill-svg-stage">
                  <img
                    src={curDrill.svg}
                    alt={curDrill.title}
                    className="fb-drill-svg-img"
                  />
                </div>
              </div>

              {/* Right: 6-Dimension Rubric Picker */}
              <div className="fb-drill-rubric">
                {[
                  { key: 'acdc' as const, label: '1. 直/交流属性', opts: ['交流', '直流', '交、直流'] as const },
                  { key: 'polarity' as const, label: '2. 反馈极性（瞬时极性法）', opts: ['负反馈', '正反馈'] as const },
                  { key: 'sample' as const, label: '3. 输出取样（令 $u_o=0$ 短路法）', opts: ['电压反馈', '电流反馈', '无交流反馈'] as const },
                  { key: 'compare' as const, label: '4. 输入比较（同点并 / 异端串）', opts: ['串联反馈', '并联反馈', '无交流反馈'] as const },
                  { key: 'rif' as const, label: '5. 对交流输入电阻 $R_{if}$ 影响', opts: ['增大', '减小', '交流不变'] as const },
                  { key: 'rof' as const, label: '6. 对交流输出电阻 $R_{of}$ 影响', opts: ['增大', '减小', '交流不变'] as const },
                ].map((row) => {
                  const chosen = curPick[row.key];
                  const correctVal = curDrill.ans[row.key];
                  const isOk = isCurChecked && chosen === correctVal;
                  const isBad = isCurChecked && chosen !== correctVal;
                  return (
                    <div
                      key={row.key}
                      className={`fb-rubric-row ${isOk ? 'fb-rubric-row--ok' : isBad ? 'fb-rubric-row--bad' : ''}`}
                    >
                      <div className="fb-rubric-row__label">
                        <span><RichInline text={row.label} /></span>
                        {isCurChecked && (
                          <span className="fb-rubric-row__verdict">
                            {isOk ? (
                              <>
                                <CheckCircle2 size={14} aria-hidden="true" /> 正确
                              </>
                            ) : (
                              <>
                                <XCircle size={14} aria-hidden="true" /> 应为：{correctVal}
                              </>
                            )}
                          </span>
                        )}
                      </div>
                      <div className="fb-rubric-opts">
                        {row.opts.map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            className={`fb-rubric-btn ${chosen === opt ? 'fb-rubric-btn--picked' : ''} ${
                              isCurChecked && opt === correctVal ? 'fb-rubric-btn--answer' : ''
                            }`}
                            data-user-picked={chosen === opt ? 'true' : 'false'}
                            onClick={() => setDrillField(row.key, opt as never)}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}

                <div className="fb-drill-actions">
                  <button
                    type="button"
                    className="btn btn--primary"
                    disabled={!curAllPicked}
                    onClick={() => setCheckedMap((prev) => ({ ...prev, [curDrill.id]: true }))}
                  >
                    <CheckCircle2 size={15} aria-hidden="true" />
                    <span>{curAllPicked ? '核对判别结果' : '请先选满 6 项'}</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn--quiet"
                    onClick={() => {
                      setPicks((prev) => ({ ...prev, [curDrill.id]: {} }));
                      setCheckedMap((prev) => ({ ...prev, [curDrill.id]: false }));
                    }}
                  >
                    <RotateCcw size={14} aria-hidden="true" />
                    <span>重做本关</span>
                  </button>
                  {drillIdx < DRILL_CIRCUITS.length - 1 && (
                    <button
                      type="button"
                      className="btn"
                      onClick={() => setDrillIdx((i) => Math.min(DRILL_CIRCUITS.length - 1, i + 1))}
                    >
                      <span>下一关</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>

                {isCurChecked && (
                  <div className="fb-drill-explain">
                    <div className="fb-drill-explain__row">
                      <span className="fb-drill-explain__tag">瞬时极性追踪</span>
                      <div><RichInline text={curDrill.trace} /></div>
                    </div>
                    <div className="fb-drill-explain__row">
                      <span className="fb-drill-explain__tag">短路与比较验证</span>
                      <div><RichInline text={curDrill.shortTest} /></div>
                    </div>
                    <div className="fb-drill-explain__row">
                      <span className="fb-drill-explain__tag">深度负反馈速算</span>
                      <div><mark className="verbatim-mark"><RichInline text={curDrill.gainFormula} /></mark></div>
                    </div>
                    <div className="fb-drill-explain__row fb-drill-explain__row--warn">
                      <span className="fb-drill-explain__tag"><AlertTriangle size={13} aria-hidden="true" /> 避坑提醒</span>
                      <div><RichInline text={curDrill.pitfall} /></div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {isCurChecked && (() => {
              const tbKey = `tb:${curDrill.textbookAnchor.corpusId}`;
              const drillNoteKey = `drill:${curDrill.id}`;
              const isChecked = Boolean(userState.checkedIds[tbKey] || userState.checkedIds[drillNoteKey]);
              const customNote = userState.customNotes[tbKey] ?? userState.customNotes[drillNoteKey] ?? '';
              const hasNext = drillIdx < DRILL_CIRCUITS.length - 1;
              return (
                <TextbookMarginCard
                  sectionHeading="带标答的课本金橙色原句与书旁批注"
                  anchor={curDrill.textbookAnchor}
                  noteKey={drillNoteKey}
                  isChecked={isChecked}
                  customNote={customNote}
                  onToggleChecked={() => onToggleChecked(tbKey, drillNoteKey)}
                  onUpdateCustomNote={(val) => onUpdateCustomNote(tbKey, val, drillNoteKey)}
                  onOpenContext={onOpenContext}
                  nextLabel={hasNext ? '勾完跳下一关' : '标记已勾'}
                  onMarkAndNext={
                    hasNext
                      ? () => setDrillIdx((i) => Math.min(DRILL_CIRCUITS.length - 1, i + 1))
                      : undefined
                  }
                />
              );
            })()}
          </div>
        </div>
      )}

      {/* ==================== TAB 3: Interactive Deep NF Calculator ==================== */}
      {subTab === 'calc' && (
        <div className="fb-sprint-body">
          <div className="fb-panel">
            <div className="fb-panel__head">
              <div>
                <h2 className="fb-panel__title">深度负反馈增益与六大性能实时验算器</h2>
                <p className="fb-panel__sub">
                  <RichInline text="直观验证「精确闭环解」与「深度近似解 $1/F$」的误差边界，以及 $1+AF$ 对 $R_{if}, R_{of}, f_{Hf}, f_{Lf}$ 的定量改变。" />
                </p>
              </div>
              <span className={`fb-score-pill ${calcResult.isDeep ? 'fb-score-pill--ok' : 'fb-score-pill--warn'}`}>
                <RichInline
                  text={
                    calcResult.isDeep
                      ? `深度负反馈成立（$1+AF = ${calcResult.depth.toFixed(1)} \\ge 10$）`
                      : `非深度负反馈（$1+AF = ${calcResult.depth.toFixed(1)} < 10$，近似误差偏大）`
                  }
                />
              </span>
            </div>

            <div className="fb-calc-topo-bar">
              {(Object.keys(CALC_TOPO_META) as CalcTopo[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`fb-drill-pill ${calcTopo === t ? 'fb-drill-pill--active' : ''}`}
                  onClick={() => setCalcTopo(t)}
                >
                  <span>{CALC_TOPO_META[t].label}</span>
                  <small>{CALC_TOPO_META[t].short}</small>
                </button>
              ))}
            </div>

            <p className="fb-calc-desc">
              <RichInline text={CALC_TOPO_META[calcTopo].desc} />
            </p>

            <div className="fb-calc-layout">
              {/* Inputs */}
              <div className="fb-calc-inputs">
                <label className="fb-calc-field">
                  <span><RichInline text={`开环中频增益 $A_m$：**$${amVal}$**`} /></span>
                  <input type="range" min={20} max={5000} step={20} value={amVal} onChange={(e) => setAmVal(Number(e.target.value))} />
                </label>
                <label className="fb-calc-field">
                  <span><RichInline text={`输入/分压电阻 $R_1$ ($\\mathrm{k}\\Omega$)：**$${r1Val}\\,\\mathrm{k}\\Omega$**`} /></span>
                  <input type="range" min={1} max={50} step={1} value={r1Val} onChange={(e) => setR1Val(Number(e.target.value))} />
                </label>
                <label className="fb-calc-field">
                  <span>
                    <RichInline
                      text={
                        calcTopo === 'tnet'
                          ? `T 型桥臂电阻 $R_2=R_4$ ($\\mathrm{k}\\Omega$)：**$${rfVal}\\,\\mathrm{k}\\Omega$**`
                          : `反馈电阻 $R_f$ ($\\mathrm{k}\\Omega$)：**$${rfVal}\\,\\mathrm{k}\\Omega$**`
                      }
                    />
                  </span>
                  <input type="range" min={5} max={200} step={5} value={rfVal} onChange={(e) => setRfVal(Number(e.target.value))} />
                </label>
                {(calcTopo === 'cs' || calcTopo === 'cp' || calcTopo === 'tnet') && (
                  <label className="fb-calc-field">
                    <span>
                      <RichInline
                        text={
                          calcTopo === 'tnet'
                            ? `T 型对地电阻 $R_3$ ($\\mathrm{k}\\Omega$)：**$${reVal}\\,\\mathrm{k}\\Omega$**`
                            : `电流采样电阻 $R_e$ ($\\mathrm{k}\\Omega$)：**$${reVal}\\,\\mathrm{k}\\Omega$**`
                        }
                      />
                    </span>
                    <input type="range" min={0.5} max={20} step={0.5} value={reVal} onChange={(e) => setReVal(Number(e.target.value))} />
                  </label>
                )}
                <label className="fb-calc-field">
                  <span><RichInline text={`负载电阻 $R_L$ ($\\mathrm{k}\\Omega$)：**$${rlVal}\\,\\mathrm{k}\\Omega$**`} /></span>
                  <input type="range" min={0.5} max={20} step={0.5} value={rlVal} onChange={(e) => setRlVal(Number(e.target.value))} />
                </label>
                <div className="fb-calc-inline-row">
                  <label className="fb-calc-field">
                    <span><RichInline text="开环 $R_i$ ($\\mathrm{k}\\Omega$)" /></span>
                    <input type="number" min={0.1} step={0.5} value={riVal} onChange={(e) => setRiVal(Math.max(0.1, Number(e.target.value) || 0.1))} />
                  </label>
                  <label className="fb-calc-field">
                    <span><RichInline text="开环 $R_o$ ($\\mathrm{k}\\Omega$)" /></span>
                    <input type="number" min={0.1} step={0.5} value={roVal} onChange={(e) => setRoVal(Math.max(0.1, Number(e.target.value) || 0.1))} />
                  </label>
                  <label className="fb-calc-field">
                    <span><RichInline text="开环 $f_L$ ($\\mathrm{Hz}$)" /></span>
                    <input type="number" min={1} step={10} value={flVal} onChange={(e) => setFlVal(Math.max(1, Number(e.target.value) || 1))} />
                  </label>
                  <label className="fb-calc-field">
                    <span><RichInline text="开环 $f_H$ ($\\mathrm{kHz}$)" /></span>
                    <input type="number" min={1} step={5} value={fhVal} onChange={(e) => setFhVal(Math.max(1, Number(e.target.value) || 1))} />
                  </label>
                  <label className="fb-calc-field">
                    <span><RichInline text="开环漂移 $\\Delta A/A$ ($\\%$)" /></span>
                    <input type="number" min={1} max={50} step={5} value={dAPct} onChange={(e) => setDAPct(Math.max(1, Number(e.target.value) || 1))} />
                  </label>
                </div>
              </div>

              {/* Live Readouts */}
              <div className="fb-calc-outputs">
                <div className="fb-calc-main-box">
                  <div className="fb-calc-main-box__label">反馈网络系数与深度</div>
                  <div className="fb-calc-mono"><RichInline text={calcResult.fLabel} /></div>
                  <div className="fb-calc-depth-row">
                    <span><RichInline text={`反馈深度 **$1 + AF = ${calcResult.depth.toFixed(2)}$**`} /></span>
                    <span><RichInline text={`深度近似相对误差 **$ ${calcResult.relErrPct.toFixed(2)}\\%$**`.replace('$ ', '$')} /></span>
                  </div>
                </div>

                <div className="fb-calc-result-grid">
                  <div className="fb-calc-metric">
                    <span>深度负反馈近似 <RichInline text="$\dot{A}_{uf}$" /></span>
                    <strong className="fb-calc-metric__gold"><RichInline text={calcResult.deepAufLabel} /></strong>
                  </div>
                  <div className="fb-calc-metric">
                    <span><RichInline text="含有限 $A_m$ 精确闭环值" /></span>
                    <strong><RichInline text={`$${calcResult.exactGain.toFixed(2)}$`} /></strong>
                  </div>
                  <div className="fb-calc-metric">
                    <span><RichInline text="闭环输入电阻 $R_{if}$" /></span>
                    <strong>
                      <RichInline
                        text={
                          calcResult.rif >= 1
                            ? `$${calcResult.rif.toFixed(2)}\\,\\mathrm{k}\\Omega$`
                            : `$${(calcResult.rif * 1000).toFixed(1)}\\,\\Omega$`
                        }
                      />
                      <small>（{CALC_TOPO_META[calcTopo].riDir === 'up' ? '串联↑' : '并联↓'}）</small>
                    </strong>
                  </div>
                  <div className="fb-calc-metric">
                    <span><RichInline text="闭环输出电阻 $R_{of}$" /></span>
                    <strong>
                      <RichInline
                        text={
                          calcResult.rof >= 1
                            ? `$${calcResult.rof.toFixed(2)}\\,\\mathrm{k}\\Omega$`
                            : `$${(calcResult.rof * 1000).toFixed(1)}\\,\\Omega$`
                        }
                      />
                      <small>（{CALC_TOPO_META[calcTopo].roDir === 'up' ? '电流↑' : '电压↓'}）</small>
                    </strong>
                  </div>
                  <div className="fb-calc-metric">
                    <span><RichInline text="闭环通频带 $f_{Lf} \\sim f_{Hf}$" /></span>
                    <strong><RichInline text={`$${calcResult.flf.toFixed(2)}\\,\\mathrm{Hz} \\sim ${calcResult.fhf.toFixed(1)}\\,\\mathrm{kHz}$`} /></strong>
                  </div>
                  <div className="fb-calc-metric">
                    <span><RichInline text="闭环增益相对变化 $\\Delta A_f/A_f$" /></span>
                    <strong>
                      <RichInline text={`$\\pm ${calcResult.dAfPct.toFixed(2)}\\%$`} />{' '}
                      <small><RichInline text={`（稳定度提高 $${calcResult.depth.toFixed(1)}\\times$）`} /></small>
                    </strong>
                  </div>
                </div>

                <div className="fb-calc-gbw">
                  <Sparkles size={14} aria-hidden="true" />
                  <span>
                    <RichInline
                      text={`增益带宽积守恒校验：开环 $A_m\\cdot f_H = ${(calcResult.gbwOpen / 1000).toFixed(2)}\\,\\mathrm{MHz}$ $=$ 闭环 $A_{fm}\\cdot f_{Hf} = ${(calcResult.gbwClosed / 1000).toFixed(2)}\\,\\mathrm{MHz}$`}
                    />
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== TAB 4: 3 Sprint Papers + All 108 Ch5 Questions ==================== */}
      {subTab === 'practice' && (
        <div className="fb-sprint-body">
          <div className="fb-panel">
            <div className="fb-panel__head">
              <div>
                <h2 className="fb-panel__title">三关通关路径 · 专攻负反馈 30 分（3 套全新专项卷）</h2>
                <p className="fb-panel__sub">建议严格按「卷一判别 → 卷二估算改错 → 全真 30 分模考卷」顺序通关，客观题全自动判分并计入错题本与艾宾浩斯 SRS 复习。</p>
              </div>
              <button
                type="button"
                className="btn btn--sm"
                onClick={() => onJumpToChapterQuiz('ch5')}
              >
                <Layers size={14} aria-hidden="true" />
                <span>汇总刷第 5 章全部 {ch5BankStats.total} 题</span>
              </button>
            </div>

            <div className="fb-papers-hero-grid">
              {[
                {
                  pid: 27,
                  step: '第 1 关 · 拿下判别 8–10 分',
                  title: '负反馈 30 分专项 · 卷一：瞬时极性与四大组态高频判别',
                  meta: '18 题 · 10 张国标矢量图 · 100% 客观自动判分',
                  desc: '全覆盖两级共射、双运放、运放+BJT、JFET+BJT、悬浮负载及三级正反馈/旁路电容/共基输入/双反相 4 大高危陷阱。',
                  cta: '开刷卷一（判别专项）',
                  primary: false,
                },
                {
                  pid: 28,
                  step: '第 2 关 · 通杀大题 14–18 分',
                  title: '负反馈 30 分专项 · 卷二：深度估算、补画改错与定量计算',
                  meta: '16 题 · 11 张国标矢量图 · 11 客观 + 5 压轴大题',
                  desc: '专攻四大组态深度估算、T 型反馈网络、射极分流严格 KCL 陷阱、节点补画连线、电路改错、$R_{if}/R_{of}/f_{Hf}$ 定量计算与自激相位补偿。',
                  cta: '开刷卷二（估算与改错）',
                  primary: false,
                },
                {
                  pid: 29,
                  step: '第 3 关 · 1:1 考场 30 分检验',
                  title: '负反馈 30 分期末全真模拟套卷（建议限时 35 分钟）',
                  meta: '11 题 = 精确 30 分 · 单选8分 + 判断3分 + 看图判别6分 + 补画3分 + 压轴大题10分',
                  desc: '完全模拟真实 100 分期末卷中的第 5 章 30 分结构！压轴 10 分大题为经典「差分输入级 + PNP 共射输出级」四连问，带逐小问给分细则。',
                  cta: '开启 30 分全真模拟',
                  primary: true,
                },
              ].map((item) => {
                const st = ch5BankStats.byPaper[item.pid];
                return (
                  <div key={item.pid} className={`fb-paper-card ${item.primary ? 'fb-paper-card--featured' : ''}`}>
                    <div className="fb-paper-card__step">{item.step}</div>
                    <h3 className="fb-paper-card__title">{item.title}</h3>
                    <div className="fb-paper-card__meta">{item.meta}</div>
                    <p className="fb-paper-card__desc"><RichInline text={item.desc} /></p>
                    <div className="fb-paper-card__foot">
                      <span className="fb-paper-card__prog">
                        已完成 {st?.done ?? 0} / {st?.total ?? 0} 题
                      </span>
                      <button
                        type="button"
                        className={`btn btn--sm ${item.primary ? 'btn--primary' : ''}`}
                        onClick={() => onJumpToPaper(item.pid)}
                      >
                        <Play size={13} aria-hidden="true" />
                        <span>{item.cta}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* All companion Ch5 source papers */}
          <div className="fb-panel">
            <div className="fb-panel__head">
              <div>
                <h2 className="fb-panel__title">配套原始题源全收录（教材课后 + 雨课堂 PPT + 历年真题 + 实验四）</h2>
                <p className="fb-panel__sub">刷完上面 3 套专项卷后，再把教材课后 5-1 ~ 5-14 和雨课堂 L13–L14 例题逐一过关，做到无死角。</p>
              </div>
            </div>
            <div className="fb-source-papers-grid">
              {[
                { pid: 15, tag: '教材课后全量', title: '教材第 5 章课后习题（5-1 ~ 5-14 · 21 题配 19 张矢量图）' },
                { pid: 24, tag: '雨课堂+本地PPT', title: 'PPT 课件第 5 章逐页例题与随堂测验（L13–L14 / 专题 02–04 · 19 题）' },
                { pid: 7, tag: '概念基础强化', title: '第 5 章基础概念与核心公式强化卷（16 题全客观）' },
                { pid: 26, tag: '实验四专题', title: '实验四 · 两级电压串联负反馈仿真与综合设计思考题' },
                { pid: 1, tag: '期末真题大题', title: '期末综合真题卷 · 第五题 12 分多级负反馈原题' },
                { pid: 2, tag: 'A卷真题大题', title: '模拟电子技术 A 卷 · 第四题 12 分两级深度负反馈原题' },
              ].map((sp) => {
                const st = ch5BankStats.byPaper[sp.pid];
                return (
                  <button
                    key={sp.pid}
                    type="button"
                    className="fb-source-paper-btn"
                    onClick={() => onJumpToPaper(sp.pid)}
                  >
                    <div>
                      <span className="fb-source-paper-btn__tag">{sp.tag}</span>
                      <div className="fb-source-paper-btn__title">{sp.title}</div>
                    </div>
                    <div className="fb-source-paper-btn__right">
                      {st && <small>{st.done}/{st.total}</small>}
                      <ArrowRight size={15} aria-hidden="true" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
