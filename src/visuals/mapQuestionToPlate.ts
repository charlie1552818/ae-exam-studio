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

/** Map any ae-exam-studio question or formula chapter seed to the exact ECharts lab plate ID. */
export function mapQuestionToEChartsPlate(q: VisualQuestionInput): string {
  if (q.id && L25_PLATE_BY_ID[q.id]) return L25_PLATE_BY_ID[q.id];
  const txt = `${q.id ?? ''} ${q.chapterId ?? ''} ${q.stemMarkdown ?? ''} ${q.answerMarkdown ?? ''}`;
  const ch = q.chapterId ?? '';

  if (/文氏|正弦波振荡|起振|热敏电阻|稳幅/.test(txt)) return 'wien_bridge';
  if (/脉宽|PWM|占空比|三角波|方波.*积分|积分.*方波|矩形波/.test(txt)) return 'wave_gen_cascade';
  if (/比较器|滞回|回差|门限|阈值电压|传输特性/.test(txt)) return 'comparator_hyst';
  if (/积分|微分|反相比例|同相比例|加法|求和|减法|运算电路/.test(txt)) return 'opamp_ops_suite';
  if (/级间负反馈|双运放|多级.*负反馈/.test(txt)) return 'fb_multistage';
  if (/输入电阻.*输出电阻|环路外|R_\{?if\}?|R_\{?of\}?/.test(txt) && /负反馈/.test(txt)) return 'fb_ri_ro';
  if (/瞬时极性|电压串联|电压并联|电流串联|电流并联|反馈组态/.test(txt)) {
    return /估算|闭环增益|A_\{?uf|A_\{?usf|F_\{?uu/.test(txt) ? 'fb_four_circuits' : 'fb_polarity_topo';
  }
  if (/负反馈|反馈深度|展宽|通频带/.test(txt)) return 'fb_block_net';
  if (/差分|差模|共模|长尾|K_\{?\\mathrm\{CMR\}|KCMR|抑制比/.test(txt)) return 'diff_amp_full';
  if (/阻容耦合|直接耦合|零点漂移/.test(txt)) return 'coupling_compare';
  if (/级联|两级/.test(txt) && /放大/.test(txt)) return 'two_stage_cascade';
  if (/场效应|JFET|MOS|跨导|g_m|栅源|漏源|夹断|开启电压/.test(txt)) {
    return /微变|小信号|带载|R_L|A_u/.test(txt) && !/伪根|平方律|转移特性/.test(txt) ? 'fet_ac_model' : 'fet_three_types';
  }
  if (/失真|削顶|削底|最大不失真|交流负载线/.test(txt)) return 'bjt_distortion';
  if (/共集|共基|射极跟随|组态/.test(txt)) return 'bjt_three_configs';
  if (/微变|r_\{?be\}?|H\s*参数|A_\{?us\}?/.test(txt)) return 'bjt_h_param';
  if (/静态工作点|直流通路|分压偏置|射极稳定|Q\s*点/.test(txt) && ch === 'ch2') return 'bjt_dc_qpoint';
  if (/输出特性|安全工作区|PNP|NPN|硅管|锗管|饱和区.*截止区/.test(txt)) return 'bjt_out_regions';
  if (/稳压管|稳压二极管|限流电阻|U_Z/.test(txt)) return 'zener_circuit';
  if (/限幅|斩波|整流/.test(txt)) return 'diode_clip_rect';
  if (/动态电阻|r_d/.test(txt)) return 'diode_rd';
  if (/理想模型|恒压降|折线模型/.test(txt)) return 'diode_dc_models';
  if (/结电容|势垒电容|扩散电容/.test(txt)) return 'pn_cap';
  if (/虚短|虚断|开环|理想运放/.test(txt)) return 'opamp_modes';

  // Clean chapter fallbacks
  if (ch === 'ch1') return 'diode_regions';
  if (ch === 'ch2') return 'bjt_distortion';
  if (ch === 'ch3') return 'fet_three_types';
  if (ch === 'ch4') return 'diff_amp_full';
  if (ch === 'ch5') return 'fb_block_net';
  if (ch === 'ch6') return 'opamp_ops_suite';
  if (ch === 'ch7') return 'wien_bridge';
  if (ch === 'ch8') return 'bjt_distortion';
  if (ch === 'ch9') return 'zener_circuit';
  return 'pn_ui';
}
