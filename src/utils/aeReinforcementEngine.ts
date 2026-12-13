import type { MockQuestion } from '../types';

export interface KnowledgeCategoryNode {
  id: string;
  chapterId: 'ch1' | 'ch2' | 'ch3' | 'ch4' | 'ch5' | 'ch6' | 'ch7' | 'ch8' | 'ch9';
  label: string;
  patterns: RegExp[];
  coreKeywords: string[];
  sectionHints: string[];
}

/**
 * ============================================================================
 * 模拟电子技术四维分类核心（26 个第 1–9 章精细知识点节点）
 * 用于：
 *   1. 给每道刷题题目打上可解释的模电知识点标签；
 *   2. 结合「知识点分类 + 教材逐字溯源(corpusId/section) + PPT页码溯源 + 关键词语义」
 *      定位全库同考点/同溯源关联题；
 *   3. 错题或主观不会触发时，将 3 遍原题重练与高相关变式题按防连续三重复调度交错追加至答题卡末尾。
 * ============================================================================
 */
export const AE_TAXONOMY_CORE: readonly KnowledgeCategoryNode[] = [
  // ---------------- 第 1 章 半导体二极管（3 类） ----------------
  {
    id: 'ch1-semi-pn',
    chapterId: 'ch1',
    label: '本征/杂质半导体与 PN 结特性',
    patterns: [/(本征半导体|本征激发|自由电子|空穴|N\s*型|P\s*型|多数载流子|少数载流子|PN\s*结|单向导电|耗尽层|空间电荷区|势垒电容|扩散电容|扩散运动|漂移运动)/i],
    coreKeywords: ['本征激发', 'PN结', '单向导电', '势垒电容', '扩散电容', '多子', '少子'],
    sectionHints: ['1.1'],
  },
  {
    id: 'ch1-diode-model',
    chapterId: 'ch1',
    label: '二极管伏安特性、等效模型与限幅钳位',
    patterns: [/(二极管.*特性|死区电压|开启电压|0\.7\s*V|0\.2\s*V|恒压降模型|理想模型|折线模型|微变等效|动态电阻|r_d|U_T|26\s*mV|反向饱和电流|I_S|温漂|限幅|钳位|优先导通|假设.*检验)/i],
    coreKeywords: ['恒压降', '动态电阻', '微变等效', '限幅', '钳位', '反向饱和电流', '死区电压'],
    sectionHints: ['1.2'],
  },
  {
    id: 'ch1-zener-special',
    chapterId: 'ch1',
    label: '稳压管反向击穿稳压与特殊二极管',
    patterns: [/(稳压管|稳压二极管|齐纳|反向击穿|雪崩击穿|U_Z|I_Z|限流电阻|发光二极管|LED|光电二极管|变容二极管)/i],
    coreKeywords: ['稳压管', '反向击穿', '齐纳', '限流电阻', '发光二极管', '光电二极管'],
    sectionHints: ['1.3'],
  },

  // ---------------- 第 2 章 BJT 与基本放大电路（4 类） ----------------
  {
    id: 'ch2-bjt-regions',
    chapterId: 'ch2',
    label: 'BJT 电流分配、三区判别与管型识别',
    patterns: [/(发射结正偏|集电结反偏|放大区|饱和区|截止区|穿透电流|I_\{?CEO\}?|I_\{?CBO\}?|NPN|PNP|电流放大系数|共射.*电流|基极.*发射极.*集电极|三极.*电位|管型)/i],
    coreKeywords: ['放大区', '饱和区', '截止区', '发射结', '集电结', 'NPN', 'PNP'],
    sectionHints: ['2.1'],
  },
  {
    id: 'ch2-qpoint-distort',
    chapterId: 'ch2',
    label: '静态工作点 Q、分压稳 Q 与饱和/截止失真',
    patterns: [/(静态工作点|Q\s*点|直流通路|直流负载线|交流负载线|饱和失真|截止失真|削底|削顶|分压.*偏置|射极偏置|U_\{?BQ\}?|U_\{?CEQ\}?|I_\{?CQ\}?|I_\{?BQ\}?|温度稳定)/i],
    coreKeywords: ['静态工作点', '饱和失真', '截止失真', '分压偏置', '直流负载线', '交流负载线'],
    sectionHints: ['2.2', '2.3.1', '2.3.2', '2.4'],
  },
  {
    id: 'ch2-small-signal',
    chapterId: 'ch2',
    label: 'h 参数微变等效、r_be 与撤去 C_e 分析',
    patterns: [/(微变等效|h\s*参数|r_\{?be\}?|r_\{?bb'\}?|A_\{?us\}?|源电压放大倍数|输入电阻\s*R_i|输出电阻\s*R_o|旁路电容\s*C_e|撤去\s*C_e|去掉\s*C_e|无旁路|串联电阻法|空载.*带载)/i],
    coreKeywords: ['微变等效', 'r_be', '输入电阻', '输出电阻', '旁路电容', 'h参数'],
    sectionHints: ['2.3.3', '2.3.4'],
  },
  {
    id: 'ch2-configs-freq',
    chapterId: 'ch2',
    label: '共射/共集/共基组态、多级耦合与频率响应',
    patterns: [/(共集|射极输出器|射极跟随器|共基|三种.*组态|阻容耦合|直接耦合|变压器耦合|多级放大|级联|通频带|上限.*频率|下限.*频率|f_H|f_L|波特图|20\s*dB|密勒|增益带宽积)/i],
    coreKeywords: ['共集', '射极输出器', '共基', '阻容耦合', '直接耦合', '通频带', '波特图'],
    sectionHints: ['2.5', '2.6', '2.7'],
  },

  // ---------------- 第 3 章 场效应管（3 类） ----------------
  {
    id: 'ch3-fet-types',
    chapterId: 'ch3',
    label: 'JFET/MOSFET 器件结构与转移特性曲线',
    patterns: [/(场效应管|JFET|MOSFET|MOS\s*管|结型|绝缘栅|增强型|耗尽型|N\s*沟道|P\s*沟道|夹断电压|开启电压|U_\{?GS\(off\)\}?|U_\{?GS\(th\)\}?|转移特性|电压控制)/i],
    coreKeywords: ['JFET', 'MOSFET', '增强型', '耗尽型', '夹断电压', '开启电压', '转移特性'],
    sectionHints: ['3.1', '3.2'],
  },
  {
    id: 'ch3-fet-bias',
    chapterId: 'ch3',
    label: '场效应管自给/分压偏置与恒流区检验',
    patterns: [/(自给偏压|分压.*偏置.*场效应|恒流区|预夹断|可变电阻区|I_\{?DSS\}?|I_\{?DQ\}?|U_\{?DSQ\}?|U_\{?GSQ\}?)/i],
    coreKeywords: ['自给偏压', '恒流区', '预夹断', 'I_DSS', 'U_GSQ'],
    sectionHints: ['3.3'],
  },
  {
    id: 'ch3-fet-amp',
    chapterId: 'ch3',
    label: '共源/共漏微变放大与 FET+BJT 组合电路',
    patterns: [/(共源|共漏|源极跟随器|跨导|g_m|r_\{?ds\}?|R_\{?g3\}?|场效应管.*微变|FET.*BJT|复合级联)/i],
    coreKeywords: ['共源', '共漏', '源极跟随器', '跨导', 'g_m'],
    sectionHints: ['3.3', '3.4'],
  },

  // ---------------- 第 4 章 差分放大与集成运放（3 类） ----------------
  {
    id: 'ch4-opamp-arch',
    chapterId: 'ch4',
    label: '集成运放四级架构、电流源与有源负载',
    patterns: [/(集成运放.*组成|输入级.*中间级.*输出级|镜像电流源|微电流源|比例电流源|有源负载|互补输出级|理想运放.*条件|A_\{?od\}?|开环差模)/i],
    coreKeywords: ['镜像电流源', '微电流源', '有源负载', '集成运放', '偏置电路'],
    sectionHints: ['4.1', '4.3', '4.4'],
  },
  {
    id: 'ch4-diff-drift',
    chapterId: 'ch4',
    label: '零点漂移抑制与差模/共模信号分解',
    patterns: [/(零点漂移|零漂|温漂.*直接耦合|长尾式|恒流源式差分|差模信号|共模信号|u_\{?id\}?|u_\{?ic\}?|2R_e|对称抵消)/i],
    coreKeywords: ['零点漂移', '长尾式', '差模信号', '共模信号', '2R_e'],
    sectionHints: ['4.2'],
  },
  {
    id: 'ch4-diff-modes',
    chapterId: 'ch4',
    label: '差分放大四种接法与共模抑制比 K_CMR',
    patterns: [/(双入双出|双入单出|单入双出|单入单出|A_\{?ud\}?|A_\{?uc\}?|共模抑制比|K_\{?\\?(?:text|mathrm)?\{?CMR\}?\}?|CMRR|半电路)/i],
    coreKeywords: ['双入双出', '双入单出', '单入单出', '共模抑制比', 'K_CMR', '半电路'],
    sectionHints: ['4.2'],
  },

  // ---------------- 第 5 章 负反馈（4 类 · 30 分核心！） ----------------
  {
    id: 'ch5-fb-polarity',
    chapterId: 'ch5',
    label: '反馈直/交流属性、正/负反馈与瞬时极性法',
    patterns: [/(瞬时极性|正反馈|负反馈.*判别|直流反馈|交流反馈|交、直流|只直不交|旁路电容.*反馈|本级反馈|级间反馈|净输入)/i],
    coreKeywords: ['瞬时极性', '正反馈', '直流反馈', '交流反馈', '级间反馈', '旁路电容'],
    sectionHints: ['5.1', '5.2'],
  },
  {
    id: 'ch5-fb-topo',
    chapterId: 'ch5',
    label: '电压/电流与串/并联四大组态判别及补画改错',
    patterns: [/(电压串联|电压并联|电流串联|电流并联|输出短路法|令.*u_o\s*=\s*0|同点.*并联|异端.*串联|VCVS|CCVS|VCCS|CCCS|补画.*反馈|改错.*反馈|按需.*引入)/i],
    coreKeywords: ['电压串联', '电压并联', '电流串联', '电流并联', '输出短路法', '补画', '受控源'],
    sectionHints: ['5.2', '5.4'],
  },
  {
    id: 'ch5-fb-deep',
    chapterId: 'ch5',
    label: '深度负反馈虚短虚断估算与 T 型/分流网络',
    patterns: [/(深度负反馈|1\s*\+\s*AF|A_\{?uf\}?|A_\{?usf\}?|R_\{?uf\}?|G_\{?uf\}?|A_\{?if\}?|F_\{?uu\}?|F_\{?iu\}?|F_\{?ui\}?|F_\{?ii\}?|T\s*型.*反馈|分流支路|虚短.*虚断.*反馈)/i],
    coreKeywords: ['深度负反馈', '1+AF', 'A_uf', 'F_uu', 'T型反馈', '估算'],
    sectionHints: ['5.3'],
  },
  {
    id: 'ch5-fb-perf-osc',
    chapterId: 'ch5',
    label: '负反馈对性能/阻抗/带宽影响与自激相位补偿',
    patterns: [/(R_\{?if\}?|R_\{?of\}?|f_\{?Hf\}?|f_\{?Lf\}?|稳定.*增益|环内.*失真|环内.*噪声|环外.*噪声|信号源内阻.*匹配|自激振荡.*负反馈|相位裕度|幅值裕度|滞后补偿|密勒补偿|45\^\\circ|-10\s*dB)/i],
    coreKeywords: ['R_if', 'R_of', '通频带', '环内噪声', '自激', '相位裕度', '补偿'],
    sectionHints: ['5.4', '5.5'],
  },

  // ---------------- 第 6 章 运放线性与非线性应用（3 类） ----------------
  {
    id: 'ch6-opamp-linear',
    chapterId: 'ch6',
    label: '运放比例/加减/积分/微分线性运算电路',
    patterns: [/(反相比例|同相比例|电压跟随器|反相求和|同相求和|加减运算|减法电路|差分比例|积分运算|微分运算|虚地|平衡电阻)/i],
    coreKeywords: ['反相比例', '同相比例', '积分', '微分', '加减运算', '虚地', '平衡电阻'],
    sectionHints: ['6.1', '6.2'],
  },
  {
    id: 'ch6-active-filter',
    chapterId: 'ch6',
    label: '有源滤波电路选型与二阶 VCVS 稳定条件',
    patterns: [/(有源滤波|低通滤波|高通滤波|带通滤波|带阻滤波|50\s*Hz|工频干扰|二阶.*滤波|通带截止频率|A_\{?uf\}?\s*<\s*3|品质因数)/i],
    coreKeywords: ['有源滤波', '低通', '高通', '带通', '带阻', '50Hz'],
    sectionHints: ['6.3'],
  },
  {
    id: 'ch6-comparator',
    chapterId: 'ch6',
    label: '单限与滞回电压比较器阈值与传输特性',
    patterns: [/(比较器|单限|滞回|迟滞|窗口比较|过零比较|阈值电压|门限电压|回差|\\Delta\s*U_T|U_\{?T\+\}?|U_\{?T-\}?|传输特性|双向稳压管)/i],
    coreKeywords: ['比较器', '滞回', '阈值电压', '回差', '传输特性'],
    sectionHints: ['6.4'],
  },

  // ---------------- 第 7 章 波形发生电路（2 类） ----------------
  {
    id: 'ch7-sine-osc',
    chapterId: 'ch7',
    label: '正弦波巴克豪森条件、RC 桥式与 LC 三点式',
    patterns: [/(正弦波振荡|巴克豪森|幅值平衡|相位平衡|起振条件|RC\s*桥式|文氏电桥|R_f\s*>\s*2R_1|LC\s*三点式|电感三点式|电容三点式|射同基反|源同栅反|石英晶体|晶振)/i],
    coreKeywords: ['巴克豪森', 'RC桥式', '文氏电桥', 'LC三点式', '射同基反', '石英晶体'],
    sectionHints: ['7.1', '7.2'],
  },
  {
    id: 'ch7-nonsine-osc',
    chapterId: 'ch7',
    label: '非正弦矩形/三角/锯齿波发生电路',
    patterns: [/(非正弦|矩形波|方波发生|三角波|锯齿波|占空比|滞回.*积分|振荡周期)/i],
    coreKeywords: ['矩形波', '三角波', '锯齿波', '非正弦', '占空比'],
    sectionHints: ['7.3'],
  },

  // ---------------- 第 8 章 功率放大电路（2 类） ----------------
  {
    id: 'ch8-pa-classes',
    chapterId: 'ch8',
    label: '甲/乙/甲乙类功放工作状态与交越失真',
    patterns: [/(甲类|乙类|甲乙类|导通角|交越失真|50\\?%|78\.5\\?%|功率放大.*特点|大信号.*图解|U_\{?BE\}?\s*倍增)/i],
    coreKeywords: ['甲类', '乙类', '甲乙类', '交越失真', '导通角', '78.5%'],
    sectionHints: ['8.1', '8.2'],
  },
  {
    id: 'ch8-pa-ocl-otl',
    chapterId: 'ch8',
    label: 'OCL/OTL 功放最大输出功率、单管管耗与选管',
    patterns: [/(OCL|OTL|BTL|互补对称|最大.*输出功率|P_\{?om\}?|P_\{?TM\}?|0\.2\s*P_\{?om\}?|0\.64\s*V_\{?CC\}?|2\s*V_\{?CC\}?|选管|U_\{\(?\\?mathrm\{?BR\}?\)?\\?mathrm\{?CEO\}?\}?|I_\{?CM\}?|P_\{?CM\}?)/i],
    coreKeywords: ['OCL', 'OTL', 'P_om', '0.2P_om', '选管', '管耗'],
    sectionHints: ['8.2', '8.3'],
  },

  // ---------------- 第 9 章 直流稳压电源（2 类） ----------------
  {
    id: 'ch9-rect-filter',
    chapterId: 'ch9',
    label: '单相桥式整流与电容滤波电压/反压计算',
    patterns: [/(桥式整流|半波整流|电容滤波|0\.9\s*U_2|1\.2\s*U_2|\\sqrt\{?2\}?\s*U_2|反向峰值电压|U_\{?RM\}?|脉动系数|RC\s*≥)/i],
    coreKeywords: ['桥式整流', '电容滤波', '0.9U_2', '1.2U_2', '反向峰值电压'],
    sectionHints: ['9.1', '9.2'],
  },
  {
    id: 'ch9-regulator',
    chapterId: 'ch9',
    label: '串联可调稳压电源与 78/79 三端集成稳压器',
    patterns: [/(串联.*稳压|调整管|基准电压|采样电路|比较放大|U_\{?o\\?min\}?|U_\{?o\\?max\}?|滑片|三端.*稳压|78\d{2}|79\d{2}|78××|79××|CW78|CW79|317)/i],
    coreKeywords: ['串联稳压', '调整管', '基准电压', '采样电路', '78XX', '79XX', '三端稳压'],
    sectionHints: ['9.3', '9.4'],
  },
] as const;

const CATEGORY_BY_ID: Record<string, KnowledgeCategoryNode> = Object.fromEntries(
  AE_TAXONOMY_CORE.map((c) => [c.id, c]),
);

export interface AeQuestionProfile {
  categories: string[];
  categoryLabels: string[];
  corpusIds: Set<string>;
  sections: Set<string>;
  pptRefs: Array<{ docFile: string; slideNum: number }>;
  keywords: Set<string>;
}

const STOP_KEYWORDS = new Set([
  '计算', '选择题', '单选题', '多选题', '判断题', '填空题', '问答题', '概念', '原理', '基础',
  '例题', '教材', '定义', '特点', '应用', '问题', '方法', '过程', '电路', '放大', '模拟', '电子',
]);

function extractNormalizedTokens(text: string): Set<string> {
  const out = new Set<string>();
  const parts = text
    .split(/[\s/、，,：:；;·\-()（）【】《》「」+=*]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP_KEYWORDS.has(t) && !/^\d+$/.test(t));
  for (const p of parts) {
    out.add(p.toLowerCase());
  }
  return out;
}

function normalizeSectionPrefix(sec?: string): string | null {
  if (!sec) return null;
  const m = sec.match(/(\d+\.\d+(?:\.\d+)?)/);
  return m ? m[1] : null;
}

export function classifyAeQuestion(q: MockQuestion): AeQuestionProfile {
  const hay = [
    q.stemMarkdown,
    q.options.map((o) => o.text).join(' '),
    q.searchKeyword ?? '',
    q.sourceLabel ?? '',
    q.answerMarkdown.slice(0, 320),
  ].join(' ');

  const corpusIds = new Set<string>();
  const sections = new Set<string>();
  for (const a of q.anchors ?? []) {
    if (a.corpusId) corpusIds.add(a.corpusId);
    const sp = normalizeSectionPrefix(a.section);
    if (sp) sections.add(sp);
  }

  const pptRefs = (q.pptAnchors ?? []).map((p) => ({
    docFile: p.docFile,
    slideNum: p.slideNum,
  }));

  const scoredCats: Array<{ id: string; score: number }> = [];
  for (const node of AE_TAXONOMY_CORE) {
    let sc = 0;
    for (const pat of node.patterns) {
      if (pat.test(hay)) sc += 3;
    }
    if (q.chapterId === node.chapterId && sc > 0) {
      sc += 2;
    }
    for (const sh of node.sectionHints) {
      for (const sec of sections) {
        if (sec === sh || sec.startsWith(`${sh}.`) || sh.startsWith(`${sec}.`)) {
          sc += 2;
          break;
        }
      }
    }
    if (sc >= 3) {
      scoredCats.push({ id: node.id, score: sc });
    }
  }

  scoredCats.sort((a, b) => b.score - a.score);
  const topScore = scoredCats[0]?.score ?? 0;
  const categories = scoredCats
    .filter((c, i) => i === 0 || (i < 3 && c.score >= Math.max(4, topScore - 2)))
    .map((c) => c.id);

  // Fallback to chapter primary node if nothing matched tightly
  if (categories.length === 0) {
    const fallbackNode = AE_TAXONOMY_CORE.find((n) => n.chapterId === q.chapterId);
    if (fallbackNode) categories.push(fallbackNode.id);
  }

  const keywords = extractNormalizedTokens(`${q.searchKeyword ?? ''} ${q.sourceLabel ?? ''}`);
  for (const cid of categories) {
    const node = CATEGORY_BY_ID[cid];
    if (node) {
      for (const kw of node.coreKeywords) {
        if (hay.toLowerCase().includes(kw.toLowerCase())) {
          keywords.add(kw.toLowerCase());
        }
      }
    }
  }

  return {
    categories,
    categoryLabels: categories.map((id) => CATEGORY_BY_ID[id]?.label ?? id),
    corpusIds,
    sections,
    pptRefs,
    keywords,
  };
}

export const REINF_STORAGE_KEY = 'ae-exam-studio-reinf-v1';

export interface RelatedQuestionMatch {
  question: MockQuestion;
  score: number;
  reasons: string[];
}

export interface ReinforcementMeta {
  kind: 'repeat' | 'related';
  baseId?: string;
  baseDedupeKey: string;
  triggerDedupeKey: string;
  repeatIndex?: number;
  repeatTotal?: number;
  reasons: string[];
  triggerCategories: string[];
}

export type ReinforcedMockQuestion = MockQuestion & {
  reinforcementMeta?: ReinforcementMeta;
};

export interface StoredReinforcementItem {
  id: string;
  dedupeKey: string;
  baseId: string;
  baseDedupeKey: string;
  reinforcementMeta: ReinforcementMeta;
}

export interface StoredDeckReinforcement {
  cleared?: boolean;
  seq: number;
  items: StoredReinforcementItem[];
  notice?: {
    categories: string[];
    addedRepeats: number;
    addedRelated: number;
  };
}

export type StoredReinforcementMap = Record<string, StoredDeckReinforcement>;

export function isObjectiveReinforceable(q: MockQuestion): boolean {
  return (
    Boolean(q.answerKeys && q.answerKeys.length > 0) &&
    (q.type === '单选题' || q.type === '多选题' || q.type === '判断题')
  );
}

export function loadStoredReinforcementMap(): StoredReinforcementMap {
  try {
    const raw = window.localStorage.getItem(REINF_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
    return parsed as StoredReinforcementMap;
  } catch {
    return {};
  }
}

export function saveStoredReinforcementMap(map: StoredReinforcementMap): void {
  try {
    window.localStorage.setItem(REINF_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function collectActiveReinfDedupeKeys(): Set<string> {
  const keys = new Set<string>();
  const map = loadStoredReinforcementMap();
  for (const entry of Object.values(map)) {
    if (!entry || entry.cleared || !Array.isArray(entry.items)) continue;
    for (const item of entry.items) {
      if (item?.dedupeKey) keys.add(item.dedupeKey);
    }
  }
  return keys;
}

export function serializeReinforcementTail(
  tail: ReinforcedMockQuestion[],
): StoredReinforcementItem[] {
  const out: StoredReinforcementItem[] = [];
  for (const item of tail) {
    if (!item.reinforcementMeta) continue;
    const baseId =
      item.reinforcementMeta.baseId ?? item.id.replace(/__(?:rep\d+|rel)_\d+$/, '');
    out.push({
      id: item.id,
      dedupeKey: item.dedupeKey,
      baseId,
      baseDedupeKey: item.reinforcementMeta.baseDedupeKey,
      reinforcementMeta: { ...item.reinforcementMeta, baseId },
    });
  }
  return out;
}

export function hydrateReinforcementTail(
  items: StoredReinforcementItem[],
  questionById: Map<string, MockQuestion>,
  questionByDedupeKey: Map<string, MockQuestion>,
): ReinforcedMockQuestion[] {
  const out: ReinforcedMockQuestion[] = [];
  for (const it of items) {
    const base = questionById.get(it.baseId) ?? questionByDedupeKey.get(it.baseDedupeKey);
    if (!base) continue;
    out.push({
      ...base,
      id: it.id,
      dedupeKey: it.dedupeKey,
      reinforcementMeta: it.reinforcementMeta,
    });
  }
  return out;
}

export function findRelatedQuestionsForMiss(
  missed: MockQuestion,
  allQuestions: MockQuestion[],
  excludeBaseDedupeKeys: Set<string>,
  profileCache?: Map<string, AeQuestionProfile>,
): { triggerProfile: AeQuestionProfile; matches: RelatedQuestionMatch[] } {
  const getProfile = (q: MockQuestion) => {
    const baseKey = (q as ReinforcedMockQuestion).reinforcementMeta?.baseDedupeKey ?? q.dedupeKey;
    const cached = profileCache?.get(baseKey);
    if (cached) return cached;
    const p = classifyAeQuestion(q);
    profileCache?.set(baseKey, p);
    return p;
  };

  const triggerProfile = getProfile(missed);
  const triggerCatSet = new Set(triggerProfile.categories);
  const missedIsObjective = isObjectiveReinforceable(missed);
  const seenBase = new Set<string>(excludeBaseDedupeKeys);
  const missedBase = (missed as ReinforcedMockQuestion).reinforcementMeta?.baseDedupeKey ?? missed.dedupeKey;
  seenBase.add(missedBase);

  const matches: RelatedQuestionMatch[] = [];

  for (const cand of allQuestions) {
    if (missedIsObjective && !isObjectiveReinforceable(cand)) continue;
    const candBase = (cand as ReinforcedMockQuestion).reinforcementMeta?.baseDedupeKey ?? cand.dedupeKey;
    if (seenBase.has(candBase)) continue;

    const cp = getProfile(cand);
    let score = 0;
    const reasons: string[] = [];

    const sharedCats = cp.categories.filter((c) => triggerCatSet.has(c));
    if (sharedCats.length > 0) {
      score += 42 * sharedCats.length;
      reasons.push(`同知识点：${sharedCats.map((id) => CATEGORY_BY_ID[id]?.label ?? id).join(' / ')}`);
    }

    const sharedCorpus: string[] = [];
    for (const cid of cp.corpusIds) {
      if (triggerProfile.corpusIds.has(cid)) sharedCorpus.push(cid);
    }
    if (sharedCorpus.length > 0) {
      score += 36 * Math.min(3, sharedCorpus.length);
      reasons.push(`同教材溯源 (${sharedCorpus.length} 处锚点)`);
    } else {
      const sharedSecs: string[] = [];
      for (const s of cp.sections) {
        if (triggerProfile.sections.has(s)) sharedSecs.push(s);
      }
      if (sharedSecs.length > 0) {
        score += 18 * Math.min(2, sharedSecs.length);
        reasons.push(`同教材小节 (${sharedSecs.slice(0, 2).join(' / ')})`);
      }
    }

    let pptHit = false;
    for (const pr1 of triggerProfile.pptRefs) {
      for (const pr2 of cp.pptRefs) {
        if (pr1.docFile === pr2.docFile && Math.abs(pr1.slideNum - pr2.slideNum) <= 8) {
          score += 34;
          reasons.push(`同 PPT 溯源 (P${pr2.slideNum})`);
          pptHit = true;
          break;
        }
      }
      if (pptHit) break;
    }

    const sharedKws: string[] = [];
    for (const kw of cp.keywords) {
      if (triggerProfile.keywords.has(kw)) sharedKws.push(kw);
    }
    if (sharedKws.length > 0) {
      score += Math.min(24, sharedKws.length * 8);
      if (reasons.length === 0 || sharedKws.length >= 2) {
        reasons.push(`关键词交叉：${sharedKws.slice(0, 3).join(' / ')}`);
      }
    }

    if (score >= 38) {
      seenBase.add(candBase);
      const sortBonus = !missedIsObjective && !isObjectiveReinforceable(cand) ? 12 : 0;
      matches.push({ question: cand, score: score + sortBonus, reasons });
    }
  }

  matches.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const sameChA = a.question.chapterId === missed.chapterId ? 1 : 0;
    const sameChB = b.question.chapterId === missed.chapterId ? 1 : 0;
    if (sameChB !== sameChA) return sameChB - sameChA;
    return (b.question.hasDiagram ? 1 : 0) - (a.question.hasDiagram ? 1 : 0);
  });

  // Cap per-miss related additions so the reinforcement queue stays focused and high-signal
  const finalMatches = missedIsObjective ? matches.slice(0, 8) : matches.slice(0, 6);
  return { triggerProfile, matches: finalMatches };
}

/**
 * Interleave pending reinforcement items (3 repeat clones + related questions) while ensuring
 * repeats preserve 1/3 -> 2/3 -> 3/3 order and NEVER appear 3 times consecutively when other items exist.
 */
export function interleaveReinforcementPending(
  items: ReinforcedMockQuestion[],
  prevTailBaseKey?: string,
  prevTailRunLen = 0,
): ReinforcedMockQuestion[] {
  if (items.length <= 1) return items;

  interface Bucket {
    baseKey: string;
    isRepeat: boolean;
    items: ReinforcedMockQuestion[];
    totalCount: number;
    lastPlacedAt: number;
    priority: number;
  }

  const bucketMap = new Map<string, Bucket>();
  items.forEach((item, idx) => {
    const baseKey = item.reinforcementMeta?.baseDedupeKey ?? item.dedupeKey;
    const isRepeat = item.reinforcementMeta?.kind === 'repeat';
    let b = bucketMap.get(baseKey);
    if (!b) {
      b = {
        baseKey,
        isRepeat,
        items: [],
        totalCount: 0,
        lastPlacedAt: -1000,
        priority: idx,
      };
      bucketMap.set(baseKey, b);
    }
    b.items.push(item);
    b.totalCount += 1;
    if (isRepeat) b.isRepeat = true;
  });

  for (const b of bucketMap.values()) {
    if (b.items.length > 1) {
      b.items.sort(
        (a, c) =>
          (a.reinforcementMeta?.repeatIndex ?? 0) - (c.reinforcementMeta?.repeatIndex ?? 0),
      );
    }
  }

  const buckets = Array.from(bucketMap.values());
  const totalOut = items.length;
  const result: ReinforcedMockQuestion[] = [];
  let lastKey = prevTailBaseKey ?? '';
  let runLen = prevTailRunLen;

  for (let step = 0; step < totalOut; step++) {
    const remainingTotal = totalOut - step;
    const nonEmpty = buckets.filter((b) => b.items.length > 0);
    if (nonEmpty.length === 0) break;

    const diffFromLast = nonEmpty.filter((b) => b.baseKey !== lastKey);
    const safeFromTriple = nonEmpty.filter((b) => !(b.baseKey === lastKey && runLen >= 2));
    const pool = diffFromLast.length > 0 ? diffFromLast : safeFromTriple.length > 0 ? safeFromTriple : nonEmpty;

    const dueRepeats = pool.filter((b) => {
      if (b.items.length <= 1 && !b.isRepeat) return false;
      const k = b.items.length;
      if (k >= Math.ceil(remainingTotal / 2)) return true;
      const idealGap = Math.max(2, Math.floor(remainingTotal / (k + 1)));
      if (b.lastPlacedAt < 0) {
        const hasSingleRelated = pool.some((x) => !x.isRepeat && x.items.length === 1);
        return !hasSingleRelated || step >= Math.min(2, idealGap);
      }
      return step - b.lastPlacedAt >= idealGap;
    });

    let chosen: Bucket;
    if (dueRepeats.length > 0) {
      dueRepeats.sort((a, b) => b.items.length - a.items.length || a.lastPlacedAt - b.lastPlacedAt);
      chosen = dueRepeats[0];
    } else {
      const relatedPool = pool.filter((b) => !b.isRepeat);
      if (relatedPool.length > 0) {
        relatedPool.sort((a, b) => a.priority - b.priority);
        chosen = relatedPool[0];
      } else {
        pool.sort((a, b) => b.items.length - a.items.length || a.lastPlacedAt - b.lastPlacedAt);
        chosen = pool[0];
      }
    }

    const nextItem = chosen.items.shift()!;
    chosen.lastPlacedAt = step;
    result.push(nextItem);
    if (chosen.baseKey === lastKey) {
      runLen += 1;
    } else {
      lastKey = chosen.baseKey;
      runLen = 1;
    }
  }

  return result;
}

export function appendWrongQuestionReinforcement(opts: {
  missed: MockQuestion;
  existingTail: ReinforcedMockQuestion[];
  answeredKeys: Set<string>;
  allQuestions: MockQuestion[];
  baseDeckDedupeKeys: Set<string>;
  seqStart: number;
  profileCache?: Map<string, AeQuestionProfile>;
}): {
  nextTail: ReinforcedMockQuestion[];
  nextSeq: number;
  addedRepeats: number;
  addedRelated: number;
  triggerCategories: string[];
} {
  const { missed, existingTail, answeredKeys, allQuestions, baseDeckDedupeKeys, profileCache } = opts;
  let seq = opts.seqStart;

  const locked: ReinforcedMockQuestion[] = [];
  const pending: ReinforcedMockQuestion[] = [];
  for (const item of existingTail) {
    if (answeredKeys.has(item.dedupeKey)) {
      locked.push(item);
    } else {
      pending.push(item);
    }
  }

  const missedBase = (missed as ReinforcedMockQuestion).reinforcementMeta?.baseDedupeKey ?? missed.dedupeKey;
  const excludeForRelated = new Set<string>(baseDeckDedupeKeys);
  for (const item of existingTail) {
    excludeForRelated.add(item.reinforcementMeta?.baseDedupeKey ?? item.dedupeKey);
  }
  excludeForRelated.add(missedBase);

  const { triggerProfile, matches } = findRelatedQuestionsForMiss(
    missed,
    allQuestions,
    excludeForRelated,
    profileCache,
  );

  const missedBaseId =
    (missed as ReinforcedMockQuestion).reinforcementMeta?.baseId ??
    missed.id.replace(/__(?:rep\d+|rel)_\d+$/, '');
  const cleanMissed: MockQuestion = { ...missed, id: missedBaseId };
  delete (cleanMissed as ReinforcedMockQuestion).reinforcementMeta;
  const missedIsObj = isObjectiveReinforceable(cleanMissed);

  const newRepeats: ReinforcedMockQuestion[] = [1, 2, 3].map((repIdx) => {
    seq += 1;
    return {
      ...cleanMissed,
      id: `${missedBaseId}__rep${repIdx}_${seq}`,
      dedupeKey: `${missedBase}::reinf_rep${repIdx}_${seq}`,
      reinforcementMeta: {
        kind: 'repeat',
        baseId: missedBaseId,
        baseDedupeKey: missedBase,
        triggerDedupeKey: missed.dedupeKey,
        repeatIndex: repIdx,
        repeatTotal: 3,
        reasons: [
          missedIsObj
            ? `错题原题重练（第 ${repIdx} / 3 遍）`
            : `不会原题重练（第 ${repIdx} / 3 遍）`,
        ],
        triggerCategories: triggerProfile.categoryLabels,
      },
    };
  });

  const newRelated: ReinforcedMockQuestion[] = matches.map((m) => {
    seq += 1;
    const relBase = m.question.dedupeKey;
    return {
      ...m.question,
      id: `${m.question.id}__rel_${seq}`,
      dedupeKey: `${relBase}::reinf_rel_${seq}`,
      reinforcementMeta: {
        kind: 'related',
        baseId: m.question.id,
        baseDedupeKey: relBase,
        triggerDedupeKey: missed.dedupeKey,
        reasons: m.reasons,
        triggerCategories: triggerProfile.categoryLabels,
      },
    };
  });

  let prevKey = '';
  let prevRun = 0;
  for (const it of locked) {
    const bk = it.reinforcementMeta?.baseDedupeKey ?? it.dedupeKey;
    if (bk === prevKey) prevRun += 1;
    else {
      prevKey = bk;
      prevRun = 1;
    }
  }

  const interleavedPending = interleaveReinforcementPending(
    [...pending, ...newRepeats, ...newRelated],
    prevKey,
    prevRun,
  );

  return {
    nextTail: [...locked, ...interleavedPending],
    nextSeq: seq,
    addedRepeats: newRepeats.length,
    addedRelated: newRelated.length,
    triggerCategories: triggerProfile.categoryLabels,
  };
}
