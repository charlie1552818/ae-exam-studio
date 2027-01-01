import type { VisualQuestionInput } from '../utils/questionVisualAnalyzer';

const L25_PLATE_BY_ID: Record<string, string> = {
  'AE-P68-Q01': 'bjt_out_regions',
  'AE-P68-Q02': 'diode_clip_rect',
  'AE-P68-Q03': 'diode_clip_rect',
  'AE-P68-Q04': 'zener_circuit',
  'AE-P68-Q05': 'zener_circuit',
  'AE-P68-Q06': 'bjt_out_regions',
  'AE-P68-Q07': 'bjt_dc_qpoint',
  'AE-P68-Q08': 'two_stage_cascade',
  'AE-P68-Q09': 'fet_three_types',
  'AE-P68-Q10': 'fb_polarity_topo',
  'AE-P68-Q11': 'fb_four_circuits',
  'AE-P68-Q12': 'fb_multistage',
  'AE-P68-Q13': 'wien_bridge',
  'AE-P68-Q14': 'wave_gen_cascade',
  'AE-P68-Q15': 'wave_gen_cascade',
  'AE-P68-Q16': 'wave_gen_cascade',
};

/**
 * Map any ae-exam-studio question to its exact chapter-scoped ECharts lab plate ID.
 * Uses stem + searchKeyword only (never answerMarkdown analogies) so cross-chapter
 * explanations never hijack a question into an unrelated circuit bench.
 */
export function mapQuestionToEChartsPlate(q: VisualQuestionInput): string {
  if (q.id && L25_PLATE_BY_ID[q.id]) return L25_PLATE_BY_ID[q.id];

  const stem = `${q.stemMarkdown ?? ''} ${q.searchKeyword ?? ''}`;
  const ch = q.chapterId ?? '';

  if (ch === 'ch1') {
    if (/稳压管|稳压二极管|齐纳|雪崩|限流电阻|U_\{?Z\}?|I_\{?Z/.test(stem)) return 'zener_circuit';
    if (/限幅|双向限幅|钳位|斩波|整流|半波|桥式/.test(stem)) return 'diode_clip_rect';
    if (/动态电阻|微变电阻|微变等效|r_d|r_D/.test(stem)) return 'diode_rd';
    if (/结电容|势垒电容|扩散电容|变容/.test(stem)) return 'pn_cap';
    if (/理想模型|恒压降|折线模型|等效模型|导通还是截止|导通与截止|导通或者截止|理想二极管/.test(stem)) {
      return 'diode_dc_models';
    }
    if (/PN\s*结|耗尽层|空间电荷|扩散|漂移|本征|空穴|自由电子|多子|少子|N\s*型|P\s*型|单向导电|肖克莱|温度电压当量/.test(stem)) {
      return 'pn_ui';
    }
    return 'diode_regions';
  }

  if (ch === 'ch2') {
    if (/两级|多级|级联/.test(stem)) return 'two_stage_cascade';
    if (/饱和失真|截止失真|削顶|削底|最大不失真|交流负载线|直流负载线|图解法|动态范围/.test(stem)) {
      return 'bjt_distortion';
    }
    if (/共集|共基|射极输出|射极跟随|三种基本组态|组态.*比较|同相放大|同向放大/.test(stem)) {
      return 'bjt_three_configs';
    }
    if (/微变|r_\{?be\}?|r_\{?bb|H\s*参数|h\s*参数|A_\{?us\}?|A_\{?u\}?|输入电阻|输出电阻|带载|中频/.test(stem)) {
      return 'bjt_h_param';
    }
    if (/静态工作点|直流通路|分压式|射极稳定|温度稳定|Q\s*点|偏置|I_\{?BQ\}?|I_\{?CQ\}?|U_\{?CEQ\}?/.test(stem)) {
      return 'bjt_dc_qpoint';
    }
    if (/电流分配|放大作用|电流控制|受控电流源|穿透电流|I_\{?CEO\}?|I_\{?CBO\}?|I_E\s*=|电流放大系数/.test(stem)) {
      return 'bjt_ccs_amplify';
    }
    return 'bjt_out_regions';
  }

  if (ch === 'ch3') {
    if (
      /微变|小信号|跨导|g_m|带载|R_L|A_u|共源|共漏|源极跟随|输出电阻|输入电阻/.test(stem) &&
      !/转移特性|输出特性|平方律|夹断电压|开启电压|符号|结构|沟道|自给偏压/.test(stem)
    ) {
      return 'fet_ac_model';
    }
    return 'fet_three_types';
  }

  if (ch === 'ch4') {
    if (/集成运放|理想运放|虚短|虚断|开环|四部分|输入级.*中间级.*输出级/.test(stem) && !/差分|差动|长尾|共模抑制/.test(stem)) {
      return 'opamp_modes';
    }
    if (/阻容耦合|直接耦合|变压器耦合|零点漂移|零漂|温漂|热敏电阻/.test(stem) && !/差分|差动|长尾/.test(stem)) {
      return 'coupling_compare';
    }
    if (/两级|多级|级联/.test(stem) && !/差分|差动|长尾|共模|差模/.test(stem)) {
      return 'two_stage_cascade';
    }
    return 'diff_amp_full';
  }

  if (ch === 'ch5') {
    if (/级间.*负反馈|两级.*负反馈|多级.*负反馈|双运放|四级/.test(stem)) return 'fb_multistage';
    if (/输入电阻|输出电阻|R_\{?if\}?|R_\{?of\}?|环路外|恒压源|恒流源|信号源内阻/.test(stem) && !/估算.*A_\{?uf|补画/.test(stem)) {
      return 'fb_ri_ro';
    }
    if (/深度负反馈|估算|A_\{?uf\}?|A_\{?usf\}?|F_\{?uu\}?|F_\{?iu\}?|F_\{?ui\}?|F_\{?ii\}?|1\/F/.test(stem)) {
      return 'fb_four_circuits';
    }
    if (/瞬时极性|电压串联|电压并联|电流串联|电流并联|反馈组态|判断.*极性|补画|改错|引入.*负反馈/.test(stem)) {
      return 'fb_polarity_topo';
    }
    return 'fb_block_net';
  }

  if (ch === 'ch6') {
    if (/比较器|滞回|迟滞|施密特|窗口|过零|单限|门限|阈值|传输特性/.test(stem)) {
      return 'comparator_hyst';
    }
    if (/开环|非线性区|虚短.*成立|虚断.*成立/.test(stem) && !/比例|求和|加法|减法|积分|微分|滤波/.test(stem)) {
      return 'opamp_modes';
    }
    return 'opamp_ops_suite';
  }

  if (ch === 'ch7') {
    if (/方波|矩形波|三角波|锯齿波|脉宽|PWM|占空比|积分.*比较|比较.*积分/.test(stem)) {
      return 'wave_gen_cascade';
    }
    if (/比较器|滞回|迟滞|施密特|窗口|门限|阈值|传输特性/.test(stem) && !/正弦|文氏|RC\s*桥式|LC/.test(stem)) {
      return 'comparator_hyst';
    }
    return 'wien_bridge';
  }

  if (ch === 'ch8') {
    if (/击穿电压|安全工作区|管耗|选管|P_\{?CM\}?|U_\{?\(BR\)/.test(stem)) return 'bjt_out_regions';
    return 'bjt_distortion';
  }

  if (ch === 'ch9') {
    if (/整流|桥式|半波|电容滤波|0\.9|1\.2|纹波/.test(stem) && !/稳压管|串联.*稳压|三端|78|79|稳压系数/.test(stem)) {
      return 'diode_clip_rect';
    }
    return 'zener_circuit';
  }

  // Fallback for uncategorized chapters: stem-only keyword check
  if (/文氏|正弦波振荡|起振|LC.*振荡|三点式/.test(stem)) return 'wien_bridge';
  if (/方波|矩形波|三角波|脉宽|占空比/.test(stem)) return 'wave_gen_cascade';
  if (/比较器|滞回|门限|阈值/.test(stem)) return 'comparator_hyst';
  if (/负反馈|瞬时极性|电压串联|电压并联|电流串联|电流并联/.test(stem)) return 'fb_polarity_topo';
  if (/差分|共模抑制|长尾/.test(stem)) return 'diff_amp_full';
  if (/场效应|JFET|MOS/.test(stem)) return 'fet_three_types';
  if (/三极管|晶体管|共射|共集/.test(stem)) return 'bjt_h_param';
  if (/稳压管/.test(stem)) return 'zener_circuit';
  return 'pn_ui';
}
