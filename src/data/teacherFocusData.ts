export interface TeacherCoreItem {
  /** Textbook exercise number as given by the instructor, e.g. "2-6" */
  code: string;
  /** Question ID in mock-exams.json */
  questionId: string;
  chapterId: 'ch2' | 'ch3' | 'ch4' | 'ch5' | 'ch6' | 'ch7';
  chapterLabel: string;
  /** Concise exam-style archetype title */
  archetype: string;
  /** Core method / formula to memorize for this exact style */
  methodSummary: string;
  /** High-frequency error warning specific to this exercise */
  examTip: string;
  /** Related textbook highlight card IDs */
  cardIds: string[];
  /** Related walkthrough problem IDs in studyData.json */
  problemIds: string[];
  /** Paired related question IDs in the bank */
  relatedIds: string[];
}

export interface RelatedExamItem {
  questionId: string;
  kind: 'calc' | 'objective';
  /** Which of the 23 teacher-emphasized exercises this directly pairs with */
  targetCodes: string[];
  /** Concrete 1-line literal explanation of why it shares the same exam style */
  relationNote: string;
}

export interface RelatedStyleTrack {
  id: string;
  chapterId: 'ch2' | 'ch3' | 'ch4' | 'ch5' | 'ch6' | 'ch7';
  chapterNum: number;
  title: string;
  targetCodes: string[];
  styleFocus: string;
  cardIds: string[];
  problemIds: string[];
  items: RelatedExamItem[];
}

export interface ExamStylePattern {
  id: string;
  tag: string;
  title: string;
  targetCodes: string[];
  description: string;
  actionChecklist: string[];
}

export const TEACHER_CORE_PAPER_ID = 30;
export const TEACHER_RELATED_CALC_PAPER_ID = 31;
export const TEACHER_RELATED_OBJ_PAPER_ID = 32;

/**
 * Exact 23 textbook exercises emphasized by the instructor, ordered by chapter and exercise number:
 * Ch2: 2-6, 2-7, 2-8, 2-9, 2-10
 * Ch3: 3-7, 3-10, 3-12
 * Ch4: 4-5, 4-7, 4-9
 * Ch5: 5-4, 5-5, 5-7, 5-8, 5-9
 * Ch6: 6-7, 6-13, 6-16
 * Ch7: 7-4, 7-6, 7-10, 7-13
 */
export const TEACHER_CORE_ITEMS: TeacherCoreItem[] = [
  {
    code: '2-6',
    questionId: 'AE-TB-C02-Q16',
    chapterId: 'ch2',
    chapterLabel: '第 2 章 · 三极管与基本放大',
    archetype: '双极型三极管截止、放大与饱和三区定量判别',
    methodSummary:
      '按 $V_{\\mathrm{BB}}$ 分档判断：与导通压降 $U_{\\mathrm{BEQ}} = 0.7\\,\\mathrm{V}$ 比较判截止，再算 $I_{\\mathrm{B}}$ 并对比临界饱和电流 $I_{\\mathrm{BS}} = \\dfrac{V_{\\mathrm{CC}} - U_{\\mathrm{CES}}}{\\beta R_{\\mathrm{c}}}$ 判放大与饱和。',
    examTip: '算完 $I_{\\mathrm{C}} = \\beta I_{\\mathrm{B}}$ 之后必须验证 $u_{\\mathrm{CE}} = V_{\\mathrm{CC}} - I_{\\mathrm{C}} R_{\\mathrm{c}}$ 是否大于 $U_{\\mathrm{CES}}$，饱和区不再满足 $I_{\\mathrm{C}} = \\beta I_{\\mathrm{B}}$。',
    cardIds: ['kc-ch2-2'],
    problemIds: ['prob-ch2-1'],
    relatedIds: ['AE-PPT-P21-Q41', 'AE-PPT-P21-Q23', 'AE-PPT-P21-Q24', 'AE-P01-Q01', 'AE-P04-Q01', 'AE-P04-Q14'],
  },
  {
    code: '2-7',
    questionId: 'AE-TB-C02-Q17',
    chapterId: 'ch2',
    chapterLabel: '第 2 章 · 三极管与基本放大',
    archetype: '固定偏置共射电路参数反求与增益设计',
    methodSummary:
      '由已知 $U_{\\mathrm{CEQ}}$ 逆推 $I_{\\mathrm{CQ}} = \\dfrac{V_{\\mathrm{CC}} - U_{\\mathrm{CEQ}}}{R_{\\mathrm{c}}}$、$I_{\\mathrm{BQ}} = I_{\\mathrm{CQ}}/\\beta$ 与 $R_{\\mathrm{b}}$；再用 $|A_u| = \\dfrac{\\beta (R_{\\mathrm{c}} \\parallel R_{\\mathrm{L}})}{r_{\\mathrm{be}}}$ 反求 $R_{\\mathrm{c}}$ 下限。',
    examTip: '改变 $R_{\\mathrm{c}}$ 后需同步核查静态工作点是否仍在放大区，确保集电极压降不超过 $V_{\\mathrm{CC}} - U_{\\mathrm{CES}}$。',
    cardIds: ['kc-ch2-4', 'kc-ch2-5'],
    problemIds: ['prob-ch2-2', 'prob-ch2-3'],
    relatedIds: ['AE-PPT-P21-Q28', 'AE-P01-Q17', 'AE-P02-Q02', 'AE-P04-Q04', 'AE-P04-Q08'],
  },
  {
    code: '2-8',
    questionId: 'AE-TB-C02-Q18',
    chapterId: 'ch2',
    chapterLabel: '第 2 章 · 三极管与基本放大',
    archetype: 'PNP 负电源锗管共射静态与微变等效计算',
    methodSummary:
      '锗管取 $|U_{\\mathrm{BEQ}}| = 0.2\\,\\mathrm{V}$，按 $-V_{\\mathrm{CC}}$ 负电源求 $I_{\\mathrm{BQ}}, I_{\\mathrm{CQ}}, U_{\\mathrm{CEQ}}$；小信号微变等效电路中 PNP 与 NPN 形式完全一致，照常算 $r_{\\mathrm{be}}, \\dot{A}_u, R_{\\mathrm{i}}, R_{\\mathrm{o}}$。',
    examTip: '题干明确为锗管时务必用 $0.2\\,\\mathrm{V}$ 计算 $I_{\\mathrm{BQ}}$，且写出 $U_{\\mathrm{CEQ}}$ 须保留负号。',
    cardIds: ['kc-ch2-4', 'kc-ch2-5'],
    problemIds: ['prob-ch2-3'],
    relatedIds: ['AE-PPT-P21-Q28', 'AE-P01-Q17', 'AE-P02-Q02', 'AE-P04-Q04', 'AE-P04-Q05'],
  },
  {
    code: '2-9',
    questionId: 'AE-TB-C02-Q19',
    chapterId: 'ch2',
    chapterLabel: '第 2 章 · 三极管与基本放大',
    archetype: '图解法交直流负载线、最大不失真幅值与失真调试',
    methodSummary:
      '直流负载线斜率为 $-1/R_{\\mathrm{c}}$，交流负载线过 $Q$ 点且斜率为 $-1/(R_{\\mathrm{c}} \\parallel R_{\\mathrm{L}})$；最大不失真峰值取 $\\min(U_{\\mathrm{CEQ}} - U_{\\mathrm{CES}},\\; I_{\\mathrm{CQ}} R\'_{\\mathrm{L}})$ 再除以 $\\sqrt{2}$ 得有效值 $U_{\\mathrm{om}}$。',
    examTip: 'NPN 共射饱和失真削底部、截止失真削顶部；增大 $R_{\\mathrm{L}}$ 使交流负载线变缓，改变横轴截距但不移动 $Q$ 点。',
    cardIds: ['kc-ch2-4', 'kc-ch2-6'],
    problemIds: ['prob-ch2-2'],
    relatedIds: ['AE-PPT-P21-Q29', 'AE-P04-Q02', 'AE-P04-Q03', 'AE-P04-Q19'],
  },
  {
    code: '2-10',
    questionId: 'AE-TB-C02-Q20',
    chapterId: 'ch2',
    chapterLabel: '第 2 章 · 三极管与基本放大',
    archetype: '两级放大耦合识别、基本组态判别与交流等效推导',
    methodSummary:
      '逐级判别阻容耦合与直接耦合及共射、共集、共基接法，画出交流等效电路，把后级输入电阻 $R_{\\mathrm{i2}}$ 作为前级负载计算 $\\dot{A}_u = \\dot{A}_{u1}\\dot{A}_{u2}$。',
    examTip: '第二级为共集射极输出器时，输出电阻 $R_{\\mathrm{o}}$ 必须折算第一级输出电阻 $R_{\\mathrm{o1}}$ 到射极回路除以 $1 + \\beta_2$。',
    cardIds: ['kc-ch2-7'],
    problemIds: ['prob-ch2-4'],
    relatedIds: ['AE-TB-C02-Q21', 'AE-TB-C02-Q22', 'AE-P04-Q06', 'AE-P04-Q07', 'AE-P04-Q18'],
  },
  {
    code: '3-7',
    questionId: 'AE-TB-C03-Q25',
    chapterId: 'ch3',
    chapterLabel: '第 3 章 · 场效应管放大',
    archetype: 'N-JFET 自给偏压共源图解 Q 点与等效电路动态计算',
    methodSummary:
      '在转移特性曲线上作偏置直线 $u_{\\mathrm{GS}} = -i_{\\mathrm{D}} R_{\\mathrm{s}}$ 求交点得 $Q$ 点，再由斜率求跨导 $g_{\\mathrm{m}}$ 并计算 $\\dot{A}_u = -g_{\\mathrm{m}}(R_{\\mathrm{d}} \\parallel R_{\\mathrm{L}})$、$R_{\\mathrm{i}}$ 与 $R_{\\mathrm{o}}$。',
    examTip: '自给偏压仅适用于 $U_{\\mathrm{GSQ}}$ 与 $I_{\\mathrm{DQ}}$ 异号的耗尽型或结型管，增强型 MOS 管无法用自给偏压建立导通沟道。',
    cardIds: ['kc-ch3-1', 'kc-ch3-3'],
    problemIds: ['prob-ch3-1', 'prob-ch3-2'],
    relatedIds: ['AE-TB-C03-Q22', 'AE-TB-C03-Q26', 'AE-TB-C03-Q29', 'AE-PPT-P22-Q11', 'AE-P05-Q03', 'AE-P05-Q06', 'AE-PPT-P22-Q08'],
  },
  {
    code: '3-10',
    questionId: 'AE-TB-C03-Q28',
    chapterId: 'ch3',
    chapterLabel: '第 3 章 · 场效应管放大',
    archetype: '分压式偏置 JFET 二次方程求 Q 点去伪根与三电阻动态计算',
    methodSummary:
      '联立分压栅压方程 $U_{\\mathrm{GSQ}} = U_{\\mathrm{GQ}} - I_{\\mathrm{DQ}} R_{\\mathrm{s}}$ 与转移方程 $I_{\\mathrm{DQ}} = I_{\\mathrm{DSS}}(1 - U_{\\mathrm{GSQ}}/U_{\\mathrm{GS(off)}})^2$，保留满足 $U_{\\mathrm{GS(off)}} < U_{\\mathrm{GSQ}} < 0$ 的唯一合法根。',
    examTip: '三电阻分压偏置中，输入电阻为 $R_{\\mathrm{i}} = R_{\\mathrm{g3}} + R_{\\mathrm{g1}} \\parallel R_{\\mathrm{g2}}$，串入大电阻 $R_{\\mathrm{g3}}$ 专门用于维持高输入阻抗。',
    cardIds: ['kc-ch3-1', 'kc-ch3-3'],
    problemIds: ['prob-ch3-2'],
    relatedIds: ['AE-TB-C03-Q27', 'AE-TB-C03-Q29', 'AE-P02-Q03', 'AE-P05-Q08', 'AE-P05-Q09', 'AE-P05-Q10', 'AE-P05-Q14', 'AE-PPT-P22-Q10'],
  },
  {
    code: '3-12',
    questionId: 'AE-TB-C03-Q30',
    chapterId: 'ch3',
    chapterLabel: '第 3 章 · 场效应管放大',
    archetype: '分压偏置增强型 MOS 共漏极源极跟随器带载动态指标计算',
    methodSummary:
      '辨别器件为 N 沟道增强型 MOS 管、漏极交流接地且源极输出属于共漏组态，再套用 $\\dot{A}_u = \\dfrac{g_{\\mathrm{m}} R\'_{\\mathrm{L}}}{1 + g_{\\mathrm{m}} R\'_{\\mathrm{L}}}$、$R_{\\mathrm{i}} = R_{\\mathrm{g1}} \\parallel R_{\\mathrm{g2}}$ 与 $R_{\\mathrm{o}} = R_{\\mathrm{s}} \\parallel \\dfrac{1}{g_{\\mathrm{m}}}$。',
    examTip: '求共漏输出电阻 $R_{\\mathrm{o}}$ 时须将负载电阻 $R_{\\mathrm{L}}$ 断开，保留源极电阻 $R_{\\mathrm{s}}$ 与 $1/g_{\\mathrm{m}}$ 并联。',
    cardIds: ['kc-ch3-3'],
    problemIds: ['prob-ch3-2'],
    relatedIds: ['AE-PPT-P22-Q12', 'AE-TB-C03-Q27', 'AE-P05-Q07', 'AE-P05-Q11'],
  },
  {
    code: '4-5',
    questionId: 'AE-TB-C04-Q12',
    chapterId: 'ch4',
    chapterLabel: '第 4 章 · 差分与集成运放',
    archetype: '含基极电阻双入双出长尾差分全指标求解',
    methodSummary:
      '静态时 $I_{\\mathrm{EQ}} \\approx \\dfrac{V_{\\mathrm{EE}} - U_{\\mathrm{BEQ}}}{2 R_{\\mathrm{e}} + R_{\\mathrm{b}}/(1+\\beta)}$；动态用差模半电路与共模半电路分别计算 $A_{ud}$、$A_{uc}$、$K_{\\mathrm{CMR}}$、$R_{\\mathrm{id}} = 2(R_{\\mathrm{b}} + r_{\\mathrm{be}})$ 与 $R_{\\mathrm{ic}}$。',
    examTip: '双端输出理想对称时 $A_{uc} = 0$、$K_{\\mathrm{CMR}} \\to \\infty$；求单边共模输入电阻与双端并联共模输入电阻相差 2 倍，答题时务必写清定义。',
    cardIds: ['kc-ch4-2', 'kc-ch4-3'],
    problemIds: ['prob-ch4-1', 'prob-ch4-2'],
    relatedIds: ['AE-TB-C04-Q10', 'AE-TB-C04-Q11', 'AE-TB-C04-Q13', 'AE-TB-C04-Q18', 'AE-P06-Q01', 'AE-P06-Q04', 'AE-P06-Q05', 'AE-P06-Q13'],
  },
  {
    code: '4-7',
    questionId: 'AE-TB-C04-Q14',
    chapterId: 'ch4',
    chapterLabel: '第 4 章 · 差分与集成运放',
    archetype: '双入单出差分放大由增益、共模抑制比与输出幅值反推元件',
    methodSummary:
      '由单端输出 $|A_{ud}| = \\dfrac{\\beta R_{\\mathrm{c}}}{2 r_{\\mathrm{be}}}$ 反求 $R_{\\mathrm{c}}$，由 $K_{\\mathrm{CMR}}(\\mathrm{dB}) = 20\\lg\\left(1 + \\dfrac{2(1+\\beta)R_{\\mathrm{e}}}{r_{\\mathrm{be}}}\\right)$ 反求 $R_{\\mathrm{e}}$，再由 $U_{\\mathrm{OM}}$ 留足静态余量选定 $V_{\\mathrm{CC}}$。',
    examTip: '分贝换算 $60\\,\\mathrm{dB}$ 对应幅值比 $10^3 = 1000$，反求电源 $V_{\\mathrm{CC}}$ 时须同时满足正负两半周不失真条件。',
    cardIds: ['kc-ch4-2', 'kc-ch4-3'],
    problemIds: ['prob-ch4-2'],
    relatedIds: ['AE-P02-Q09', 'AE-PPT-P23-Q11', 'AE-TB-C04-Q11', 'AE-TB-C04-Q13', 'AE-P06-Q02', 'AE-P06-Q03', 'AE-P06-Q08', 'AE-PPT-P23-Q05', 'AE-PPT-P23-Q06'],
  },
  {
    code: '4-9',
    questionId: 'AE-TB-C04-Q16',
    chapterId: 'ch4',
    chapterLabel: '第 4 章 · 差分与集成运放',
    archetype: '恒流源尾偏置 MOSFET 差分放大差模增益与输入电阻',
    methodSummary:
      '恒流源对差模半电路呈交流虚地，双入双出空载差模增益为 $A_{ud} = -g_{\\mathrm{m}} R_{\\mathrm{d}}$；两栅极无外接下拉电阻时理想差模输入电阻 $R_{\\mathrm{id}} \\to \\infty$。',
    examTip: '双端输出差模增益幅值等于单管共源增益 $g_{\\mathrm{m}} R_{\\mathrm{d}}$，单端输出才要除以 2。',
    cardIds: ['kc-ch4-3', 'kc-ch3-3'],
    problemIds: ['prob-ch4-2'],
    relatedIds: ['AE-TB-C04-Q15', 'AE-P06-Q02', 'AE-P06-Q05', 'AE-P06-Q07'],
  },
  {
    code: '5-4',
    questionId: 'AE-TB-C05-Q11',
    chapterId: 'ch5',
    chapterLabel: '第 5 章 · 放大电路中的负反馈',
    archetype: '理想运放四电路深度负反馈电压放大倍数估算',
    methodSummary:
      '承接题 5-3 极性判别，仅对引入负反馈的线性区电路应用虚短 $u_+ = u_-$ 与虚断 $i_+ = i_- = 0$ 直接求 $\\dot{A}_{u\\mathrm{f}}$；正反馈电路工作在饱和非线性区，不可套用虚短。',
    examTip: '开算前必须逐图核查是否构成负反馈，遇到仅直流负反馈或正反馈子图要明确指出交流开环或饱和结论。',
    cardIds: ['kc-ch5-4', 'kc-ch6-1'],
    problemIds: ['prob-ch5-2', 'prob-ch5-4'],
    relatedIds: ['AE-TB-C05-Q10', 'AE-FB-P28-Q14', 'AE-P07-Q15', 'AE-FB-P28-Q01', 'AE-FB-P28-Q05'],
  },
  {
    code: '5-5',
    questionId: 'AE-TB-C05-Q12',
    chapterId: 'ch5',
    chapterLabel: '第 5 章 · 放大电路中的负反馈',
    archetype: '集成运放六图正负反馈与四大组态系统判别',
    methodSummary:
      '统一执行四步法：找反馈元件分直交、用瞬时极性判正负、令 $u_{\\mathrm{o}} = 0$ 输出短路判电压或电流、看输入端同点并或异端串定串并。',
    examTip: '浮地负载串接在反馈回路中且短路负载后反馈电流仍在，属于电流反馈；双运放级联切勿只看末级反相端就草率定极性。',
    cardIds: ['kc-ch5-2', 'kc-ch5-3'],
    problemIds: ['prob-ch5-1'],
    relatedIds: ['AE-TB-C05-Q10', 'AE-TB-C05-Q13', 'AE-TB-C05-Q18', 'AE-P07-Q05', 'AE-FB-P27-Q01', 'AE-FB-P27-Q02', 'AE-FB-P27-Q03', 'AE-FB-P27-Q05', 'AE-FB-P27-Q09'],
  },
  {
    code: '5-7',
    questionId: 'AE-TB-C05-Q14',
    chapterId: 'ch5',
    chapterLabel: '第 5 章 · 放大电路中的负反馈',
    archetype: '四大基本组态深度负反馈电压放大倍数统一估算',
    methodSummary:
      '承接题 5-6 的电压并联、电压串联、电流并联、电流串联四图，分别用 $u_{\\mathrm{i}} \\approx u_{\\mathrm{f}}$ 或 $i_{\\mathrm{i}} \\approx i_{\\mathrm{f}}$ 列式，再换算成电压增益 $\\dot{A}_{u\\mathrm{f}}$。',
    examTip: '电压反馈最终表达式不含 $R_{\\mathrm{L}}$，电流反馈必含 $R_{\\mathrm{L}}$；算完数值后用瞬时极性复核正负号。',
    cardIds: ['kc-ch5-4'],
    problemIds: ['prob-ch5-2', 'prob-ch5-4'],
    relatedIds: ['AE-TB-C05-Q13', 'AE-PPT-P24-Q09', 'AE-FB-P28-Q12', 'AE-FB-P28-Q14', 'AE-FB-P28-Q01', 'AE-FB-P28-Q05', 'AE-P07-Q15'],
  },
  {
    code: '5-8',
    questionId: 'AE-TB-C05-Q15',
    chapterId: 'ch5',
    chapterLabel: '第 5 章 · 放大电路中的负反馈',
    archetype: '差分输入级配运放开关选极性、判组态与估算增益',
    methodSummary:
      '标出差分输入级同侧集电极反相、对侧集电极同相及后级运放极性，选择使净输入减小的开关触点构成负反馈，再判电压串联组态并算 $A_{u\\mathrm{f}} \\approx 1 + R_{\\mathrm{f}}/R_1$。',
    examTip: '差分级 $b_1(+)$ 使 $c_1(-)$、$c_2(+)$，若反馈回到 $b_2$ 则 $b_2$ 极性与 $b_1$ 同号才使 $u_{id} = u_{b1} - u_{b2}$ 减小。',
    cardIds: ['kc-ch5-2', 'kc-ch5-3', 'kc-ch5-4', 'kc-ch4-3'],
    problemIds: ['prob-ch5-2', 'prob-ch5-5'],
    relatedIds: ['AE-PPT-P24-Q13', 'AE-FB-P29-Q11', 'AE-P07-Q12', 'AE-FB-P27-Q09'],
  },
  {
    code: '5-9',
    questionId: 'AE-TB-C05-Q16',
    chapterId: 'ch5',
    chapterLabel: '第 5 章 · 放大电路中的负反馈',
    archetype: '四级直接耦合电路按性能指标补画负反馈连线',
    methodSummary:
      '按指标锁定组态：增 $R_{\\mathrm{i}}$ 选串联、稳 $I_{\\mathrm{o}}$ 选电流反馈、降 $R_{\\mathrm{o}}$ 改善容性负载失真选电压反馈；逐级标瞬时极性确定接点，分立级间必要时串隔直电容保护 $Q$ 点。',
    examTip: '改善负载电容 $C$ 引起的幅频与相频失真本质是降低输出电阻 $R_{\\mathrm{of}}$，必须引入电压负反馈。',
    cardIds: ['kc-ch5-2', 'kc-ch5-5'],
    problemIds: ['prob-ch5-5'],
    relatedIds: ['AE-TB-C05-Q17', 'AE-TB-C05-Q18', 'AE-PPT-P24-Q13', 'AE-FB-P28-Q13', 'AE-FB-P29-Q10', 'AE-P07-Q03', 'AE-FB-P28-Q11'],
  },
  {
    code: '6-7',
    questionId: 'AE-TB-C06-Q14',
    chapterId: 'ch6',
    chapterLabel: '第 6 章 · 信号运算与比较器',
    archetype: '两运放高输入阻抗仪用差分比例电路表达式推导',
    methodSummary:
      '两输入端均直连同相端，利用第一级同相比例输出 $u_{\\mathrm{O1}} = (1 + R_2/R_1)u_{\\mathrm{I1}}$ 代入第二级求和减法方程，整理得 $u_{\\mathrm{O}} = (1 + R_1/R_2)(u_{\\mathrm{I2}} - u_{\\mathrm{I1}})$。',
    examTip: '第二级同时接有 $u_{\\mathrm{I2}}$ 与 $u_{\\mathrm{O1}}$，直接对第二级反相端列 KCL 节点电流方程比硬拆叠加更不易出符号错误。',
    cardIds: ['kc-ch6-1', 'kc-ch6-2'],
    problemIds: ['prob-ch6-1'],
    relatedIds: ['AE-TB-C06-Q13', 'AE-TB-C06-Q12', 'AE-P08-Q01', 'AE-P08-Q02', 'AE-P08-Q13'],
  },
  {
    code: '6-13',
    questionId: 'AE-TB-C06-Q20',
    chapterId: 'ch6',
    chapterLabel: '第 6 章 · 信号运算与比较器',
    archetype: '五运放综合电路虚短虚地辨析、模块识图与积分比较终值',
    methodSummary:
      '逐个判断运放反馈极性以区分线性区与非线性区，再区分反相端接地对应虚地、同相接入对应虚短；最后逐级代入算出积分终值并与限幅值比较。',
    examTip: '积分运算电路算出 $u_{\\mathrm{O4}}$ 数值后必须核对是否达到电源限幅 $\\pm 15\\,\\mathrm{V}$，超出限幅则按饱和值钳位。',
    cardIds: ['kc-ch6-1', 'kc-ch6-2', 'kc-ch6-3', 'kc-ch6-5'],
    problemIds: ['prob-ch6-1', 'prob-ch6-2'],
    relatedIds: ['AE-TB-C06-Q10', 'AE-TB-C06-Q12', 'AE-TB-C06-Q15', 'AE-TB-C06-Q16', 'AE-P02-Q05', 'AE-P01-Q07', 'AE-P08-Q05', 'AE-TB-C06-Q03'],
  },
  {
    code: '6-16',
    questionId: 'AE-TB-C06-Q23',
    chapterId: 'ch6',
    chapterLabel: '第 6 章 · 信号运算与比较器',
    archetype: '五类电压比较器传输特性全谱系求解',
    methodSummary:
      '统一按比较器三要素求解：稳压管或电源定高低电平 $U_{\\mathrm{OH}}/U_{\\mathrm{OL}}$，令 $u_+ = u_-$ 算单门限或双门限 $U_{T+}/U_{T-}$，代入极大正负输入定跃变方向。',
    examTip: '窗口比较器用两只单限比较器分别比对上下门限：二极管或门接法在窗口外输出高电平，带 $+V_{\\mathrm{CC}}$ 上拉的二极管与门接法在窗口内输出高电平，答题时须按二极管极性逐区间核对。',
    cardIds: ['kc-ch6-5'],
    problemIds: ['prob-ch6-3'],
    relatedIds: ['AE-TB-C06-Q22', 'AE-P02-Q07', 'AE-P08-Q03', 'AE-P08-Q04', 'AE-P08-Q14'],
  },
  {
    code: '7-4',
    questionId: 'AE-TB-C07-Q10',
    chapterId: 'ch7',
    chapterLabel: '第 7 章 · 波形发生与信号转换',
    archetype: '多级放大与文氏网络连线构成 RC 桥式正弦波振荡电路',
    methodSummary:
      '用瞬时极性判别复合放大器的同相输入端与反相输入端，再将 $RC$ 串并联选频网络接在输出端与同相端构成正反馈，将稳幅电阻接在输出端与反相端构成负反馈。',
    examTip: '文氏网络在 $f_0 = \\dfrac{1}{2\\pi RC}$ 处相移为 $0^\\circ$、反馈系数为 $1/3$，放大器必须接成同相放大且增益略大于 3。',
    cardIds: ['kc-ch7-1', 'kc-ch7-2', 'kc-ch5-2'],
    problemIds: ['prob-ch7-1'],
    relatedIds: ['AE-TB-C07-Q11', 'AE-P01-Q06', 'AE-P08-Q07', 'AE-TB-C07-Q03', 'AE-TB-C07-Q05'],
  },
  {
    code: '7-6',
    questionId: 'AE-TB-C07-Q12',
    chapterId: 'ch7',
    chapterLabel: '第 7 章 · 波形发生与信号转换',
    archetype: '可调频 RC 桥式振荡电路起振电位器下限与频率范围计算',
    methodSummary:
      '由起振幅值条件 $1 + \\dfrac{R_{\\mathrm{f}} + R\'_{\\mathrm{w}}}{R} > 3$ 解出 $R\'_{\\mathrm{w}}$ 下限值；将同轴双联可变电阻 $R_2$ 两端极值阻值代入 $f_0 = \\dfrac{1}{2\\pi R_{\\mathrm{eq}} C}$ 求出最小与最大频率。',
    examTip: '算频率范围时不要漏掉与双联电位器串联的固定限流电阻，最小阻值对应最高频率、最大阻值对应最低频率。',
    cardIds: ['kc-ch7-2'],
    problemIds: ['prob-ch7-1'],
    relatedIds: ['AE-TB-C07-Q11', 'AE-P01-Q06', 'AE-P08-Q08', 'AE-TB-C07-Q03'],
  },
  {
    code: '7-10',
    questionId: 'AE-TB-C07-Q16',
    chapterId: 'ch7',
    chapterLabel: '第 7 章 · 波形发生与信号转换',
    archetype: '反相积分器级联滞回比较器波形绘制与翻转时刻计算',
    methodSummary:
      '识别前级为反相积分器、后级为反相滞回比较器；由滞回比较器初始输出算出触发门限 $U_{T-}$，再用 $u_{\\mathrm{O1}}(t) = -\\dfrac{1}{RC}\\int_0^t u_{\\mathrm{I}}\\,\\mathrm{d}t$ 解出到达门限的跳变时刻 $t_1$。',
    examTip: '该电路为开环单次定时翻转，跳变后积分器继续单调斜坡积分直至运放负向饱和，不会自激周期振荡。',
    cardIds: ['kc-ch7-4', 'kc-ch6-3', 'kc-ch6-5'],
    problemIds: ['prob-ch6-2', 'prob-ch7-2'],
    relatedIds: ['AE-TB-C06-Q16', 'AE-TB-C07-Q15', 'AE-TB-C07-Q17', 'AE-PPT-P25-Q02', 'AE-P08-Q12', 'AE-P08-Q16'],
  },
  {
    code: '7-13',
    questionId: 'AE-TB-C07-Q19',
    chapterId: 'ch7',
    chapterLabel: '第 7 章 · 波形发生与信号转换',
    archetype: '方波三角波发生器级联比较器构成 PWM 占空比推导与故障分析',
    methodSummary:
      '求出方波–三角波发生器的三角波峰峰值 $\\pm U_m$，再将三角波与直流控制电压 $u_{\\mathrm{I}}$ 送入第三级比较器，利用线性斜坡相似三角形直接写出占空比 $D$ 与 $u_{\\mathrm{I}}$ 的线性关系。',
    examTip: '故障排查类子问需分别从积分电容断路或短路、比较器失反馈、稳压管故障或电阻开路给出三条独立且能使 $u_{\\mathrm{O2}}$ 恒定为 $+12\\,\\mathrm{V}$ 的路径。',
    cardIds: ['kc-ch7-4', 'kc-ch6-5'],
    problemIds: ['prob-ch7-2'],
    relatedIds: ['AE-TB-C07-Q15', 'AE-TB-C07-Q17', 'AE-TB-C07-Q18', 'AE-PPT-P25-Q02', 'AE-PPT-P25-Q07', 'AE-PPT-P25-Q09', 'AE-P08-Q16', 'AE-PPT-P25-Q03', 'AE-PPT-P25-Q04', 'AE-PPT-P25-Q05'],
  },
];

/**
 * Six chapter-aligned related question tracks organized strictly around the exam style of the 23 exercises.
 * Every single item explicitly declares which of the 23 exercises it pairs with and why.
 */
export const RELATED_STYLE_TRACKS: RelatedStyleTrack[] = [
  {
    id: 'track-ch2',
    chapterId: 'ch2',
    chapterNum: 2,
    title: '专题一 · BJT 工作区判别、共射 Q 点图解与两级耦合放大',
    targetCodes: ['2-6', '2-7', '2-8', '2-9', '2-10'],
    styleFocus: '围绕三区临界判别、共射静态反推、负电源与分压偏置微变计算、交直流负载线求 $U_{\\mathrm{om}}$ 及两级组合放大展开。',
    cardIds: ['kc-ch2-2', 'kc-ch2-4', 'kc-ch2-5', 'kc-ch2-6', 'kc-ch2-7'],
    problemIds: ['prob-ch2-1', 'prob-ch2-2', 'prob-ch2-3', 'prob-ch2-4'],
    items: [
      { questionId: 'AE-PPT-P21-Q41', kind: 'calc', targetCodes: ['2-6'], relationNote: '与 2-6 同为给定输入分档电位判别 BJT 截止与饱和状态，并计算临界基极电流。' },
      { questionId: 'AE-PPT-P21-Q23', kind: 'calc', targetCodes: ['2-6', '2-7'], relationNote: '固定偏置共射静态工作点定量测算，直接训练饱和与放大区判别。' },
      { questionId: 'AE-PPT-P21-Q24', kind: 'calc', targetCodes: ['2-6', '2-7'], relationNote: '仅改变集电极电阻 $R_c$ 引发工作点进入饱和区，对照 2-7 第 2 问校验临界范围。' },
      { questionId: 'AE-PPT-P21-Q28', kind: 'calc', targetCodes: ['2-7', '2-8'], relationNote: '标准阻容耦合固定偏置共射静、动态指标全流程计算，解法与 2-8 完全同源。' },
      { questionId: 'AE-PPT-P21-Q29', kind: 'calc', targetCodes: ['2-9'], relationNote: '直接对应 2-9 的失真类型判别、最大不失真输出电压 $U_{\\mathrm{om}}$ 计算与调阻方向。' },
      { questionId: 'AE-P01-Q17', kind: 'calc', targetCodes: ['2-7', '2-8'], relationNote: '期末真题 12 分分压偏置共射计算大题，涵盖 $Q$ 点、微变等效及撤去 $C_e$ 变式。' },
      { questionId: 'AE-P02-Q02', kind: 'calc', targetCodes: ['2-7', '2-8'], relationNote: 'A 卷 10 分分压偏置共射计算，训练带负载静态与小信号指标联立求解。' },
      { questionId: 'AE-TB-C02-Q21', kind: 'calc', targetCodes: ['2-10'], relationNote: '教材习题 2-11 两级放大画交流通路、辨认各级组态并计算级联指标，直对 2-10。' },
      { questionId: 'AE-TB-C02-Q22', kind: 'calc', targetCodes: ['2-10'], relationNote: '教材习题 2-12 多级直接耦合电路组态识别与总放大倍数、输入输出电阻推导。' },
      { questionId: 'AE-P01-Q01', kind: 'objective', targetCodes: ['2-6', '2-8'], relationNote: '由三电极直流电位反推 NPN/PNP 与硅锗管型，直考 2-6 与 2-8 前置技能。' },
      { questionId: 'AE-P04-Q01', kind: 'objective', targetCodes: ['2-6'], relationNote: 'BJT 放大区外部偏置结电压条件速判。' },
      { questionId: 'AE-P04-Q02', kind: 'objective', targetCodes: ['2-9'], relationNote: '静态工作点偏高导致饱和失真的波形特征速判。' },
      { questionId: 'AE-P04-Q03', kind: 'objective', targetCodes: ['2-9'], relationNote: 'NPN 共射正半周削顶截止失真与调小 $R_b$ 消除方向。' },
      { questionId: 'AE-P04-Q04', kind: 'objective', targetCodes: ['2-7', '2-8'], relationNote: '微变等效输入电阻 $r_{be}$ 代入公式快速估算。' },
      { questionId: 'AE-P04-Q05', kind: 'objective', targetCodes: ['2-7', '2-10'], relationNote: '撤去射极旁路电容 $C_e$ 后 $A_u$ 下降、$R_i$ 增大的定性结论。' },
      { questionId: 'AE-P04-Q06', kind: 'objective', targetCodes: ['2-10'], relationNote: '高内阻信号源配低阻负载选用共集射极输出器缓冲。' },
      { questionId: 'AE-P04-Q07', kind: 'objective', targetCodes: ['2-10'], relationNote: '共射、共集、共基三大组态输入电阻、相位与高频特性对比。' },
      { questionId: 'AE-P04-Q08', kind: 'objective', targetCodes: ['2-7', '2-8'], relationNote: '由空载增益与输出电阻速算带负载 $R_L$ 后的电压增益。' },
      { questionId: 'AE-P04-Q14', kind: 'objective', targetCodes: ['2-6'], relationNote: '基极电阻过小使 $\\beta I_B > V_{CC}/R_c$ 时进入饱和区的直接判定。' },
      { questionId: 'AE-P04-Q18', kind: 'objective', targetCodes: ['2-10'], relationNote: '阻容耦合多级放大电路各级静态工作点相互独立的结论判断。' },
      { questionId: 'AE-P04-Q19', kind: 'objective', targetCodes: ['2-9'], relationNote: '交流负载线与直流负载线斜率陡缓对比，直对 2-9 作图要点。' },
    ],
  },
  {
    id: 'track-ch3',
    chapterId: 'ch3',
    chapterNum: 3,
    title: '专题二 · 场效应管偏置 Q 点求解、共源与共漏源极跟随器',
    targetCodes: ['3-7', '3-10', '3-12'],
    styleFocus: '聚焦 JFET 与 MOSFET 转移特性图解法、分压偏置二次方程去伪根、$R_{g3}$ 高阻结构及共源/共漏小信号计算。',
    cardIds: ['kc-ch3-1', 'kc-ch3-2', 'kc-ch3-3'],
    problemIds: ['prob-ch3-1', 'prob-ch3-2'],
    items: [
      { questionId: 'AE-TB-C03-Q22', kind: 'calc', targetCodes: ['3-7'], relationNote: '教材习题 3-4 按输入电压分档从输出特性曲线判断 FET 工作区域。' },
      { questionId: 'AE-TB-C03-Q26', kind: 'calc', targetCodes: ['3-7'], relationNote: '教材习题 3-8 与 3-7 完全同风格：转移特性图解法求 $Q$ 点再算 $\\dot{A}_u, R_i, R_o$。' },
      { questionId: 'AE-TB-C03-Q29', kind: 'calc', targetCodes: ['3-7', '3-10'], relationNote: '教材习题 3-11 分压偏置 MOS 管静态与共源动态分析，覆盖 MOS 管变式。' },
      { questionId: 'AE-TB-C03-Q27', kind: 'calc', targetCodes: ['3-10', '3-12'], relationNote: '教材习题 3-9 高输入阻抗场效应管电路动态指标估算。' },
      { questionId: 'AE-PPT-P22-Q11', kind: 'calc', targetCodes: ['3-7', '3-10'], relationNote: '雨课堂基本共源放大电路小信号动态参数速算与共射对比。' },
      { questionId: 'AE-PPT-P22-Q12', kind: 'calc', targetCodes: ['3-12'], relationNote: '雨课堂基本共漏放大电路源极跟随器 $\\dot{A}_u, R_i, R_o$ 推导，直对 3-12。' },
      { questionId: 'AE-P02-Q03', kind: 'calc', targetCodes: ['3-10', '2-10'], relationNote: 'A 卷 18 分压轴题：FET 共源级联 BJT 共射两级放大电路综合计算。' },
      { questionId: 'AE-P05-Q03', kind: 'objective', targetCodes: ['3-7'], relationNote: '辨别增强型 MOS 管不可使用自给偏压电路的原因。' },
      { questionId: 'AE-P05-Q06', kind: 'objective', targetCodes: ['3-7', '3-10'], relationNote: '共源放大电路带载电压增益 $-g_m(R_d \\parallel R_L)$ 速算。' },
      { questionId: 'AE-P05-Q07', kind: 'objective', targetCodes: ['3-12'], relationNote: '共漏源极跟随器输出电阻 $R_s \\parallel (1/g_m)$ 数值速算。' },
      { questionId: 'AE-P05-Q08', kind: 'objective', targetCodes: ['3-10'], relationNote: 'N-JFET 恒流区 $u_{GS}$ 合法范围判断，直接对应 3-10 二次方程去伪根。' },
      { questionId: 'AE-P05-Q09', kind: 'objective', targetCodes: ['3-10'], relationNote: '分压式偏置串入大电阻 $R_{g3}$ 以维持高输入阻抗的作用。' },
      { questionId: 'AE-P05-Q10', kind: 'objective', targetCodes: ['3-10'], relationNote: 'N-JFET 平方律转移方程 $i_D = I_{DSS}(1 - u_{GS}/U_{GS(off)})^2$ 代入计算。' },
      { questionId: 'AE-P05-Q11', kind: 'objective', targetCodes: ['3-12'], relationNote: 'FET 共源/共漏与 BJT 共射/共集组态对应关系。' },
      { questionId: 'AE-P05-Q14', kind: 'objective', targetCodes: ['3-7', '3-10'], relationNote: '跨导 $g_m$ 与静态工作点 $I_{DQ}$ 的平方根依赖关系辨析。' },
      { questionId: 'AE-PPT-P22-Q08', kind: 'objective', targetCodes: ['3-7'], relationNote: '雨课堂测验：哪些类型 FET 可采用自给偏压电路设置 $Q$ 点。' },
      { questionId: 'AE-PPT-P22-Q10', kind: 'objective', targetCodes: ['3-10'], relationNote: '雨课堂测验：哪些类型 FET 可采用分压式偏置电路设置 $Q$ 点。' },
    ],
  },
  {
    id: 'track-ch4',
    chapterId: 'ch4',
    chapterNum: 4,
    title: '专题三 · 差分放大双入双出/单出计算、反推设计与 MOS 差分对',
    targetCodes: ['4-5', '4-7', '4-9'],
    styleFocus: '覆盖长尾电阻与恒流源差分对的差/共模半电路法、$K_{\\mathrm{CMR}}$ 分贝反推设计以及 FET 差分电路高阻指标。',
    cardIds: ['kc-ch4-2', 'kc-ch4-3', 'kc-ch4-4'],
    problemIds: ['prob-ch4-1', 'prob-ch4-2'],
    items: [
      { questionId: 'AE-TB-C04-Q10', kind: 'calc', targetCodes: ['4-5'], relationNote: '教材习题 4-3 含调零电位器长尾差分电路静态与动态参数计算。' },
      { questionId: 'AE-TB-C04-Q11', kind: 'calc', targetCodes: ['4-5', '4-7'], relationNote: '教材习题 4-4 标准长尾式差分电路静、动态全指标求解，与 4-5 同骨架。' },
      { questionId: 'AE-TB-C04-Q13', kind: 'calc', targetCodes: ['4-5', '4-7'], relationNote: '教材习题 4-6 含调零电阻 $R_P$ 的差分对 $Q$ 点与差/共模放大倍数计算。' },
      { questionId: 'AE-TB-C04-Q15', kind: 'calc', targetCodes: ['4-9'], relationNote: '教材习题 4-8 场效应管差分放大电路 $Q$ 点与差模增益计算，直对 4-9。' },
      { questionId: 'AE-TB-C04-Q18', kind: 'calc', targetCodes: ['4-5', '4-7'], relationNote: '教材习题 4-11 给定非对称双端输入电压分解差/共模并求总输出。' },
      { questionId: 'AE-P02-Q09', kind: 'calc', targetCodes: ['4-5', '4-7'], relationNote: 'A 卷 10 分双入单出长尾差分电路计算 $A_{ud}, A_{uc}, K_{\\mathrm{CMR}}$。' },
      { questionId: 'AE-PPT-P23-Q11', kind: 'calc', targetCodes: ['4-7'], relationNote: '雨课堂单入单出差分电路差/共模信号等效分解与输出计算。' },
      { questionId: 'AE-P06-Q01', kind: 'objective', targetCodes: ['4-5'], relationNote: '两输入信号快速分解为差模分量与共模分量。' },
      { questionId: 'AE-P06-Q02', kind: 'objective', targetCodes: ['4-9', '4-7'], relationNote: '恒流源替代长尾电阻 $R_e$ 极大提高 $K_{\\mathrm{CMR}}$ 且不抬高电源压降的原理。' },
      { questionId: 'AE-P06-Q03', kind: 'objective', targetCodes: ['4-5', '4-7'], relationNote: '双端输出改单端输出后 $|A_{ud}|$ 减半、$|A_{uc}|$ 剧增与 $R_o$ 减半规律。' },
      { questionId: 'AE-P06-Q04', kind: 'objective', targetCodes: ['4-5', '4-7'], relationNote: '共模半电路中公共射极电阻折算为 $2R_e$ 的核心规则。' },
      { questionId: 'AE-P06-Q05', kind: 'objective', targetCodes: ['4-5', '4-9'], relationNote: '差模半电路中射极公共点交流接地与负载折算为 $R_L/2$ 规则。' },
      { questionId: 'AE-P06-Q07', kind: 'objective', targetCodes: ['4-5', '4-9'], relationNote: '双入双出改为单入双出时差模增益与输入电阻保持不变的规律。' },
      { questionId: 'AE-P06-Q08', kind: 'objective', targetCodes: ['4-7'], relationNote: '共模抑制比 $K_{\\mathrm{CMR}} = 20\\lg|A_{ud}/A_{uc}|$ 分贝换算，直对 4-7。' },
      { questionId: 'AE-P06-Q13', kind: 'objective', targetCodes: ['4-5'], relationNote: '对称双端输入差模输入电阻 $R_{id} = 2(R_b + r_{be})$ 速判。' },
      { questionId: 'AE-PPT-P23-Q05', kind: 'objective', targetCodes: ['4-7'], relationNote: '雨课堂双入单出差分电路输出相位与负载接法判别。' },
      { questionId: 'AE-PPT-P23-Q06', kind: 'objective', targetCodes: ['4-5', '4-7'], relationNote: '雨课堂等负载下双端与单端输出差模增益幅值对比。' },
    ],
  },
  {
    id: 'track-ch5',
    chapterId: 'ch5',
    chapterNum: 5,
    title: '专题四 · 负反馈极性组态判别、深度估算与按需连线设计',
    targetCodes: ['5-4', '5-5', '5-7', '5-8', '5-9'],
    styleFocus: '期末 30 分核心板块：包含题 5-3/5-6 前置母题、5-10 续题、多级分立与差分+运放判别估算及按阻抗指标连线改错。',
    cardIds: ['kc-ch5-2', 'kc-ch5-3', 'kc-ch5-4', 'kc-ch5-5'],
    problemIds: ['prob-ch5-1', 'prob-ch5-2', 'prob-ch5-4', 'prob-ch5-5'],
    items: [
      { questionId: 'AE-TB-C05-Q10', kind: 'calc', targetCodes: ['5-4', '5-5'], relationNote: '教材习题 5-3，正是习题 5-4 所用全部电路图的反馈极性与交直流前置判别。' },
      { questionId: 'AE-TB-C05-Q13', kind: 'calc', targetCodes: ['5-7', '5-5'], relationNote: '教材习题 5-6，正是习题 5-7 所用四大组态电路图的前置组态判别。' },
      { questionId: 'AE-TB-C05-Q17', kind: 'calc', targetCodes: ['5-9'], relationNote: '教材习题 5-10，直接沿用题 5-9 电路按增 $R_i$ 降 $R_o$ 要求连线并反求 $R_f$。' },
      { questionId: 'AE-TB-C05-Q18', kind: 'calc', targetCodes: ['5-5', '5-9'], relationNote: '教材习题 5-11 对比两电路组态对 $R_i, R_o$、信号源与负载稳定性的实际影响。' },
      { questionId: 'AE-PPT-P24-Q09', kind: 'calc', targetCodes: ['5-7'], relationNote: '雨课堂三级分立与运放双电路电流串联深度负反馈增益估算。' },
      { questionId: 'AE-PPT-P24-Q13', kind: 'calc', targetCodes: ['5-8', '5-9'], relationNote: '雨课堂差分输入配 PNP 共射端号连线引入四种负反馈，与 5-8、5-9 高度契合。' },
      { questionId: 'AE-FB-P28-Q12', kind: 'calc', targetCodes: ['5-7'], relationNote: '运放配三极管电流串联深度负反馈进阶大题，含反馈支路射极分流项。' },
      { questionId: 'AE-FB-P28-Q13', kind: 'calc', targetCodes: ['5-9'], relationNote: '两级共射反馈支路极性与隔直电容工程改错，巩固 5-9 连线规范。' },
      { questionId: 'AE-FB-P28-Q14', kind: 'calc', targetCodes: ['5-4', '5-7'], relationNote: '两级理想运放悬浮负载电流并联深度负反馈增益估算。' },
      { questionId: 'AE-FB-P29-Q10', kind: 'calc', targetCodes: ['5-9'], relationNote: '30 分模拟卷节点补画题：在两级共射中分别补画电压串联与电流并联支路。' },
      { questionId: 'AE-FB-P29-Q11', kind: 'calc', targetCodes: ['5-8'], relationNote: '30 分模拟卷压轴大题：差分输入级配 PNP 共射判极性、定组态并算深度增益。' },
      { questionId: 'AE-P07-Q03', kind: 'objective', targetCodes: ['5-9'], relationNote: '按增输入电阻、稳输出电压需求选定电压串联负反馈。' },
      { questionId: 'AE-P07-Q05', kind: 'objective', targetCodes: ['5-5'], relationNote: '令输出电压为零的输出短路法判别电压与电流反馈。' },
      { questionId: 'AE-P07-Q12', kind: 'objective', targetCodes: ['5-8', '5-5'], relationNote: '两级共射末级集电极接回首级发射极的交流电压串联负反馈速判。' },
      { questionId: 'AE-P07-Q15', kind: 'objective', targetCodes: ['5-4', '5-7'], relationNote: '深度负反馈净输入量近似为零与虚短/虚断对应关系。' },
      { questionId: 'AE-FB-P27-Q01', kind: 'objective', targetCodes: ['5-5', '5-7'], relationNote: '看图判别两级共射交流电压串联负反馈母题。' },
      { questionId: 'AE-FB-P27-Q02', kind: 'objective', targetCodes: ['5-5', '5-4'], relationNote: '看图判别双运放级联反馈组态。' },
      { questionId: 'AE-FB-P27-Q03', kind: 'objective', targetCodes: ['5-5', '5-7'], relationNote: '看图判别运放配三极管射极取样电流串联负反馈。' },
      { questionId: 'AE-FB-P27-Q05', kind: 'objective', targetCodes: ['5-5', '5-8'], relationNote: '高频失分陷阱：三级共射输出接回首级发射极构成正反馈。' },
      { questionId: 'AE-FB-P27-Q09', kind: 'objective', targetCodes: ['5-5', '5-8'], relationNote: '高频失分陷阱：双反相运放反馈回首级同相端构成负反馈。' },
      { questionId: 'AE-FB-P28-Q01', kind: 'objective', targetCodes: ['5-4', '5-7'], relationNote: '深度电压串联负反馈数值速算。' },
      { questionId: 'AE-FB-P28-Q05', kind: 'objective', targetCodes: ['5-4', '5-7'], relationNote: '含 T 型反馈网络的理想运放深度增益速算。' },
      { questionId: 'AE-FB-P28-Q11', kind: 'objective', targetCodes: ['5-9'], relationNote: '按交直流电流串联指标在图中四节点中选择正确连线端。' },
    ],
  },
  {
    id: 'track-ch6',
    chapterId: 'ch6',
    chapterNum: 6,
    title: '专题五 · 理想运放组合运算、多级级联与电压比较器传输特性',
    targetCodes: ['6-7', '6-13', '6-16'],
    styleFocus: '涵盖仪用差分放大推导、多运放线性比例加减积分组合电路以及单限、滞回、窗口比较器传输特性绘图。',
    cardIds: ['kc-ch6-1', 'kc-ch6-2', 'kc-ch6-3', 'kc-ch6-5'],
    problemIds: ['prob-ch6-1', 'prob-ch6-2', 'prob-ch6-3'],
    items: [
      { questionId: 'AE-TB-C06-Q10', kind: 'calc', targetCodes: ['6-13'], relationNote: '教材习题 6-3 四类基础比例加减运放电路逐级输出求解。' },
      { questionId: 'AE-TB-C06-Q12', kind: 'calc', targetCodes: ['6-7', '6-13'], relationNote: '教材习题 6-5 多级理想运放组合运算电路关系式推导。' },
      { questionId: 'AE-TB-C06-Q13', kind: 'calc', targetCodes: ['6-7'], relationNote: '教材习题 6-6 单运放差动减法器推导，与 6-7 两运放高阻仪用电路成对对照。' },
      { questionId: 'AE-TB-C06-Q15', kind: 'calc', targetCodes: ['6-13'], relationNote: '教材习题 6-8 四类含电容积分微分组合运算电路表达式求解。' },
      { questionId: 'AE-TB-C06-Q16', kind: 'calc', targetCodes: ['6-13', '7-10'], relationNote: '教材习题 6-9 反相积分电路阶跃与方波输入绘制输出波形。' },
      { questionId: 'AE-TB-C06-Q22', kind: 'calc', targetCodes: ['6-16'], relationNote: '教材习题 6-15 由三类比较器传输特性曲线反画输出响应波形，与 6-16 互为逆过程。' },
      { questionId: 'AE-P02-Q05', kind: 'calc', targetCodes: ['6-13'], relationNote: 'A 卷 10 分线性加减比例电路与反相积分瞬态终值综合计算。' },
      { questionId: 'AE-P02-Q07', kind: 'calc', targetCodes: ['6-16'], relationNote: 'A 卷 10 分滞回比较器门限电压、传输特性绘制与正弦输入响应波形。' },
      { questionId: 'AE-P01-Q07', kind: 'objective', targetCodes: ['6-13'], relationNote: '输入方波输出线性三角波锁定积分运算电路。' },
      { questionId: 'AE-P08-Q01', kind: 'objective', targetCodes: ['6-7', '6-13'], relationNote: '反相比例电路闭环增益与输入电阻速算。' },
      { questionId: 'AE-P08-Q02', kind: 'objective', targetCodes: ['6-7', '6-13'], relationNote: '同相比例电路增益与平衡电阻阻值匹配计算。' },
      { questionId: 'AE-P08-Q03', kind: 'objective', targetCodes: ['6-16', '6-13'], relationNote: '电压比较器开环或正反馈工作在非线性饱和区的判别。' },
      { questionId: 'AE-P08-Q04', kind: 'objective', targetCodes: ['6-16'], relationNote: '滞回比较器引入正反馈提高抗干扰能力与加快翻转速度。' },
      { questionId: 'AE-P08-Q05', kind: 'objective', targetCodes: ['6-13', '7-10'], relationNote: '反相积分电路阶跃输入在指定时刻输出电压数值速算。' },
      { questionId: 'AE-P08-Q13', kind: 'objective', targetCodes: ['6-13', '6-7'], relationNote: '电压跟随器深度电压串联负反馈特性辨析。' },
      { questionId: 'AE-P08-Q14', kind: 'objective', targetCodes: ['6-16', '6-13'], relationNote: '非线性区虚断成立而虚短失效的核心易错辨析。' },
      { questionId: 'AE-TB-C06-Q03', kind: 'objective', targetCodes: ['6-13'], relationNote: '方波变换三角波对应积分电路的功能选型。' },
    ],
  },
  {
    id: 'track-ch7',
    chapterId: 'ch7',
    chapterNum: 7,
    title: '专题六 · RC 桥式振荡连线调频与积分/滞回/PWM 非正弦波',
    targetCodes: ['7-4', '7-6', '7-10', '7-13'],
    styleFocus: '集中训练文氏电桥连线起振与调频计算、方波与三角波周期波形推导、PWM 占空比公式以及元件开短路故障分析。',
    cardIds: ['kc-ch7-1', 'kc-ch7-2', 'kc-ch7-4'],
    problemIds: ['prob-ch7-1', 'prob-ch7-2'],
    items: [
      { questionId: 'AE-TB-C07-Q11', kind: 'calc', targetCodes: ['7-4', '7-6'], relationNote: '教材习题 7-5 文氏电桥热敏电阻正负温度系数稳幅判别与 $f_0$ 计算。' },
      { questionId: 'AE-TB-C07-Q15', kind: 'calc', targetCodes: ['7-10', '7-13'], relationNote: '教材习题 7-9 滞回比较器加 $RC$ 充放电方波发生器绘制 $u_O$ 与 $u_C$ 波形。' },
      { questionId: 'AE-TB-C07-Q17', kind: 'calc', targetCodes: ['7-10', '7-13'], relationNote: '教材习题 7-11 方波发生电路三处典型连线错误查错改正，对照 7-13 故障排查。' },
      { questionId: 'AE-TB-C07-Q18', kind: 'calc', targetCodes: ['7-13'], relationNote: '教材习题 7-12 占空比可调矩形波电路参数变动对周期与占空比的影响分析。' },
      { questionId: 'AE-PPT-P25-Q02', kind: 'calc', targetCodes: ['7-10', '7-13'], relationNote: '雨课堂对称矩形波发生电路三要素法推导振荡周期 $T$ 与电容电压范围。' },
      { questionId: 'AE-PPT-P25-Q07', kind: 'calc', targetCodes: ['7-13'], relationNote: '雨课堂三角波发生电路同相滞回门限、幅值与周期定量推导及调试顺序。' },
      { questionId: 'AE-PPT-P25-Q09', kind: 'calc', targetCodes: ['7-13'], relationNote: '雨课堂非正弦波发生电路综合计算：由峰峰值反求稳压值、分压电阻与频率。' },
      { questionId: 'AE-P01-Q06', kind: 'objective', targetCodes: ['7-4', '7-6'], relationNote: '文氏电桥正弦波振荡电路由选频网络与同相比例放大器构成。' },
      { questionId: 'AE-P08-Q07', kind: 'objective', targetCodes: ['7-4', '7-6'], relationNote: '正弦波振荡电路起振条件与平衡条件的幅值相位公式。' },
      { questionId: 'AE-P08-Q08', kind: 'objective', targetCodes: ['7-6'], relationNote: '文氏电桥 $f_0 = 1/(2\\pi RC)$ 与起振电阻比 $R_f > 2R_1$ 速算。' },
      { questionId: 'AE-P08-Q12', kind: 'objective', targetCodes: ['7-10', '7-13'], relationNote: '对称矩形波发生器周期公式 $T = 2RC\\ln(1 + 2R_1/R_2)$ 数值计算。' },
      { questionId: 'AE-P08-Q16', kind: 'objective', targetCodes: ['7-13', '7-10'], relationNote: '滞回比较器与反相积分器首尾闭环级联产生方波与三角波。' },
      { questionId: 'AE-TB-C07-Q03', kind: 'objective', targetCodes: ['7-4', '7-6'], relationNote: '谐振频率处 $RC$ 串并联选频网络呈纯阻性且相移为零。' },
      { questionId: 'AE-TB-C07-Q05', kind: 'objective', targetCodes: ['7-4'], relationNote: '单管共集放大电压增益小于 1，即使同相也无法满足起振幅值条件。' },
      { questionId: 'AE-PPT-P25-Q03', kind: 'objective', targetCodes: ['7-13'], relationNote: '雨课堂测验：增大矩形波占空比的充放电回路改法。' },
      { questionId: 'AE-PPT-P25-Q04', kind: 'objective', targetCodes: ['7-13'], relationNote: '雨课堂测验：扩大占空比调节范围时固定串联电阻的取值方向。' },
      { questionId: 'AE-PPT-P25-Q05', kind: 'objective', targetCodes: ['7-13'], relationNote: '雨课堂测验：由给定不对称波形反推电位器滑动端位置。' },
    ],
  },
];

export const EXAM_STYLE_PATTERNS: ExamStylePattern[] = [
  {
    id: 'pat-classify-derive',
    tag: '命题规律 01',
    title: '识图定型后再逐级列式',
    targetCodes: ['2-10', '5-5', '6-13', '7-10'],
    description:
      '这类题要求在开头判别耦合方式、基本放大组态、反馈类型或运放功能模块，再基于判别结论画出交流等效电路或写出各级电压关系式，前面定型一旦出错，后面全盘皆错。',
    actionChecklist: [
      '分清交直流通路，把所有耦合电容与旁路电容在交流通路中短接、直流电源交流接地。',
      '遇到多级电路逐级写明电极进出位置，确定共射、共集、共源、共漏或反相/同相比例与积分比较功能。',
      '前级计算输出负载时务必并联后级输入电阻，运放级联在确认工作在线性区后再写公式。',
    ],
  },
  {
    id: 'pat-reverse-design',
    tag: '命题规律 02',
    title: '已知性能指标反推电阻电源与临界范围',
    targetCodes: ['2-6', '2-7', '4-7', '7-6'],
    description:
      '题目不是单纯正向代公式求增益，而是给出静态压降 $U_{\\mathrm{CEQ}}$、增益下限、$K_{\\mathrm{CMR}}$ 分贝值、最大不失真幅值 $U_{\\mathrm{OM}}$ 或起振要求，倒推 $R_{\\mathrm{b}}, R_{\\mathrm{c}}, R_{\\mathrm{e}}, V_{\\mathrm{CC}}, R\'_{\\mathrm{w}}$ 及调节范围。',
    actionChecklist: [
      '把已知目标值直接写成不等式或等式，逐步解出电阻取值范围并检查物理单位量级。',
      '分贝值第一时间还原成幅值比，例如 $60\\,\\mathrm{dB}$ 对应 $10^3$ 倍。',
      '反推完电阻或电源后回头验证晶体管是否仍在放大区，确保静态管压降留足双向摆幅。',
    ],
  },
  {
    id: 'pat-graphical-waveform',
    tag: '命题规律 03',
    title: '负载线作图、比较器传输特性与时域波形绘制',
    targetCodes: ['2-9', '3-7', '6-16', '7-10', '7-13'],
    description:
      '23 题中有 5 题直接考查画图能力：BJT 交直流负载线、JFET 转移特性偏置线、五类比较器电压传输特性以及积分器/滞回/PWM 时域波形，既考坐标标注又考跳变方向。',
    actionChecklist: [
      '负载线图务必标清直流截距 $(V_{\\mathrm{CC}}, 0)$、$Q$ 点坐标以及更陡的交流负载线。',
      '比较器特性图确定纵轴稳压限幅电平，再标横轴门限电压 $U_{T+}, U_{T-}$ 并画出跃变箭头。',
      '多级时域波形上下对齐时间轴，在翻转时刻 $t_1$ 与周期 $T$ 处标注对应电压数值。',
    ],
  },
  {
    id: 'pat-deep-feedback-wiring',
    tag: '命题规律 04',
    title: '深度负反馈多电路估算与按需连线',
    targetCodes: ['5-4', '5-5', '5-7', '5-8', '5-9'],
    description:
      '第 5 章独占 5 道重点大题，完整覆盖单运放、双运放、差分+运放与四级分立电路的极性判别、四种组态深度估算、开关选型以及按阻抗/稳定性指标补画反馈支路。',
    actionChecklist: [
      '判极性坚持瞬时极性法逐级标号，判取样令 $u_{\\mathrm{o}} = 0$，判比较看输入端同点并或异端串。',
      '深度负反馈估算紧抓串联 $u_{\\mathrm{i}} \\approx u_{\\mathrm{f}}$ 与并联 $i_{\\mathrm{i}} \\approx i_{\\mathrm{f}}$，电流反馈结果必含 $R_{\\mathrm{L}}$。',
      '按需连线题由目标确定串并和压流，再选使净输入减小的节点，分立电路按需串入隔直电容。',
    ],
  },
  {
    id: 'pat-device-variants',
    tag: '命题规律 05',
    title: '器件变式与解析方程去伪根',
    targetCodes: ['2-8', '3-10', '3-12', '4-9'],
    description:
      '老师刻意保留了 PNP 负电源锗管、分压式 JFET 二次方程求根、增强型 MOS 源极跟随器以及恒流源 MOSFET 差分对，专门检验是否真正掌握通用等效规律，不是死记 NPN 共射模板。',
    actionChecklist: [
      '锗管取 $|U_{\\mathrm{BEQ}}| = 0.2\\,\\mathrm{V}$，PNP 管直流电压保持负号，微变交流模型与 NPN 同式。',
      'JFET 平方律联立分压方程必出两个根，只保留夹在 $U_{\\mathrm{GS(off)}}$ 与 $0$ 之间的物理根。',
      'MOSFET 差分对与源极跟随器牢记栅极输入电流为零，直接套用跨导 $g_{\\mathrm{m}}$ 模型。',
    ],
  },
  {
    id: 'pat-multi-opamp-pwm',
    tag: '命题规律 06',
    title: '多运放级联综合运算与占空比故障排查',
    targetCodes: ['6-7', '6-13', '7-10', '7-13'],
    description:
      '压轴综合大题常将 2 至 5 只运放串联，融合线性比例、减法、积分、滞回比较器与三角波 PWM 调制，并附带一问元件开路或短路故障分析。',
    actionChecklist: [
      '切分功能模块，确认每一级的输入输出变量符号与传递表达式，再逐级代换。',
      '积分与三角波 PWM 题算出斜率或幅值，再用相似三角形直接写出占空比随控制电压的变化式。',
      '故障分析从输出恒为正饱和倒推：切断负反馈、积分电容短路、比较器失触发或输入支路断路。',
    ],
  },
];

export const TEACHER_CORE_QUESTION_IDS: string[] = TEACHER_CORE_ITEMS.map((it) => it.questionId);

export const TEACHER_RELATED_CALC_IDS: string[] = RELATED_STYLE_TRACKS.flatMap((t) =>
  t.items.filter((i) => i.kind === 'calc').map((i) => i.questionId),
);

export const TEACHER_RELATED_OBJ_IDS: string[] = RELATED_STYLE_TRACKS.flatMap((t) =>
  t.items.filter((i) => i.kind === 'objective').map((i) => i.questionId),
);

export const TEACHER_CORE_ID_SET = new Set<string>(TEACHER_CORE_QUESTION_IDS);
export const TEACHER_RELATED_ID_SET = new Set<string>([
  ...TEACHER_RELATED_CALC_IDS,
  ...TEACHER_RELATED_OBJ_IDS,
]);

export const TEACHER_CORE_BY_QID = new Map<string, TeacherCoreItem>(
  TEACHER_CORE_ITEMS.map((item) => [item.questionId, item]),
);

export const TEACHER_CORE_BY_CODE = new Map<string, TeacherCoreItem>(
  TEACHER_CORE_ITEMS.map((item) => [item.code, item]),
);

export interface RelatedExamLookup extends RelatedExamItem {
  chapterId: 'ch2' | 'ch3' | 'ch4' | 'ch5' | 'ch6' | 'ch7';
  chapterNum: number;
}

export const TEACHER_RELATED_BY_QID = new Map<string, RelatedExamLookup>(
  RELATED_STYLE_TRACKS.flatMap((track) =>
    track.items.map((item) => [
      item.questionId,
      { ...item, chapterId: track.chapterId, chapterNum: track.chapterNum },
    ]),
  ),
);
