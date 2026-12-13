import type { MockQuestion } from '../types';

export type AeMcqTopicId =
  | 'all'
  | 'ae-fb-judge'
  | 'ae-fb-deep'
  | 'ae-diode'
  | 'ae-bjt-q'
  | 'ae-bjt-ac'
  | 'ae-fet'
  | 'ae-diff'
  | 'ae-opamp-lin'
  | 'ae-opamp-comp'
  | 'ae-osc'
  | 'ae-pa-ps';

export interface AeMcqTopicDef {
  id: AeMcqTopicId;
  shortLabel: string;
  title: string;
  desc: string;
}

export const AE_MCQ_TOPIC_DEFS: AeMcqTopicDef[] = [
  {
    id: 'all',
    shortLabel: '全部核心考点客观题',
    title: '模电全 9 章核心考点 · 自动判分客观题总库',
    desc: '汇总全站 29 套试卷（历年真题、教材课后、雨课堂与专题 PPT、第 5 章 30 分专项）全部去重客观题。',
  },
  {
    id: 'ae-fb-judge',
    shortLabel: '★ 负反馈极性与组态',
    title: '【期末 30 分核心】负反馈瞬时极性、直/交流与四大组态判别',
    desc: '聚焦第 5 章看图判极性、电压/电流短路法、串/并联接点法、三级正反馈/旁路电容/共基输入等高危陷阱。',
  },
  {
    id: 'ae-fb-deep',
    shortLabel: '★ 深度负反馈与性能',
    title: '【期末 30 分核心】深度负反馈估算、阻抗/带宽变化与自激补偿',
    desc: '聚焦 1+AF 深度近似估算、R_if/R_of/f_Hf/f_Lf 变化规律、环内/环外失真噪声边界与滞后相位补偿。',
  },
  {
    id: 'ae-diode',
    shortLabel: '① 二极管与稳压管',
    title: '半导体基础、PN 结、二极管模型与稳压管电路',
    desc: '涵盖本征/杂质半导体、0.7V/0.2V 导通压降、微变动态电阻 r_d、限幅优先导通与稳压管反向击穿。',
  },
  {
    id: 'ae-bjt-q',
    shortLabel: '② BJT 三区与 Q 点失真',
    title: '晶体管三区判别、静态工作点 Q 与饱和/截止失真',
    desc: '涵盖三电极电位判管型、放大/饱和/截止条件、分压稳 Q 点及饱和削底 vs 截止削顶失真排查。',
  },
  {
    id: 'ae-bjt-ac',
    shortLabel: '③ BJT 微变与频响',
    title: 'BJT h 参数微变等效、共射/共集/共基组态与频率响应',
    desc: '涵盖 r_be 公式、撤去旁路电容 C_e 影响、三大基本组态特性对比、多级耦合与 f_L/f_H 频响。',
  },
  {
    id: 'ae-fet',
    shortLabel: '④ 场效应管曲线与偏置',
    title: 'JFET / MOSFET 类型判别、转移曲线与共源/共漏放大',
    desc: '涵盖增强型/耗尽型/JFET 转移曲线速辨、自给 vs 分压偏置、恒流区检验与跨导 g_m 微变放大。',
  },
  {
    id: 'ae-diff',
    shortLabel: '⑤ 差分放大与共模抑制',
    title: '集成运放架构、零漂抑制、差分四种接法与 K_CMR',
    desc: '涵盖长尾/恒流源抑制零漂、2R_e 共模半电路、四种接法 A_ud/A_uc/R_id/R_o 与镜像/微电流源。',
  },
  {
    id: 'ae-opamp-lin',
    shortLabel: '⑥ 运放线性运算与滤波',
    title: '理想运放虚短虚断、比例加减积分微分与有源滤波',
    desc: '涵盖反相/同相比例、加减积分微分电路、平衡电阻、低/高/带通/带阻滤波及二阶稳定条件。',
  },
  {
    id: 'ae-opamp-comp',
    shortLabel: '⑦ 电压比较器与滞回',
    title: '单限、滞回与窗口电压比较器（非线性开环/正反馈）',
    desc: '涵盖比较器不可直接用虚短原则、临界翻转求双阈值 U_T+/U_T-、回差 ΔU_T 与电压传输特性。',
  },
  {
    id: 'ae-osc',
    shortLabel: '⑧ 正弦与非正弦振荡',
    title: '巴克豪森条件、RC 桥式、LC 三点式与非正弦波形发生',
    desc: '涵盖幅值/相位平衡、RC 文氏电桥 R_f>2R_1、LC 三点式「射同基反」、石英晶振与矩形/三角波。',
  },
  {
    id: 'ae-pa-ps',
    shortLabel: '⑨ 功放效率与直流电源',
    title: 'OCL/OTL 功率放大效率选管、桥式整流滤波与稳压电源',
    desc: '涵盖甲/乙/甲乙类交越失真、78.5% 效率、0.2P_om 管耗与 2V_CC 选管、0.9U_2/1.2U_2 及 78/79 稳压器。',
  },
];

export function matchAeMcqTopic(q: MockQuestion, topicId: AeMcqTopicId): boolean {
  const hay = `${q.stemMarkdown} ${q.options.map((o) => o.text).join(' ')} ${q.searchKeyword ?? ''} ${q.sourceLabel ?? ''}`;
  switch (topicId) {
    case 'ae-fb-judge':
      return (
        q.chapterId === 'ch5' &&
        (/瞬时极性|正反馈|直流反馈|交流反馈|电压串联|电压并联|电流串联|电流并联|短路法|组态|旁路电容|补画|改错|同点|异端/i.test(
          hay,
        ) ||
          q.paperId === 27)
      );
    case 'ae-fb-deep':
      return (
        q.chapterId === 'ch5' &&
        /深度负反馈|1\s*\+\s*AF|估算|R_\{?if\}?|R_\{?of\}?|f_\{?Hf\}?|f_\{?Lf\}?|失真|噪声|带宽|稳定|自激|相位裕度|补偿|T\s*型|信号源内阻/i.test(
          hay,
        )
      );
    case 'ae-diode':
      return q.chapterId === 'ch1';
    case 'ae-bjt-q':
      return (
        q.chapterId === 'ch2' &&
        /放大区|饱和区|截止区|三极|管型|NPN|PNP|静态工作点|Q\s*点|饱和失真|截止失真|削底|削顶|分压.*偏置|直流负载线|穿透电流/i.test(
          hay,
        )
      );
    case 'ae-bjt-ac':
      return (
        q.chapterId === 'ch2' &&
        /微变|r_\{?be\}?|h\s*参数|输入电阻|输出电阻|旁路电容|C_e|共集|射极输出器|射随|共基|组态|耦合|多级|频响|通频带|f_H|f_L|波特图/i.test(
          hay,
        )
      );
    case 'ae-fet':
      return q.chapterId === 'ch3';
    case 'ae-diff':
      return q.chapterId === 'ch4';
    case 'ae-opamp-lin':
      return (
        q.chapterId === 'ch6' &&
        !/比较器|滞回|迟滞|阈值|门限|回差|窗口/i.test(hay)
      );
    case 'ae-opamp-comp':
      return (
        (q.chapterId === 'ch6' || q.chapterId === 'ch7') &&
        /比较器|滞回|迟滞|阈值|门限|回差|窗口|过零/i.test(hay)
      );
    case 'ae-osc':
      return q.chapterId === 'ch7';
    case 'ae-pa-ps':
      return q.chapterId === 'ch8' || q.chapterId === 'ch9';
    case 'all':
    default:
      return true;
  }
}

export function buildAeObjectiveTopicPool(
  allQuestions: MockQuestion[],
  topicId: AeMcqTopicId,
  includeMultiAndJudge: boolean,
): MockQuestion[] {
  const dedupeMap = new Map<string, MockQuestion>();

  const priorityRank = (q: MockQuestion): number => {
    if (q.isRealExam) return 0;
    if (q.paperId === 27 || q.paperId === 28 || q.paperId === 29) return 1;
    if (q.hasDiagram) return 2;
    return 3;
  };

  for (const q of allQuestions) {
    const validType = includeMultiAndJudge
      ? q.type === '单选题' || q.type === '多选题' || q.type === '判断题'
      : q.type === '单选题';
    if (!validType) continue;
    if (!q.answerKeys || q.answerKeys.length === 0 || q.options.length < 2) continue;
    if (!matchAeMcqTopic(q, topicId)) continue;

    const prev = dedupeMap.get(q.dedupeKey);
    if (!prev || priorityRank(q) < priorityRank(prev)) {
      dedupeMap.set(q.dedupeKey, q);
    }
  }

  return [...dedupeMap.values()].sort(
    (a, b) =>
      priorityRank(a) - priorityRank(b) ||
      (b.freq ?? 1) - (a.freq ?? 1) ||
      a.chapterId.localeCompare(b.chapterId) ||
      a.paperId - b.paperId ||
      a.num - b.num,
  );
}
